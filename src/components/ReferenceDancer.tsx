import { useEffect, useRef, useState } from 'react';
import type { MJMove } from '../data/mjMoves';
import { interpolateKeyframes, extractAngles } from '../lib/poseMath';
import type { Pose33, AngleMap } from '../lib/poseTypes';
import { drawSkeleton, drawAngleAnnotations, styleFromAccent } from '../lib/skeleton';

type Props = {
  move: MJMove;
  playing: boolean;
  speed?: number;
  showAngles?: boolean;
  onTick?: (info: { pose: Pose33; angles: AngleMap; progress: number; caption: string; segmentIndex: number }) => void;
  className?: string;
};

export function ReferenceDancer({ move, playing, speed = 1, showAngles = true, onTick, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const startedAt = useRef<number | null>(null);
  const elapsed = useRef(0);
  const [, setForceFrame] = useState(0);

  // Resize canvas to container
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setForceFrame(n => n + 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    const style = styleFromAccent(move.accent);

    const render = (t: number) => {
      const canvas = canvasRef.current;
      const cont = containerRef.current;
      if (!canvas || !cont) {
        raf = requestAnimationFrame(render);
        return;
      }
      const W = cont.clientWidth;
      const H = cont.clientHeight;
      if (canvas.width !== W * devicePixelRatio || canvas.height !== H * devicePixelRatio) {
        canvas.width = W * devicePixelRatio;
        canvas.height = H * devicePixelRatio;
        canvas.style.width = `${W}px`;
        canvas.style.height = `${H}px`;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        raf = requestAnimationFrame(render);
        return;
      }
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Animate
      if (playing) {
        if (startedAt.current === null) startedAt.current = t - elapsed.current;
        elapsed.current = (t - startedAt.current) * speed;
      } else {
        startedAt.current = null;
      }

      const progress = (elapsed.current % move.durationMs) / move.durationMs;
      const { pose, caption, segmentIndex } = interpolateKeyframes(move.keyframes, progress, move.loop);
      const angles = extractAngles(pose);

      drawBackground(ctx, W, H, move.accent);
      drawFloorGrid(ctx, W, H);
      drawSkeleton(ctx, pose, W, H, style);
      if (showAngles) drawAngleAnnotations(ctx, pose, angles, W, H, '#ffffff');
      drawProgressMarkers(ctx, W, H, move.keyframes.length, progress);

      onTick?.({ pose, angles, progress, caption, segmentIndex });
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [move, playing, speed, showAngles, onTick]);

  return (
    <div ref={containerRef} className={`reference-dancer ${className ?? ''}`}>
      <canvas ref={canvasRef} />
    </div>
  );
}

function drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number, accent: string) {
  const g = ctx.createRadialGradient(W * 0.5, H * 0.4, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.6);
  g.addColorStop(0, hexA(accent, 0.18));
  g.addColorStop(0.6, 'rgba(10, 10, 14, 0)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawFloorGrid(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  const horizonY = H * 0.88;
  for (let i = 1; i <= 8; i++) {
    const y = horizonY + (i / 8) * (H - horizonY);
    const inset = (1 - i / 9) * W * 0.4;
    ctx.beginPath();
    ctx.moveTo(inset, y);
    ctx.lineTo(W - inset, y);
    ctx.stroke();
  }
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const xTop = W / 2 + i * W * 0.04;
    const xBottom = W / 2 + i * W * 0.18;
    ctx.beginPath();
    ctx.moveTo(xTop, horizonY);
    ctx.lineTo(xBottom, H);
    ctx.stroke();
  }
  ctx.restore();
}

function drawProgressMarkers(ctx: CanvasRenderingContext2D, W: number, H: number, count: number, progress: number) {
  const pad = W * 0.04;
  const y = H - 16;
  const gap = 6;
  const w = (W - 2 * pad - gap * (count - 1)) / count;
  for (let i = 0; i < count; i++) {
    const x = pad + i * (w + gap);
    const segIndex = Math.floor(progress * count);
    const isActive = i === segIndex;
    ctx.fillStyle = isActive ? '#ffd166' : 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(x, y, w, 3);
  }
}

function hexA(hex: string, a: number) {
  const v = hex.replace('#', '');
  const h = v.length === 3 ? v.split('').map(c => c + c).join('') : v;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
