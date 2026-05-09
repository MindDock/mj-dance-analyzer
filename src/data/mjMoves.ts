import type { Keyframe, JointKey } from '../lib/poseTypes';
import {
  MOONWALK_TRACK, LEAN_TRACK, TOE_STAND_TRACK, CROTCH_GRAB_TRACK,
  SPIN_TRACK, SIDE_SLIDE_TRACK, SIDEWALK_TRACK, ROBOT_TRACK,
} from './keyframes';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Signature' | 'Master';

export type BreakdownStep = {
  title: string;
  detail: string;
};

export type MJMove = {
  id: string;
  name: string;
  cnName: string;
  era: string;
  song: string;
  bpm: number;
  durationMs: number;
  difficulty: Difficulty;
  tagline: string;
  description: string;
  breakdown: BreakdownStep[];
  focus: { joint: JointKey; weight: number }[];
  keyframes: Keyframe[];
  loop: boolean;
  // YouTube reference: a query string for the official search; users can pin a
  // specific videoId (persisted in localStorage). We intentionally do NOT
  // hard-code video IDs — the iframe is filled at runtime from user input.
  youtubeQuery: string;
  defaultVideoId?: string;
  accent: string;
};

export const MJ_MOVES: MJMove[] = [
  {
    id: 'moonwalk',
    name: 'The Moonwalk',
    cnName: '月球漫步',
    era: 'Motown 25 · 1983',
    song: 'Billie Jean',
    bpm: 117,
    durationMs: 2050,
    difficulty: 'Signature',
    tagline: 'The illusion of walking forward while gliding back.',
    description:
      'Popularized by Michael at Motown 25, the Moonwalk is a foot-by-foot illusion: one foot rolls from heel-down to toe while the other foot slides backward flat. Mastery is in the timing of the heel-pop and weight transfer.',
    breakdown: [
      { title: '01 · Start in T-position', detail: 'Right heel up, left foot flat behind. Weight on left ball.' },
      { title: '02 · Slide back the flat foot', detail: 'Left foot slides backward — the foot stays low and parallel.' },
      { title: '03 · Snap heel down', detail: 'Right heel drops. Now right is the flat foot, left heel pops up.' },
      { title: '04 · Reverse and repeat', detail: 'The pattern alternates with metronomic timing — never hurry.' },
    ],
    focus: [
      { joint: 'leftKnee', weight: 1.2 },
      { joint: 'rightKnee', weight: 1.2 },
      { joint: 'leftHip', weight: 0.8 },
      { joint: 'rightHip', weight: 0.8 },
      { joint: 'torsoLean', weight: 1.0 },
    ],
    keyframes: MOONWALK_TRACK,
    loop: true,
    youtubeQuery: 'Michael Jackson Billie Jean Motown 25 Moonwalk',
    accent: '#9b8cff',
  },
  {
    id: 'lean',
    name: 'Anti-Gravity Lean',
    cnName: '反重力倾斜',
    era: 'Smooth Criminal · 1988',
    song: 'Smooth Criminal',
    bpm: 117,
    durationMs: 3200,
    difficulty: 'Master',
    tagline: 'A 45° forward fall that defies physics.',
    description:
      'Originally engineered with patented hitch-boots locking the heel into a stage cleat, the Anti-Gravity Lean is now a core test for ankle/core control. The body must remain a perfectly straight line rotating from the ankle.',
    breakdown: [
      { title: '01 · Engage the chain', detail: 'Hamstrings, glutes, abs — fire as one rigid plank.' },
      { title: '02 · Rise to the ball', detail: 'Lift heels in unison. Both knees stay locked.' },
      { title: '03 · Hinge at the ankle', detail: 'Send body forward as a single line. No bending at the hip.' },
      { title: '04 · Hold and reverse', detail: 'Freeze at the apex. Pull yourself back via the calves.' },
    ],
    focus: [
      { joint: 'torsoLean', weight: 2.5 },
      { joint: 'leftKnee', weight: 1.2 },
      { joint: 'rightKnee', weight: 1.2 },
      { joint: 'leftHip', weight: 0.8 },
      { joint: 'rightHip', weight: 0.8 },
    ],
    keyframes: LEAN_TRACK,
    loop: true,
    youtubeQuery: 'Michael Jackson Smooth Criminal lean live',
    accent: '#ff7a59',
  },
  {
    id: 'toe-stand',
    name: 'Toe Stand',
    cnName: '足尖站立',
    era: 'Heal The World Tour · 1992',
    song: 'Heal The World',
    bpm: 80,
    durationMs: 2400,
    difficulty: 'Intermediate',
    tagline: 'Vertical extension to the very edge of balance.',
    description:
      'A controlled rise from grounded crouch to ball-of-foot peak with full vertical line through the body. The arms reach skyward, eyes follow.',
    breakdown: [
      { title: '01 · Ground the chain', detail: 'Crouch. Plant heels. Center over arches.' },
      { title: '02 · Rise vertically', detail: 'Knees extend, hips push up — torso travels straight up.' },
      { title: '03 · Heels off the floor', detail: 'Roll up the foot. Toes stay long, ankles stable.' },
      { title: '04 · Apex hold', detail: 'Arms reach. Stand still on balls. Three-second freeze.' },
    ],
    focus: [
      { joint: 'leftKnee', weight: 1.5 },
      { joint: 'rightKnee', weight: 1.5 },
      { joint: 'leftShoulder', weight: 1.0 },
      { joint: 'rightShoulder', weight: 1.0 },
    ],
    keyframes: TOE_STAND_TRACK,
    loop: true,
    youtubeQuery: 'Michael Jackson toe stand live',
    accent: '#ffd166',
  },
  {
    id: 'crotch-grab',
    name: 'Pelvic Snap',
    cnName: '招牌动作',
    era: 'Bad Tour · 1987',
    song: 'Bad',
    bpm: 115,
    durationMs: 1400,
    difficulty: 'Signature',
    tagline: 'The most-imitated accent in pop history.',
    description:
      'A kinetic accent: right hand whips inward as the pelvis pops forward. Left arm extends like a counter-balance. Force comes from the lower back, not the arm.',
    breakdown: [
      { title: '01 · Load', detail: 'Right arm cocks back. Left arm pulls in. Knees soft.' },
      { title: '02 · Drive', detail: 'Right hand snaps to belt-line. Hips fire forward.' },
      { title: '03 · Punctuate', detail: 'Left arm extends out for balance and silhouette.' },
      { title: '04 · Hold the line', detail: 'Freeze for one full beat — let the audience catch up.' },
    ],
    focus: [
      { joint: 'rightElbow', weight: 1.6 },
      { joint: 'rightShoulder', weight: 1.4 },
      { joint: 'leftElbow', weight: 1.0 },
      { joint: 'leftShoulder', weight: 1.0 },
      { joint: 'torsoLean', weight: 0.8 },
    ],
    keyframes: CROTCH_GRAB_TRACK,
    loop: true,
    youtubeQuery: 'Michael Jackson Bad live signature pose',
    accent: '#ff4d8d',
  },
  {
    id: 'spin',
    name: 'The Spin',
    cnName: '招牌旋转',
    era: 'Dangerous Tour · 1992',
    song: 'Black Or White',
    bpm: 120,
    durationMs: 1600,
    difficulty: 'Master',
    tagline: 'A perfect 360° on the ball of one foot.',
    description:
      'Spotting, posture, and a clean center of gravity. The arms generate torque on take-off then pull in to accelerate. Land facing front with a sharp accent.',
    breakdown: [
      { title: '01 · Wind', detail: 'Arms extended, head spotted forward.' },
      { title: '02 · Drive', detail: 'Push off ball of foot, pull arms in to spin.' },
      { title: '03 · Rotate', detail: 'Stay tall — knees soft, core locked.' },
      { title: '04 · Land + accent', detail: 'Spot front, arm flick, freeze.' },
    ],
    focus: [
      { joint: 'leftShoulder', weight: 1.2 },
      { joint: 'rightShoulder', weight: 1.2 },
      { joint: 'leftElbow', weight: 1.0 },
      { joint: 'rightElbow', weight: 1.0 },
      { joint: 'torsoLean', weight: 1.0 },
    ],
    keyframes: SPIN_TRACK,
    loop: true,
    youtubeQuery: 'Michael Jackson spin live performance',
    accent: '#3ad1ff',
  },
  {
    id: 'side-slide',
    name: 'Side Slide',
    cnName: '侧滑',
    era: 'This Is It rehearsals · 2009',
    song: 'They Don\'t Care About Us',
    bpm: 92,
    durationMs: 2400,
    difficulty: 'Beginner',
    tagline: 'Lateral glide — feet lie, body sells.',
    description:
      'A subtle lateral motion where the lead foot slides while the trailing foot follows. The torso barely registers movement — only the feet do the work.',
    breakdown: [
      { title: '01 · Center', detail: 'Feet together, weight 50/50.' },
      { title: '02 · Lead extends', detail: 'Slide one foot out flat.' },
      { title: '03 · Body arrives', detail: 'Follow with the trailing foot.' },
      { title: '04 · Reverse', detail: 'Same motion, opposite direction.' },
    ],
    focus: [
      { joint: 'leftKnee', weight: 1.1 },
      { joint: 'rightKnee', weight: 1.1 },
      { joint: 'leftHip', weight: 1.0 },
      { joint: 'rightHip', weight: 1.0 },
    ],
    keyframes: SIDE_SLIDE_TRACK,
    loop: true,
    youtubeQuery: 'Michael Jackson side slide rehearsal',
    accent: '#7af0c5',
  },
  {
    id: 'sidewalk',
    name: 'Sidewalk',
    cnName: '侧步',
    era: 'Bad Tour · 1987',
    song: 'The Way You Make Me Feel',
    bpm: 117,
    durationMs: 2400,
    difficulty: 'Intermediate',
    tagline: 'Step-cross-step — travel without facing the wall.',
    description:
      'The torso stays facing front while feet execute step-behind-step. Used to traverse the stage without losing audience contact.',
    breakdown: [
      { title: '01 · Step out', detail: 'Lead foot opens to the side.' },
      { title: '02 · Cross behind', detail: 'Trailing foot crosses behind the lead.' },
      { title: '03 · Step out again', detail: 'Lead foot opens further.' },
      { title: '04 · Close', detail: 'Trailing foot meets lead — full unit moved.' },
    ],
    focus: [
      { joint: 'leftKnee', weight: 1.0 },
      { joint: 'rightKnee', weight: 1.0 },
      { joint: 'leftHip', weight: 1.2 },
      { joint: 'rightHip', weight: 1.2 },
    ],
    keyframes: SIDEWALK_TRACK,
    loop: true,
    youtubeQuery: 'Michael Jackson The Way You Make Me Feel live',
    accent: '#c98aff',
  },
  {
    id: 'robot',
    name: 'Robot Lock',
    cnName: '机器人锁定',
    era: 'Dancing Machine · 1974',
    song: 'Dancing Machine',
    bpm: 110,
    durationMs: 2400,
    difficulty: 'Beginner',
    tagline: 'Right-angle precision and isolation.',
    description:
      'Adopted from the Lockers of LA, this isolation-based style uses sharp 90° angles and complete mid-motion freezes. Every joint is mechanical.',
    breakdown: [
      { title: '01 · Extend', detail: 'Right arm shoots out, parallel to floor.' },
      { title: '02 · Lock', detail: 'Elbow snaps 90°, wrist locks vertical.' },
      { title: '03 · Mirror', detail: 'Same on the left side, sharp tick.' },
      { title: '04 · Pop', detail: 'Pop chest forward to mark the beat.' },
    ],
    focus: [
      { joint: 'leftElbow', weight: 1.6 },
      { joint: 'rightElbow', weight: 1.6 },
      { joint: 'leftShoulder', weight: 1.2 },
      { joint: 'rightShoulder', weight: 1.2 },
    ],
    keyframes: ROBOT_TRACK,
    loop: true,
    youtubeQuery: 'Jackson 5 Dancing Machine robot',
    accent: '#5ee7ff',
  },
];

export const moveById = (id: string) => MJ_MOVES.find(m => m.id === id);
