import { useMemo, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Pause, Play, Activity } from 'lucide-react';
import { moveById, MJ_MOVES } from '../data/mjMoves';
import { ReferenceDancer } from '../components/ReferenceDancer';
import { YouTubeFrame } from '../components/YouTubeFrame';
import { JOINT_LABELS } from '../lib/poseTypes';
import type { AngleMap } from '../lib/poseTypes';

export function MoveDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const move = id ? moveById(id) : undefined;
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [tick, setTick] = useState<{ progress: number; caption: string; segmentIndex: number; angles: AngleMap }>({
    progress: 0,
    caption: '',
    segmentIndex: 0,
    angles: {},
  });

  const onTick = useCallback((info: { progress: number; caption: string; segmentIndex: number; angles: AngleMap }) => {
    setTick({ progress: info.progress, caption: info.caption, segmentIndex: info.segmentIndex, angles: info.angles });
  }, []);

  const others = useMemo(() => MJ_MOVES.filter(m => m.id !== id).slice(0, 4), [id]);

  if (!move) {
    return (
      <div className="empty-state">
        <h2>Move not found.</h2>
        <button className="btn-outline" onClick={() => navigate('/library')}><ArrowLeft size={16}/> Back to catalog</button>
      </div>
    );
  }

  return (
    <div className="move-detail" style={{ ['--accent' as any]: move.accent }}>
      <Link to="/library" className="back-link"><ArrowLeft size={16} /> Catalog</Link>

      <div className="md-head">
        <div>
          <span className="eyebrow">{move.era}</span>
          <h1>{move.name} <small>{move.cnName}</small></h1>
          <p className="md-tag">{move.tagline}</p>
          <p className="md-desc">{move.description}</p>
          <div className="md-meta">
            <span>{move.song}</span>
            <i />
            <span>{move.bpm} BPM</span>
            <i />
            <span className={`difficulty-pill diff-${move.difficulty.toLowerCase()}`}>{move.difficulty}</span>
          </div>
          <div className="md-actions">
            <Link to="/studio" state={{ moveId: move.id }} className="btn-primary">
              <Camera size={16} /> Train this move live
            </Link>
            <button className="btn-outline" onClick={() => setPlaying(p => !p)}>
              {playing ? <Pause size={16} /> : <Play size={16} />}
              {playing ? 'Pause demo' : 'Play demo'}
            </button>
            <div className="speed-control">
              <span>Tempo</span>
              {[0.5, 0.75, 1, 1.25].map(s => (
                <button key={s} className={`tempo-btn ${speed === s ? 'on' : ''}`} onClick={() => setSpeed(s)}>{s}×</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="md-body">
        <section className="md-stage">
          <div className="md-stage-frame">
            <ReferenceDancer move={move} playing={playing} speed={speed} showAngles onTick={onTick} />
            <div className="md-stage-caption">
              <span className="md-step-num">Step {tick.segmentIndex + 1}/{move.keyframes.length}</span>
              <span className="md-step-text">{tick.caption}</span>
            </div>
          </div>
          <div className="md-timeline">
            {move.keyframes.map((kf, i) => (
              <div
                key={i}
                className={`md-timeline-tick ${i === tick.segmentIndex ? 'active' : ''}`}
                style={{ left: `${kf.t * 100}%` }}
              />
            ))}
            <div className="md-timeline-cursor" style={{ left: `${tick.progress * 100}%` }} />
          </div>
        </section>

        <aside className="md-aside">
          <div className="panel">
            <header className="panel-header">
              <Activity size={16} />
              <span>Live joint angles</span>
            </header>
            <div className="md-angle-grid">
              {Object.entries(JOINT_LABELS).map(([key, label]) => {
                const v = tick.angles[key as keyof AngleMap];
                return (
                  <div className="md-angle-cell" key={key}>
                    <span className="md-angle-label">{label}</span>
                    <span className="md-angle-value">{v !== undefined ? `${Math.round(v)}°` : '—'}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <header className="panel-header"><span>Focus joints</span></header>
            <div className="focus-list">
              {move.focus.map(f => (
                <div key={f.joint} className="focus-row">
                  <span>{JOINT_LABELS[f.joint]}</span>
                  <div className="focus-bar"><span style={{ width: `${Math.min(100, f.weight * 40)}%` }} /></div>
                  <strong>×{f.weight.toFixed(1)}</strong>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <section className="md-breakdown">
        <h2 className="section-title">Step-by-step breakdown</h2>
        <ol className="breakdown-list">
          {move.breakdown.map((step, i) => (
            <li key={i} className={i === tick.segmentIndex ? 'on' : ''}>
              <span className="bd-num">{step.title.split(' ')[0]}</span>
              <div>
                <h4>{step.title.split('·')[1]?.trim() ?? step.title}</h4>
                <p>{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="md-yt">
        <h2 className="section-title">Live performance reference</h2>
        <YouTubeFrame moveId={move.id} query={move.youtubeQuery} defaultVideoId={move.defaultVideoId} />
      </section>

      <section className="md-related">
        <h2 className="section-title">Continue the catalog</h2>
        <div className="md-related-grid">
          {others.map(m => (
            <Link key={m.id} to={`/move/${m.id}`} className="related-card" style={{ ['--accent' as any]: m.accent }}>
              <div className="related-card-stage">
                <ReferenceDancer move={m} playing showAngles={false} />
              </div>
              <div className="related-card-meta">
                <span>{m.song}</span>
                <strong>{m.name}</strong>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
