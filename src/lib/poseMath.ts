import type { Pose33, Landmark, AngleMap, JointKey, Keyframe } from './poseTypes';
import { LM } from './poseTypes';

const RAD_TO_DEG = 180 / Math.PI;

function angleAt(a: Landmark, b: Landmark, c: Landmark): number {
  const v1x = a.x - b.x, v1y = a.y - b.y;
  const v2x = c.x - b.x, v2y = c.y - b.y;
  const dot = v1x * v2x + v1y * v2y;
  const m1 = Math.hypot(v1x, v1y);
  const m2 = Math.hypot(v2x, v2y);
  if (m1 < 1e-6 || m2 < 1e-6) return 0;
  const cos = Math.max(-1, Math.min(1, dot / (m1 * m2)));
  return Math.acos(cos) * RAD_TO_DEG;
}

export function extractAngles(pose: Pose33 | null): AngleMap {
  if (!pose) return {};
  const ls = pose[LM.LEFT_SHOULDER];
  const rs = pose[LM.RIGHT_SHOULDER];
  const le = pose[LM.LEFT_ELBOW];
  const re = pose[LM.RIGHT_ELBOW];
  const lw = pose[LM.LEFT_WRIST];
  const rw = pose[LM.RIGHT_WRIST];
  const lh = pose[LM.LEFT_HIP];
  const rh = pose[LM.RIGHT_HIP];
  const lk = pose[LM.LEFT_KNEE];
  const rk = pose[LM.RIGHT_KNEE];
  const la = pose[LM.LEFT_ANKLE];
  const ra = pose[LM.RIGHT_ANKLE];

  const out: AngleMap = {};
  if (ls && le && lw) out.leftElbow = angleAt(ls, le, lw);
  if (rs && re && rw) out.rightElbow = angleAt(rs, re, rw);
  if (le && ls && lh) out.leftShoulder = angleAt(le, ls, lh);
  if (re && rs && rh) out.rightShoulder = angleAt(re, rs, rh);
  if (ls && lh && lk) out.leftHip = angleAt(ls, lh, lk);
  if (rs && rh && rk) out.rightHip = angleAt(rs, rh, rk);
  if (lh && lk && la) out.leftKnee = angleAt(lh, lk, la);
  if (rh && rk && ra) out.rightKnee = angleAt(rh, rk, ra);

  if (ls && rs && lh && rh) {
    const sx = (ls.x + rs.x) / 2;
    const sy = (ls.y + rs.y) / 2;
    const hx = (lh.x + rh.x) / 2;
    const hy = (lh.y + rh.y) / 2;
    const dx = sx - hx;
    const dy = sy - hy;
    const tilt = Math.atan2(dx, -dy) * RAD_TO_DEG;
    out.torsoLean = tilt;
  }

  return out;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpLandmark(a: Landmark | null, b: Landmark | null, t: number): Landmark | null {
  if (!a || !b) return a ?? b ?? null;
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z ?? 0, b.z ?? 0, t),
    visibility: Math.min(a.visibility ?? 1, b.visibility ?? 1),
  };
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function interpolateKeyframes(
  keyframes: Keyframe[],
  progress: number,
  loop: boolean,
): { pose: Pose33; caption: string; segmentIndex: number } {
  if (keyframes.length === 0) {
    return { pose: Array(33).fill(null), caption: '', segmentIndex: 0 };
  }
  if (keyframes.length === 1) {
    return { pose: keyframes[0].pose, caption: keyframes[0].caption ?? '', segmentIndex: 0 };
  }

  const p = ((progress % 1) + 1) % 1;

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (p >= a.t && p <= b.t) {
      const span = b.t - a.t;
      const local = span > 0 ? easeInOut((p - a.t) / span) : 0;
      const pose = a.pose.map((_, idx) => lerpLandmark(a.pose[idx], b.pose[idx], local));
      return { pose, caption: a.caption ?? '', segmentIndex: i };
    }
  }

  const last = keyframes[keyframes.length - 1];
  if (loop) {
    const first = keyframes[0];
    const span = (1 - last.t) + first.t;
    const local = span > 0 ? easeInOut((p - last.t) / span) : 0;
    const pose = last.pose.map((_, idx) => lerpLandmark(last.pose[idx], first.pose[idx], local));
    return { pose, caption: last.caption ?? '', segmentIndex: keyframes.length - 1 };
  }
  return { pose: last.pose, caption: last.caption ?? '', segmentIndex: keyframes.length - 1 };
}

// ---------- Scoring ----------

export type FocusWeights = { joint: JointKey; weight: number }[];

export type JointDelta = {
  joint: JointKey;
  reference: number;
  user: number;
  diff: number;
  score: number;
  weight: number;
};

export type FrameScore = {
  overall: number;
  perJoint: JointDelta[];
};

const JOINT_TOLERANCE: Record<JointKey, number> = {
  leftElbow: 35,
  rightElbow: 35,
  leftShoulder: 35,
  rightShoulder: 35,
  leftHip: 30,
  rightHip: 30,
  leftKnee: 30,
  rightKnee: 30,
  torsoLean: 18,
};

export function scoreFrame(
  refAngles: AngleMap,
  userAngles: AngleMap,
  weights: FocusWeights,
): FrameScore {
  const allJoints: JointKey[] = [
    'leftElbow', 'rightElbow', 'leftShoulder', 'rightShoulder',
    'leftHip', 'rightHip', 'leftKnee', 'rightKnee', 'torsoLean',
  ];
  const weightFor = (j: JointKey) => weights.find(w => w.joint === j)?.weight ?? 0.5;

  const perJoint: JointDelta[] = [];
  let weightedSum = 0;
  let totalWeight = 0;

  for (const j of allJoints) {
    const r = refAngles[j];
    const u = userAngles[j];
    if (r === undefined || u === undefined) continue;
    const diff = Math.abs(r - u);
    const tol = JOINT_TOLERANCE[j];
    const jointScore = Math.max(0, 100 * (1 - diff / (tol * 2.2)));
    const w = weightFor(j);
    perJoint.push({ joint: j, reference: r, user: u, diff, score: jointScore, weight: w });
    weightedSum += jointScore * w;
    totalWeight += w;
  }

  const overall = totalWeight > 0 ? weightedSum / totalWeight : 0;
  return { overall, perJoint };
}

export function gradeFor(score: number): { letter: string; label: string; tone: 'gold' | 'neon' | 'amber' | 'rose' } {
  if (score >= 92) return { letter: 'S', label: 'Iconic', tone: 'gold' };
  if (score >= 82) return { letter: 'A', label: 'Pro', tone: 'neon' };
  if (score >= 70) return { letter: 'B', label: 'Solid', tone: 'amber' };
  if (score >= 55) return { letter: 'C', label: 'Find the groove', tone: 'amber' };
  return { letter: 'D', label: 'Reset and try again', tone: 'rose' };
}

export function smooth(prev: number, next: number, alpha = 0.3): number {
  return prev * (1 - alpha) + next * alpha;
}

// Mirror a user pose horizontally so left/right line up with the reference
// (cameras give a mirror image of the dancer).
export function mirrorPose(pose: Pose33): Pose33 {
  return pose.map(p => p ? { ...p, x: 1 - p.x } : null);
}

// Normalize a pose so the body fits the canvas regardless of how the user
// stands relative to the camera. We anchor to the hip midpoint and scale to
// shoulder–hip vertical span.
export function normalizePose(pose: Pose33): Pose33 {
  const ls = pose[LM.LEFT_SHOULDER];
  const rs = pose[LM.RIGHT_SHOULDER];
  const lh = pose[LM.LEFT_HIP];
  const rh = pose[LM.RIGHT_HIP];
  if (!ls || !rs || !lh || !rh) return pose;
  const hipMidY = (lh.y + rh.y) / 2;
  const hipMidX = (lh.x + rh.x) / 2;
  const shMidY = (ls.y + rs.y) / 2;
  const torsoH = Math.abs(hipMidY - shMidY);
  if (torsoH < 1e-3) return pose;
  const targetTorso = 0.27;
  const scale = targetTorso / torsoH;
  const targetHipX = 0.5;
  const targetHipY = 0.495;
  return pose.map(p => {
    if (!p) return null;
    return {
      ...p,
      x: targetHipX + (p.x - hipMidX) * scale,
      y: targetHipY + (p.y - hipMidY) * scale,
    };
  });
}
