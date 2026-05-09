import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Camera, ChevronDown, ChevronRight, Film, Pause, Play, Upload, X } from 'lucide-react';
import { MJ_MOVES, moveById, type MJMove } from '../data/mjMoves';
import { ReferenceDancer } from '../components/ReferenceDancer';
import { LivePoseCanvas, type LiveSource } from '../components/LivePoseCanvas';
import { ScoreGauge } from '../components/ScoreGauge';
import { JointRadar } from '../components/JointRadar';
import { scoreFrame, smooth, type FrameScore } from '../lib/poseMath';
import type { AngleMap, Pose33 } from '../lib/poseTypes';

type InputMode = 'idle' | 'camera' | 'video';

export function Studio() {
  const loc = useLocation();
  const initialId = (loc.state as any)?.moveId as string | undefined;
  const [move, setMove] = useState<MJMove>(moveById(initialId ?? '') ?? MJ_MOVES[0]);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Input source
  const [inputMode, setInputMode] = useState<InputMode>('idle');
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const prevVideoSrc = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Stable source object for LivePoseCanvas
  const liveSource = useMemo<LiveSource | null>(() => {
    if (inputMode === 'camera') return { type: 'camera' };
    if (inputMode === 'video' && videoSrc) return { type: 'video', src: videoSrc, name: videoName ?? undefined };
    return null;
  }, [inputMode, videoSrc, videoName]);

  // Revoke stale blob URL when a new video is uploaded
  useEffect(() => {
    if (prevVideoSrc.current && prevVideoSrc.current !== videoSrc) {
      URL.revokeObjectURL(prevVideoSrc.current);
    }
    prevVideoSrc.current = videoSrc;
    return () => {
      if (videoSrc) URL.revokeObjectURL(videoSrc);
    };
  }, [videoSrc]);

  // Pose angle buffers
  const refAnglesRef = useRef<AngleMap>({});
  const userAnglesRef = useRef<AngleMap>({});

  // Score state
  const [frameScore, setFrameScore] = useState<FrameScore>({ overall: 0, perJoint: [] });
  const smoothedScore = useRef(0);
  const [bestScore, setBestScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [averageScore, setAverageScore] = useState(0);
  const sumRef = useRef(0);
  const samplesRef = useRef(0);

  const resetStats = useCallback(() => {
    smoothedScore.current = 0;
    sumRef.current = 0;
    samplesRef.current = 0;
    setBestScore(0);
    setAverageScore(0);
    setCombo(0);
    setFrameScore({ overall: 0, perJoint: [] });
    userAnglesRef.current = {};
  }, []);

  useEffect(() => { resetStats(); }, [move.id, resetStats]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toLowerCase() === 'l') {
        setInputMode(m => m === 'camera' ? 'idle' : 'camera');
        setVideoSrc(null);
      }
      if (e.key === ' ' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        setPlaying(v => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Scoring interval — runs whenever a live source is active
  useEffect(() => {
    if (!liveSource) return;
    const intv = window.setInterval(() => {
      const ref = refAnglesRef.current;
      const user = userAnglesRef.current;
      if (!user || Object.keys(user).length === 0) return;
      const fs = scoreFrame(ref, user, move.focus);
      smoothedScore.current = smooth(smoothedScore.current, fs.overall, 0.18);
      const eased: FrameScore = { overall: smoothedScore.current, perJoint: fs.perJoint };
      setFrameScore(eased);
      setBestScore(b => Math.max(b, smoothedScore.current));
      sumRef.current += smoothedScore.current;
      samplesRef.current += 1;
      setAverageScore(sumRef.current / samplesRef.current);
      setCombo(c => smoothedScore.current >= 80 ? c + 1 : smoothedScore.current < 60 ? 0 : c);
    }, 1000 / 30);
    return () => window.clearInterval(intv);
  }, [liveSource, move.id, move.focus]);

  const onRefTick = useMemo(() => (info: { angles: AngleMap; progress: number; caption: string }) => {
    refAnglesRef.current = info.angles;
  }, []);

  const onLivePose = useMemo(() => (info: { pose: Pose33; mirrored: Pose33; angles: AngleMap }) => {
    userAnglesRef.current = info.angles;
  }, []);

  // Video file handlers
  const acceptVideo = useCallback((file: File) => {
    if (!file.type.startsWith('video/')) return;
    resetStats();
    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setVideoName(file.name);
    setInputMode('video');
  }, [resetStats]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) acceptVideo(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) acceptVideo(file);
  };

  const clearVideo = () => {
    setVideoSrc(null);
    setVideoName(null);
    setInputMode('idle');
    resetStats();
  };

  const switchToCamera = () => {
    setVideoSrc(null);
    setVideoName(null);
    setInputMode(m => m === 'camera' ? 'idle' : 'camera');
    resetStats();
  };

  const panelTag = liveSource
    ? liveSource.type === 'camera' ? 'Tracking' : 'Analyzing'
    : 'Standby';

  return (
    <div className="studio" style={{ ['--accent' as any]: move.accent }}>
      {/* Head */}
      <div className="studio-head">
        <div>
          <span className="eyebrow">Live Studio</span>
          <h1>{move.name}</h1>
          <p>{move.tagline}</p>
        </div>
        <div className="studio-head-controls">
          <div className="move-picker" onClick={() => setPickerOpen(o => !o)}>
            <span>Switch move</span>
            <strong>{move.cnName}</strong>
            <ChevronDown size={16} />
            {pickerOpen && (
              <div className="move-picker-menu">
                {MJ_MOVES.map(m => (
                  <button
                    key={m.id}
                    className={m.id === move.id ? 'on' : ''}
                    onClick={(e) => { e.stopPropagation(); setMove(m); setPickerOpen(false); }}
                  >
                    <span className="dot" style={{ background: m.accent }} />
                    <span>{m.name}</span>
                    <span className="cn">{m.cnName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="btn-outline" onClick={() => setPlaying(p => !p)}>
            {playing ? <Pause size={16} /> : <Play size={16} />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <div className="speed-control">
            {[0.5, 0.75, 1, 1.25].map(s => (
              <button key={s} className={`tempo-btn ${speed === s ? 'on' : ''}`} onClick={() => setSpeed(s)}>{s}×</button>
            ))}
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="studio-grid">
        {/* Reference */}
        <section className="studio-panel">
          <header className="panel-header">
            <span>Reference Mirror</span>
            <span className="panel-tag">Canonical Skeleton</span>
          </header>
          <div className="studio-stage">
            <ReferenceDancer move={move} playing={playing} speed={speed} showAngles onTick={onRefTick} />
          </div>
        </section>

        {/* Live feed */}
        <section className="studio-panel">
          <header className="panel-header">
            <span>Your Performance</span>
            <span className={`panel-tag ${liveSource ? 'camera' : ''}`}>{panelTag}</span>
            {/* Source toggle tabs */}
            <div className="source-tabs">
              <button
                className={`source-tab ${inputMode === 'camera' ? 'on' : ''}`}
                onClick={switchToCamera}
                title="Live camera (Shift+L)"
              >
                <Camera size={13} /> Camera
              </button>
              <button
                className={`source-tab ${inputMode === 'video' ? 'on' : ''}`}
                onClick={() => { if (inputMode !== 'video') fileInputRef.current?.click(); }}
                title="Upload a dance video"
              >
                <Film size={13} /> Video
              </button>
            </div>
          </header>

          <div className="studio-stage live">
            {liveSource ? (
              <>
                <LivePoseCanvas source={liveSource} active onPose={onLivePose} />
                {inputMode === 'video' && (
                  <button className="video-clear-btn" onClick={clearVideo} title="Remove video">
                    <X size={14} />
                  </button>
                )}
              </>
            ) : inputMode === 'video' ? (
              /* Drop zone — video tab selected but no file yet */
              <div
                className={`video-drop${dragging ? ' drag-over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="video-drop-inner">
                  <Upload size={36} />
                  <h3>Drop your dance video here</h3>
                  <p>MP4, MOV, WebM — any horizontal recording of yourself dancing</p>
                  <span className="btn-outline-sm">Browse files</span>
                </div>
              </div>
            ) : (
              /* Camera standby */
              <div className="studio-empty">
                <Camera size={36} />
                <h3>Choose an input to start scoring</h3>
                <p>Use your live camera or upload a recorded video — poses are analyzed entirely on-device.</p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="btn-primary" onClick={switchToCamera}>
                    <Camera size={16} /> Live camera
                  </button>
                  <button className="btn-outline" onClick={() => { setInputMode('video'); fileInputRef.current?.click(); }}>
                    <Film size={16} /> Upload video
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Score side */}
        <aside className="studio-side">
          <div className="panel score-panel">
            <ScoreGauge score={frameScore.overall} />
            <div className="score-meta">
              <div><span>Best</span><strong>{Math.round(bestScore)}</strong></div>
              <div><span>Average</span><strong>{Math.round(averageScore)}</strong></div>
              <div><span>Combo ≥80</span><strong>{combo}</strong></div>
            </div>
          </div>

          <div className="panel">
            <header className="panel-header"><span>Joint accuracy</span></header>
            <JointRadar perJoint={frameScore.perJoint} />
          </div>

          <div className="panel">
            <header className="panel-header"><span>Coach feedback</span></header>
            <div className="coach-list">
              {feedbackFor(frameScore, !!liveSource).map((f, i) => (
                <div key={i} className={`coach-row ${f.tone}`}>
                  <ChevronRight size={14} />
                  <span>{f.text}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        hidden
        onChange={handleFilePick}
      />
    </div>
  );
}

function feedbackFor(
  fs: FrameScore,
  active: boolean,
): { text: string; tone: 'good' | 'warn' | 'bad' | 'neutral' }[] {
  if (!active) return [{
    text: 'Activate camera or upload a video to begin real-time scoring.',
    tone: 'neutral',
  }];
  if (!fs.perJoint.length) return [{
    text: 'Pose engine warming up — get into frame.',
    tone: 'neutral',
  }];
  const out: { text: string; tone: 'good' | 'warn' | 'bad' | 'neutral' }[] = [];
  if (fs.overall >= 88) out.push({ text: 'You are locked in. Hold this energy.', tone: 'good' });
  const sorted = [...fs.perJoint].sort((a, b) => a.score - b.score);
  for (const j of sorted.slice(0, 3)) {
    if (j.score < 70) {
      out.push({
        text: `${labelize(j.joint)} drifts ${Math.round(j.diff)}° — target ${Math.round(j.reference)}°.`,
        tone: j.score < 45 ? 'bad' : 'warn',
      });
    }
  }
  if (!out.length) out.push({ text: 'All joints within tolerance. Refine the details.', tone: 'good' });
  return out.slice(0, 3);
}

function labelize(s: string): string {
  return s.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
}
