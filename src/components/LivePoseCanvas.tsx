import { useEffect, useRef, useState } from 'react';
import { loadMediaPipe } from '../lib/mediapipeLoader';
import { drawSkeleton, liveStyle } from '../lib/skeleton';
import { extractAngles, mirrorPose } from '../lib/poseMath';
import type { Pose33, AngleMap } from '../lib/poseTypes';

export type LiveSource =
  | { type: 'camera' }
  | { type: 'video'; src: string; name?: string };

type Props = {
  source: LiveSource;
  onPose?: (info: { pose: Pose33; angles: AngleMap; mirrored: Pose33 }) => void;
  active: boolean;
};

type Status = 'idle' | 'loading' | 'requesting-camera' | 'running' | 'error';

export function LivePoseCanvas({ source, onPose, active }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const poseRef = useRef<any>(null);
  // Keep a stable ref to onPose so the effect never re-runs just because
  // the parent created a new inline function reference.
  const onPoseRef = useRef(onPose);
  onPoseRef.current = onPose;

  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [fps, setFps] = useState(0);
  const lastFrameTime = useRef(performance.now());
  const fpsAccum = useRef(0);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let camera: any = null;
    let raf = 0;

    (async () => {
      try {
        setStatus('loading');
        setError(null);
        await loadMediaPipe();
        if (cancelled) return;

        const Pose = (window as any).Pose;
        const pose = new Pose({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
        });
        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        pose.onResults((results: any) => {
          const canvas = canvasRef.current;
          const wrap = wrapRef.current;
          if (!canvas || !wrap) return;

          const W = wrap.clientWidth;
          const H = wrap.clientHeight;
          if (
            canvas.width !== Math.round(W * devicePixelRatio) ||
            canvas.height !== Math.round(H * devicePixelRatio)
          ) {
            canvas.width = Math.round(W * devicePixelRatio);
            canvas.height = Math.round(H * devicePixelRatio);
            canvas.style.width = `${W}px`;
            canvas.style.height = `${H}px`;
          }

          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
          ctx.clearRect(0, 0, W, H);

          const now = performance.now();
          const dt = now - lastFrameTime.current;
          lastFrameTime.current = now;
          if (dt > 0) {
            fpsAccum.current = fpsAccum.current * 0.85 + (1000 / dt) * 0.15;
            setFps(Math.round(fpsAccum.current));
          }

          if (results.poseLandmarks) {
            const raw = results.poseLandmarks as Pose33;
            // Camera feed is mirrored via CSS so we flip landmarks to align.
            // Video recordings are already correct-orientation — no flip needed.
            const display = source.type === 'camera' ? mirrorPose(raw) : raw;
            drawSkeleton(ctx, display, W, H, liveStyle);
            const angles = extractAngles(display);
            onPoseRef.current?.({ pose: raw, mirrored: display, angles });
          }
        });

        poseRef.current = pose;
        if (cancelled) return;

        if (source.type === 'camera') {
          const Camera = (window as any).Camera;
          const video = videoRef.current!;
          setStatus('requesting-camera');
          camera = new Camera(video, {
            onFrame: async () => {
              if (poseRef.current && video.readyState >= 2) {
                await poseRef.current.send({ image: video });
              }
            },
            width: 1280,
            height: 720,
          });
          await camera.start();
          if (cancelled) return;
          setStatus('running');
        } else {
          // Video mode — drive pose model via requestAnimationFrame
          const video = videoRef.current!;
          video.src = source.src;
          video.load();
          setStatus('running');

          const processFrame = async () => {
            if (cancelled) return;
            if (
              poseRef.current &&
              video.readyState >= 2 &&
              !video.paused &&
              !video.ended
            ) {
              try {
                await poseRef.current.send({ image: video });
              } catch {
                // skip failed frame
              }
            }
            raf = requestAnimationFrame(processFrame);
          };
          raf = requestAnimationFrame(processFrame);
        }
      } catch (e: any) {
        console.error(e);
        if (cancelled) return;
        setStatus('error');
        setError(e?.message ?? 'Failed to start');
      }
    })();

    return () => {
      cancelled = true;
      camera?.stop?.();
      cancelAnimationFrame(raf);
      poseRef.current?.close?.();
      poseRef.current = null;
    };
  // Re-run only when active flag or source identity changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, source]);

  const isVideo = source.type === 'video';

  return (
    <div className="live-canvas" ref={wrapRef}>
      <video
        ref={videoRef}
        className={`live-video${isVideo ? ' video-mode' : ''}`}
        playsInline
        muted={!isVideo}
        controls={isVideo}
        loop={isVideo}
      />
      <canvas ref={canvasRef} className={`live-overlay${isVideo ? ' video-overlay' : ''}`} />
      <div className="live-hud">
        <span className={`live-pill ${status}`}>
          <span className="dot" />
          {labelFor(status, source.type)}
        </span>
        {status === 'running' && <span className="live-fps">{fps} FPS</span>}
        {isVideo && (source as Extract<LiveSource, { type: 'video' }>).name && (
          <span className="live-filename">
            {(source as Extract<LiveSource, { type: 'video' }>).name}
          </span>
        )}
      </div>
      {error && <div className="live-error">{error}</div>}
    </div>
  );
}

function labelFor(s: Status, type: string): string {
  switch (s) {
    case 'idle': return 'Standing by';
    case 'loading': return 'Loading engine';
    case 'requesting-camera': return 'Requesting camera';
    case 'running': return type === 'video' ? 'VIDEO · Analyzing' : 'LIVE';
    case 'error': return 'Error';
  }
}
