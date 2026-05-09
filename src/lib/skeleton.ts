import type { Pose33, AngleMap } from './poseTypes';
import { LM, SKELETON_BONES } from './poseTypes';

export type SkeletonStyle = {
  bone: string;
  glow: string;
  joint: string;
  jointAccent: string;
  fill?: string;
  silhouette: boolean;
};

const VIS_OK = (v?: number) => (v ?? 1) > 0.4;

export function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  pose: Pose33,
  W: number,
  H: number,
  style: SkeletonStyle,
) {
  const px = (l: { x: number; y: number }) => l.x * W;
  const py = (l: { x: number; y: number }) => l.y * H;

  if (style.silhouette) drawSilhouette(ctx, pose, W, H, style);

  ctx.save();
  ctx.shadowColor = style.glow;
  ctx.shadowBlur = 24;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = style.bone;
  ctx.lineWidth = Math.max(3, W * 0.008);
  ctx.beginPath();
  for (const [a, b] of SKELETON_BONES) {
    const A = pose[a]; const B = pose[b];
    if (!A || !B) continue;
    if (!VIS_OK(A.visibility) || !VIS_OK(B.visibility)) continue;
    ctx.moveTo(px(A), py(A));
    ctx.lineTo(px(B), py(B));
  }
  ctx.stroke();

  ctx.shadowBlur = 12;
  const KEY_JOINTS = [
    LM.LEFT_SHOULDER, LM.RIGHT_SHOULDER,
    LM.LEFT_ELBOW, LM.RIGHT_ELBOW,
    LM.LEFT_WRIST, LM.RIGHT_WRIST,
    LM.LEFT_HIP, LM.RIGHT_HIP,
    LM.LEFT_KNEE, LM.RIGHT_KNEE,
    LM.LEFT_ANKLE, LM.RIGHT_ANKLE,
  ];
  for (const idx of KEY_JOINTS) {
    const p = pose[idx];
    if (!p || !VIS_OK(p.visibility)) continue;
    const r = Math.max(4, W * 0.006);
    const grad = ctx.createRadialGradient(px(p), py(p), 0, px(p), py(p), r * 1.6);
    grad.addColorStop(0, style.joint);
    grad.addColorStop(1, style.jointAccent);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px(p), py(p), r, 0, Math.PI * 2);
    ctx.fill();
  }

  const head = pose[LM.NOSE];
  if (head && VIS_OK(head.visibility)) {
    const r = W * 0.045;
    const grad = ctx.createRadialGradient(px(head), py(head) - r * 0.2, r * 0.3, px(head), py(head), r);
    grad.addColorStop(0, style.joint);
    grad.addColorStop(1, style.jointAccent);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px(head), py(head), r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSilhouette(
  ctx: CanvasRenderingContext2D,
  pose: Pose33,
  W: number,
  H: number,
  style: SkeletonStyle,
) {
  if (!style.fill) return;
  const px = (l: { x: number; y: number }) => l.x * W;
  const py = (l: { x: number; y: number }) => l.y * H;

  const ls = pose[LM.LEFT_SHOULDER];
  const rs = pose[LM.RIGHT_SHOULDER];
  const lh = pose[LM.LEFT_HIP];
  const rh = pose[LM.RIGHT_HIP];
  if (!ls || !rs || !lh || !rh) return;

  ctx.save();
  ctx.fillStyle = style.fill;
  ctx.shadowColor = style.glow;
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.moveTo(px(ls), py(ls));
  ctx.lineTo(px(rs), py(rs));
  ctx.lineTo(px(rh), py(rh));
  ctx.lineTo(px(lh), py(lh));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawAngleAnnotations(
  ctx: CanvasRenderingContext2D,
  pose: Pose33,
  angles: AngleMap,
  W: number,
  H: number,
  color: string,
) {
  ctx.save();
  ctx.font = `${Math.max(10, W * 0.018)}px "JetBrains Mono", monospace`;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.textAlign = 'left';

  const label = (idx: number, text: string, dxN = 0.025, dyN = 0) => {
    const p = pose[idx];
    if (!p) return;
    ctx.fillText(text, p.x * W + dxN * W, p.y * H + dyN * H);
  };

  if (angles.leftElbow !== undefined) label(LM.LEFT_ELBOW, `${Math.round(angles.leftElbow)}°`, -0.06);
  if (angles.rightElbow !== undefined) label(LM.RIGHT_ELBOW, `${Math.round(angles.rightElbow)}°`);
  if (angles.leftKnee !== undefined) label(LM.LEFT_KNEE, `${Math.round(angles.leftKnee)}°`, -0.06);
  if (angles.rightKnee !== undefined) label(LM.RIGHT_KNEE, `${Math.round(angles.rightKnee)}°`);
  if (angles.leftShoulder !== undefined) label(LM.LEFT_SHOULDER, `${Math.round(angles.leftShoulder)}°`, -0.06, -0.01);
  if (angles.rightShoulder !== undefined) label(LM.RIGHT_SHOULDER, `${Math.round(angles.rightShoulder)}°`, 0.015, -0.01);

  ctx.restore();
}

export const referenceStyle: SkeletonStyle = {
  bone: '#ffd166',
  glow: 'rgba(255, 209, 102, 0.55)',
  joint: '#fff7d6',
  jointAccent: '#d4a429',
  fill: 'rgba(255, 209, 102, 0.06)',
  silhouette: true,
};

export const liveStyle: SkeletonStyle = {
  bone: '#3ad1ff',
  glow: 'rgba(58, 209, 255, 0.55)',
  joint: '#e6fbff',
  jointAccent: '#1f7da6',
  fill: 'rgba(58, 209, 255, 0.05)',
  silhouette: false,
};

export function styleFromAccent(accent: string): SkeletonStyle {
  return {
    bone: accent,
    glow: hexAlpha(accent, 0.55),
    joint: '#ffffff',
    jointAccent: accent,
    fill: hexAlpha(accent, 0.06),
    silhouette: true,
  };
}

function hexAlpha(hex: string, alpha: number): string {
  const m = hex.replace('#', '');
  const v = m.length === 3 ? m.split('').map(c => c + c).join('') : m;
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
