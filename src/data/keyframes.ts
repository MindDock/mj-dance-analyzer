import type { Keyframe, Pose33, Landmark } from '../lib/poseTypes';
import { LM } from '../lib/poseTypes';

const empty33 = (): Pose33 => Array(33).fill(null);

type Pt = { x: number; y: number; z?: number };

function buildPose(spec: Partial<Record<number, Pt>>): Pose33 {
  const out = empty33();
  for (const k of Object.keys(spec)) {
    const idx = Number(k);
    const p = spec[idx]!;
    out[idx] = { x: p.x, y: p.y, z: p.z ?? 0, visibility: 1 } as Landmark;
  }
  for (let i = 0; i < 33; i++) {
    if (out[i] === null) {
      out[i] = derived(out, i);
    }
  }
  return out;
}

function derived(pose: Pose33, idx: number): Landmark | null {
  const ls = pose[LM.LEFT_SHOULDER];
  const rs = pose[LM.RIGHT_SHOULDER];
  const lh = pose[LM.LEFT_HIP];
  const rh = pose[LM.RIGHT_HIP];
  const nose = pose[LM.NOSE];
  if (!ls || !rs) return null;

  switch (idx) {
    case LM.LEFT_EAR:
      return nose ? { x: nose.x - 0.025, y: nose.y, z: 0, visibility: 1 } : null;
    case LM.RIGHT_EAR:
      return nose ? { x: nose.x + 0.025, y: nose.y, z: 0, visibility: 1 } : null;
    case LM.LEFT_EYE:
      return nose ? { x: nose.x - 0.018, y: nose.y - 0.012, z: 0, visibility: 1 } : null;
    case LM.RIGHT_EYE:
      return nose ? { x: nose.x + 0.018, y: nose.y - 0.012, z: 0, visibility: 1 } : null;
    case LM.LEFT_HIP:
      return ls && lh ? lh : (ls ? { x: ls.x + 0.005, y: ls.y + 0.27, z: 0, visibility: 1 } : null);
    case LM.RIGHT_HIP:
      return rs && rh ? rh : (rs ? { x: rs.x - 0.005, y: rs.y + 0.27, z: 0, visibility: 1 } : null);
    case 1: case 3: case 4: case 6: case 9: case 10:
      return nose ? { x: nose.x, y: nose.y, z: 0, visibility: 0.5 } : null;
    case 17: case 19: case 21: {
      const w = pose[LM.LEFT_WRIST];
      return w ? { x: w.x, y: w.y, z: 0, visibility: 0.5 } : null;
    }
    case 18: case 20: case 22: {
      const w = pose[LM.RIGHT_WRIST];
      return w ? { x: w.x, y: w.y, z: 0, visibility: 0.5 } : null;
    }
    default:
      return null;
  }
}

// =========================================================================
// 1. MOONWALK — Billie Jean / 117 BPM
//    Forward-step toe-up → heel-roll backslide; alternate feet.
// =========================================================================
export const MOONWALK_TRACK: Keyframe[] = [
  {
    t: 0,
    caption: 'Neutral stance — weight centered, slight forward lean.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.42, y: 0.355 },
      [LM.RIGHT_ELBOW]: { x: 0.58, y: 0.355 },
      [LM.LEFT_WRIST]: { x: 0.41, y: 0.475 },
      [LM.RIGHT_WRIST]: { x: 0.59, y: 0.475 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }),
  },
  {
    t: 0.25,
    caption: 'Right heel lifts — pivot on toe, weight to left.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.498, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.433, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.563, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.42, y: 0.355 },
      [LM.RIGHT_ELBOW]: { x: 0.58, y: 0.355 },
      [LM.LEFT_WRIST]: { x: 0.405, y: 0.485 },
      [LM.RIGHT_WRIST]: { x: 0.6, y: 0.49 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.55, y: 0.71 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.555, y: 0.84 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.555, y: 0.81 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.572, y: 0.895 },
    }),
  },
  {
    t: 0.5,
    caption: 'Left foot slides backward flat — right toe still planted.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.498, y: 0.135 },
      [LM.LEFT_SHOULDER]: { x: 0.43, y: 0.23 },
      [LM.RIGHT_SHOULDER]: { x: 0.56, y: 0.23 },
      [LM.LEFT_ELBOW]: { x: 0.418, y: 0.36 },
      [LM.RIGHT_ELBOW]: { x: 0.582, y: 0.36 },
      [LM.LEFT_WRIST]: { x: 0.4, y: 0.49 },
      [LM.RIGHT_WRIST]: { x: 0.605, y: 0.49 },
      [LM.LEFT_HIP]: { x: 0.452, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.542, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.45, y: 0.71 },
      [LM.RIGHT_KNEE]: { x: 0.548, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.42, y: 0.885 },
      [LM.RIGHT_ANKLE]: { x: 0.57, y: 0.86 },
      [LM.LEFT_HEEL]: { x: 0.405, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.572, y: 0.835 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.445, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.585, y: 0.895 },
    }),
  },
  {
    t: 0.75,
    caption: 'Mirror — left heel lifts, right foot prepares to glide.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.502, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.437, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.567, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.42, y: 0.355 },
      [LM.RIGHT_ELBOW]: { x: 0.58, y: 0.355 },
      [LM.LEFT_WRIST]: { x: 0.4, y: 0.49 },
      [LM.RIGHT_WRIST]: { x: 0.595, y: 0.485 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.45, y: 0.71 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.445, y: 0.84 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.445, y: 0.81 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.462, y: 0.895 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }),
  },
];

// =========================================================================
// 2. ANTI-GRAVITY LEAN — 45° forward fall from the ankle (Smooth Criminal)
// =========================================================================
export const LEAN_TRACK: Keyframe[] = [
  {
    t: 0,
    caption: 'Upright — heels grounded, fedora tilted.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.41, y: 0.36 },
      [LM.RIGHT_ELBOW]: { x: 0.59, y: 0.36 },
      [LM.LEFT_WRIST]: { x: 0.4, y: 0.48 },
      [LM.RIGHT_WRIST]: { x: 0.6, y: 0.48 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }),
  },
  {
    t: 0.4,
    // 22.5° lean — body rotates around ankle pivot
    caption: '22° lean — heels begin to lift, body rigid.',
    pose: rotatePose(buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.4, y: 0.34 },
      [LM.RIGHT_ELBOW]: { x: 0.6, y: 0.34 },
      [LM.LEFT_WRIST]: { x: 0.38, y: 0.45 },
      [LM.RIGHT_WRIST]: { x: 0.62, y: 0.45 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.452, y: 0.86 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.86 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }), 0.392, { x: 0.5, y: 0.88 }, [
      LM.NOSE, LM.LEFT_SHOULDER, LM.RIGHT_SHOULDER, LM.LEFT_ELBOW, LM.RIGHT_ELBOW,
      LM.LEFT_WRIST, LM.RIGHT_WRIST, LM.LEFT_HIP, LM.RIGHT_HIP,
      LM.LEFT_KNEE, LM.RIGHT_KNEE,
    ]),
  },
  {
    t: 0.7,
    caption: '45° peak lean — ankle hinge holds, body line straight.',
    pose: rotatePose(buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.4, y: 0.32 },
      [LM.RIGHT_ELBOW]: { x: 0.6, y: 0.32 },
      [LM.LEFT_WRIST]: { x: 0.36, y: 0.43 },
      [LM.RIGHT_WRIST]: { x: 0.64, y: 0.43 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.46, y: 0.83 },
      [LM.RIGHT_HEEL]: { x: 0.54, y: 0.83 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }), 0.785, { x: 0.5, y: 0.88 }, [
      LM.NOSE, LM.LEFT_SHOULDER, LM.RIGHT_SHOULDER, LM.LEFT_ELBOW, LM.RIGHT_ELBOW,
      LM.LEFT_WRIST, LM.RIGHT_WRIST, LM.LEFT_HIP, LM.RIGHT_HIP,
      LM.LEFT_KNEE, LM.RIGHT_KNEE,
    ]),
  },
];

// Rotate selected joints around a pivot (radians)
function rotatePose(pose: Pose33, theta: number, pivot: Pt, indices: number[]): Pose33 {
  const out = pose.slice();
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  for (const i of indices) {
    const p = out[i];
    if (!p) continue;
    const dx = p.x - pivot.x;
    const dy = p.y - pivot.y;
    out[i] = {
      ...p,
      x: pivot.x + dx * cos + dy * sin,
      y: pivot.y - dx * sin + dy * cos,
    };
  }
  for (const i of indices) {
    if (!out[i]) continue;
    if (i === LM.NOSE) {
      out[LM.LEFT_EYE] = out[LM.RIGHT_EYE] = out[LM.LEFT_EAR] = out[LM.RIGHT_EAR] = null;
    }
  }
  for (let i = 0; i < 33; i++) {
    if (out[i] === null) {
      out[i] = derived(out, i);
    }
  }
  return out;
}

// =========================================================================
// 3. TOE STAND — full extension upward
// =========================================================================
export const TOE_STAND_TRACK: Keyframe[] = [
  {
    t: 0,
    caption: 'Crouch — knees bent, weight low.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.2 },
      [LM.LEFT_SHOULDER]: { x: 0.43, y: 0.3 },
      [LM.RIGHT_SHOULDER]: { x: 0.57, y: 0.3 },
      [LM.LEFT_ELBOW]: { x: 0.4, y: 0.4 },
      [LM.RIGHT_ELBOW]: { x: 0.6, y: 0.4 },
      [LM.LEFT_WRIST]: { x: 0.39, y: 0.5 },
      [LM.RIGHT_WRIST]: { x: 0.61, y: 0.5 },
      [LM.LEFT_HIP]: { x: 0.45, y: 0.55 },
      [LM.RIGHT_HIP]: { x: 0.55, y: 0.55 },
      [LM.LEFT_KNEE]: { x: 0.43, y: 0.72 },
      [LM.RIGHT_KNEE]: { x: 0.57, y: 0.72 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.9 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.9 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.91 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.91 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.91 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.91 },
    }),
  },
  {
    t: 0.5,
    caption: 'Mid-rise — knees straightening, arms initiating outward.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.43, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.57, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.39, y: 0.32 },
      [LM.RIGHT_ELBOW]: { x: 0.61, y: 0.32 },
      [LM.LEFT_WRIST]: { x: 0.36, y: 0.42 },
      [LM.RIGHT_WRIST]: { x: 0.64, y: 0.42 },
      [LM.LEFT_HIP]: { x: 0.46, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.54, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.452, y: 0.86 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.86 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }),
  },
  {
    t: 1,
    caption: 'Peak — full toe-stand, arms stretched, eyes up.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.07 },
      [LM.LEFT_SHOULDER]: { x: 0.43, y: 0.16 },
      [LM.RIGHT_SHOULDER]: { x: 0.57, y: 0.16 },
      [LM.LEFT_ELBOW]: { x: 0.36, y: 0.1 },
      [LM.RIGHT_ELBOW]: { x: 0.64, y: 0.1 },
      [LM.LEFT_WRIST]: { x: 0.32, y: 0.04 },
      [LM.RIGHT_WRIST]: { x: 0.68, y: 0.04 },
      [LM.LEFT_HIP]: { x: 0.46, y: 0.45 },
      [LM.RIGHT_HIP]: { x: 0.54, y: 0.45 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.66 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.66 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.84 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.84 },
      [LM.LEFT_HEEL]: { x: 0.452, y: 0.78 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.78 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.91 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.91 },
    }),
  },
];

// =========================================================================
// 4. CROTCH GRAB — signature pelvic snap
// =========================================================================
export const CROTCH_GRAB_TRACK: Keyframe[] = [
  {
    t: 0,
    caption: 'Loaded — right arm cocked back, hat low.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.43, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.57, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.36, y: 0.3 },
      [LM.RIGHT_ELBOW]: { x: 0.64, y: 0.3 },
      [LM.LEFT_WRIST]: { x: 0.3, y: 0.4 },
      [LM.RIGHT_WRIST]: { x: 0.7, y: 0.4 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.45, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.55, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.45, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.55, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.438, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.538, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.475, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.575, y: 0.892 },
    }),
  },
  {
    t: 0.45,
    caption: 'Snap — right hand to crotch, hip thrust, left arm out.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.49, y: 0.135 },
      [LM.LEFT_SHOULDER]: { x: 0.42, y: 0.235 },
      [LM.RIGHT_SHOULDER]: { x: 0.56, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.34, y: 0.27 },
      [LM.RIGHT_ELBOW]: { x: 0.58, y: 0.4 },
      [LM.LEFT_WRIST]: { x: 0.27, y: 0.22 },
      [LM.RIGHT_WRIST]: { x: 0.51, y: 0.5 },
      [LM.LEFT_HIP]: { x: 0.45, y: 0.49 },
      [LM.RIGHT_HIP]: { x: 0.54, y: 0.49 },
      [LM.LEFT_KNEE]: { x: 0.45, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.55, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.45, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.55, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.438, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.538, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.475, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.575, y: 0.892 },
    }),
  },
  {
    t: 0.7,
    caption: 'Hold — frozen accent.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.49, y: 0.135 },
      [LM.LEFT_SHOULDER]: { x: 0.42, y: 0.235 },
      [LM.RIGHT_SHOULDER]: { x: 0.56, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.34, y: 0.27 },
      [LM.RIGHT_ELBOW]: { x: 0.58, y: 0.4 },
      [LM.LEFT_WRIST]: { x: 0.27, y: 0.22 },
      [LM.RIGHT_WRIST]: { x: 0.51, y: 0.5 },
      [LM.LEFT_HIP]: { x: 0.45, y: 0.49 },
      [LM.RIGHT_HIP]: { x: 0.54, y: 0.49 },
      [LM.LEFT_KNEE]: { x: 0.45, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.55, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.45, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.55, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.438, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.538, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.475, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.575, y: 0.892 },
    }),
  },
  {
    t: 0.95,
    caption: 'Recover.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.43, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.57, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.4, y: 0.355 },
      [LM.RIGHT_ELBOW]: { x: 0.6, y: 0.355 },
      [LM.LEFT_WRIST]: { x: 0.39, y: 0.48 },
      [LM.RIGHT_WRIST]: { x: 0.61, y: 0.48 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }),
  },
];

// =========================================================================
// 5. THE SPIN — 360° on the ball of the foot. We fake depth via shoulder x.
// =========================================================================
function spinFrame(theta: number): Pose33 {
  const r = 0.07;
  const cx = 0.5;
  const sx = (sign: 1 | -1) => cx + sign * r * Math.cos(theta);
  const sz = (sign: 1 | -1) => sign * r * Math.sin(theta);
  return buildPose({
    [LM.NOSE]: { x: 0.5 + 0.005 * Math.sin(theta), y: 0.13 },
    [LM.LEFT_SHOULDER]: { x: sx(-1), y: 0.225, z: sz(-1) },
    [LM.RIGHT_SHOULDER]: { x: sx(1), y: 0.225, z: sz(1) },
    [LM.LEFT_ELBOW]: { x: cx + (sx(-1) - cx) * 1.6, y: 0.32, z: sz(-1) * 1.6 },
    [LM.RIGHT_ELBOW]: { x: cx + (sx(1) - cx) * 1.6, y: 0.32, z: sz(1) * 1.6 },
    [LM.LEFT_WRIST]: { x: cx + (sx(-1) - cx) * 2.2, y: 0.4, z: sz(-1) * 2.2 },
    [LM.RIGHT_WRIST]: { x: cx + (sx(1) - cx) * 2.2, y: 0.4, z: sz(1) * 2.2 },
    [LM.LEFT_HIP]: { x: cx + (sx(-1) - cx) * 0.65, y: 0.495 },
    [LM.RIGHT_HIP]: { x: cx + (sx(1) - cx) * 0.65, y: 0.495 },
    [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
    [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
    [LM.LEFT_ANKLE]: { x: 0.48, y: 0.88 },
    [LM.RIGHT_ANKLE]: { x: 0.52, y: 0.88 },
    [LM.LEFT_HEEL]: { x: 0.475, y: 0.892 },
    [LM.RIGHT_HEEL]: { x: 0.515, y: 0.892 },
    [LM.LEFT_FOOT_INDEX]: { x: 0.495, y: 0.892 },
    [LM.RIGHT_FOOT_INDEX]: { x: 0.535, y: 0.892 },
  });
}

export const SPIN_TRACK: Keyframe[] = [
  { t: 0, caption: 'Front facing — arms extended.', pose: spinFrame(0) },
  { t: 0.25, caption: '90° — profile.', pose: spinFrame(Math.PI / 2) },
  { t: 0.5, caption: '180° — back to camera.', pose: spinFrame(Math.PI) },
  { t: 0.75, caption: '270° — opposite profile.', pose: spinFrame(3 * Math.PI / 2) },
  { t: 0.99, caption: 'Land — front, arm flick.', pose: spinFrame(2 * Math.PI - 0.01) },
];

// =========================================================================
// 6. SIDE SLIDE — lateral glide maintaining frontal pose
// =========================================================================
export const SIDE_SLIDE_TRACK: Keyframe[] = [
  {
    t: 0,
    caption: 'Center — feet together.',
    pose: shiftPose(neutralStance(), 0),
  },
  {
    t: 0.3,
    caption: 'Lead foot extends right.',
    pose: shiftPose(neutralStance(), 0.05, { spreadFeet: 0.12 }),
  },
  {
    t: 0.5,
    caption: 'Glide — body arrives at right.',
    pose: shiftPose(neutralStance(), 0.1),
  },
  {
    t: 0.8,
    caption: 'Lead foot extends left.',
    pose: shiftPose(neutralStance(), -0.05, { spreadFeet: 0.12 }),
  },
  {
    t: 1,
    caption: 'Glide — body arrives at left.',
    pose: shiftPose(neutralStance(), -0.1),
  },
];

function neutralStance(): Pose33 {
  return buildPose({
    [LM.NOSE]: { x: 0.5, y: 0.13 },
    [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
    [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
    [LM.LEFT_ELBOW]: { x: 0.41, y: 0.36 },
    [LM.RIGHT_ELBOW]: { x: 0.59, y: 0.36 },
    [LM.LEFT_WRIST]: { x: 0.4, y: 0.49 },
    [LM.RIGHT_WRIST]: { x: 0.6, y: 0.49 },
    [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
    [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
    [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
    [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
    [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
    [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
    [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
    [LM.RIGHT_HEEL]: { x: 0.528, y: 0.892 },
    [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
    [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
  });
}

function shiftPose(pose: Pose33, dx: number, opts?: { spreadFeet?: number }): Pose33 {
  const out = pose.map(p => p ? { ...p, x: p.x + dx } : null);
  if (opts?.spreadFeet) {
    const ankles = [LM.LEFT_ANKLE, LM.RIGHT_ANKLE, LM.LEFT_HEEL, LM.RIGHT_HEEL, LM.LEFT_FOOT_INDEX, LM.RIGHT_FOOT_INDEX];
    for (const i of ankles) {
      const p = out[i];
      if (!p) continue;
      const sign = p.x > 0.5 + dx ? 1 : -1;
      out[i] = { ...p, x: p.x + sign * opts.spreadFeet };
    }
  }
  return out;
}

// =========================================================================
// 7. SIDEWALK — step-cross-step lateral travel
// =========================================================================
export const SIDEWALK_TRACK: Keyframe[] = [
  {
    t: 0,
    caption: 'Side step right.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.41, y: 0.36 },
      [LM.RIGHT_ELBOW]: { x: 0.59, y: 0.36 },
      [LM.LEFT_WRIST]: { x: 0.4, y: 0.49 },
      [LM.RIGHT_WRIST]: { x: 0.6, y: 0.49 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.55, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.6, y: 0.85 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.59, y: 0.86 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.62, y: 0.86 },
    }),
  },
  {
    t: 0.33,
    caption: 'Cross — left behind right.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.51, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.445, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.575, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.42, y: 0.36 },
      [LM.RIGHT_ELBOW]: { x: 0.6, y: 0.36 },
      [LM.LEFT_WRIST]: { x: 0.41, y: 0.49 },
      [LM.RIGHT_WRIST]: { x: 0.61, y: 0.49 },
      [LM.LEFT_HIP]: { x: 0.465, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.555, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.55, y: 0.71 },
      [LM.RIGHT_KNEE]: { x: 0.59, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.6, y: 0.86 },
      [LM.RIGHT_ANKLE]: { x: 0.6, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.59, y: 0.872 },
      [LM.RIGHT_HEEL]: { x: 0.588, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.625, y: 0.872 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.625, y: 0.892 },
    }),
  },
  {
    t: 0.66,
    caption: 'Open — right steps further right.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.52, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.455, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.585, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.43, y: 0.36 },
      [LM.RIGHT_ELBOW]: { x: 0.61, y: 0.36 },
      [LM.LEFT_WRIST]: { x: 0.42, y: 0.49 },
      [LM.RIGHT_WRIST]: { x: 0.62, y: 0.49 },
      [LM.LEFT_HIP]: { x: 0.475, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.565, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.55, y: 0.71 },
      [LM.RIGHT_KNEE]: { x: 0.66, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.6, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.7, y: 0.85 },
      [LM.LEFT_HEEL]: { x: 0.588, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.69, y: 0.86 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.625, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.72, y: 0.86 },
    }),
  },
  {
    t: 1,
    caption: 'Close — feet together, shifted right.',
    pose: shiftPose(neutralStance(), 0.05),
  },
];

// =========================================================================
// 8. ROBOT LOCK — sharp 90° angles, freeze
// =========================================================================
export const ROBOT_TRACK: Keyframe[] = [
  {
    t: 0,
    caption: 'Right arm extended forward, locked.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.41, y: 0.36 },
      [LM.RIGHT_ELBOW]: { x: 0.7, y: 0.225 },
      [LM.LEFT_WRIST]: { x: 0.4, y: 0.49 },
      [LM.RIGHT_WRIST]: { x: 0.85, y: 0.225 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }),
  },
  {
    t: 0.28,
    caption: 'Tick — elbow snaps to 90°.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.41, y: 0.36 },
      [LM.RIGHT_ELBOW]: { x: 0.7, y: 0.225 },
      [LM.LEFT_WRIST]: { x: 0.4, y: 0.49 },
      [LM.RIGHT_WRIST]: { x: 0.7, y: 0.08 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }),
  },
  {
    t: 0.55,
    caption: 'Mirror — left arm pops out.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.3, y: 0.225 },
      [LM.RIGHT_ELBOW]: { x: 0.59, y: 0.36 },
      [LM.LEFT_WRIST]: { x: 0.15, y: 0.225 },
      [LM.RIGHT_WRIST]: { x: 0.6, y: 0.49 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }),
  },
  {
    t: 0.85,
    caption: 'Lock — left elbow up 90°.',
    pose: buildPose({
      [LM.NOSE]: { x: 0.5, y: 0.13 },
      [LM.LEFT_SHOULDER]: { x: 0.435, y: 0.225 },
      [LM.RIGHT_SHOULDER]: { x: 0.565, y: 0.225 },
      [LM.LEFT_ELBOW]: { x: 0.3, y: 0.225 },
      [LM.RIGHT_ELBOW]: { x: 0.59, y: 0.36 },
      [LM.LEFT_WRIST]: { x: 0.3, y: 0.08 },
      [LM.RIGHT_WRIST]: { x: 0.6, y: 0.49 },
      [LM.LEFT_HIP]: { x: 0.455, y: 0.495 },
      [LM.RIGHT_HIP]: { x: 0.545, y: 0.495 },
      [LM.LEFT_KNEE]: { x: 0.46, y: 0.7 },
      [LM.RIGHT_KNEE]: { x: 0.54, y: 0.7 },
      [LM.LEFT_ANKLE]: { x: 0.46, y: 0.88 },
      [LM.RIGHT_ANKLE]: { x: 0.54, y: 0.88 },
      [LM.LEFT_HEEL]: { x: 0.448, y: 0.892 },
      [LM.RIGHT_HEEL]: { x: 0.528, y: 0.892 },
      [LM.LEFT_FOOT_INDEX]: { x: 0.485, y: 0.892 },
      [LM.RIGHT_FOOT_INDEX]: { x: 0.565, y: 0.892 },
    }),
  },
];
