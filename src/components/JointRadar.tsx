import type { JointDelta } from '../lib/poseMath';
import { JOINT_LABELS } from '../lib/poseTypes';

type Props = {
  perJoint: JointDelta[];
  size?: number;
};

export function JointRadar({ perJoint, size = 280 }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 36;
  const n = perJoint.length || 1;

  const pointAt = (i: number, magnitude: number) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const rr = r * magnitude;
    return [cx + Math.cos(angle) * rr, cy + Math.sin(angle) * rr];
  };

  const polygon = perJoint.map((j, i) => pointAt(i, j.score / 100).join(',')).join(' ');
  const referencePoly = perJoint.map((_, i) => pointAt(i, 1).join(',')).join(' ');

  return (
    <div className="joint-radar">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <radialGradient id="radar-fill" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="rgba(255, 209, 102, 0.5)" />
            <stop offset="1" stopColor="rgba(255, 209, 102, 0.05)" />
          </radialGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map(scale => (
          <polygon
            key={scale}
            points={perJoint.map((_, i) => pointAt(i, scale).join(',')).join(' ')}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
          />
        ))}
        {perJoint.map((_, i) => {
          const [x, y] = pointAt(i, 1);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.05)" />;
        })}
        <polygon points={referencePoly} fill="none" stroke="rgba(255,209,102,0.18)" strokeDasharray="4 4" />
        <polygon
          points={polygon}
          fill="url(#radar-fill)"
          stroke="#ffd166"
          strokeWidth={1.5}
          style={{ transition: 'all 0.25s ease' }}
        />
        {perJoint.map((j, i) => {
          const [x, y] = pointAt(i, 1.18);
          return (
            <text
              key={j.joint}
              x={x}
              y={y}
              fill="rgba(240,240,245,0.7)"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {JOINT_LABELS[j.joint]}
            </text>
          );
        })}
        {perJoint.map((j, i) => {
          const [x, y] = pointAt(i, j.score / 100);
          return (
            <circle
              key={j.joint + 'p'}
              cx={x}
              cy={y}
              r={3}
              fill="#ffd166"
            />
          );
        })}
      </svg>
    </div>
  );
}
