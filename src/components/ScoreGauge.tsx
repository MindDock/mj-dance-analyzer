import { useEffect, useState } from 'react';
import { gradeFor } from '../lib/poseMath';

type Props = {
  score: number;
  size?: number;
  label?: string;
};

export function ScoreGauge({ score, size = 220, label = 'Sync' }: Props) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf = 0;
    let v = display;
    const tick = () => {
      v += (score - v) * 0.18;
      setDisplay(v);
      if (Math.abs(score - v) > 0.05) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score]);

  const grade = gradeFor(display);
  const stroke = 12;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const arcLen = 2 * Math.PI * r * 0.8;
  const offset = arcLen * (1 - display / 100);
  const startAngle = 144;

  const colorFor = grade.tone === 'gold' ? '#ffd166'
    : grade.tone === 'neon' ? '#3ad1ff'
    : grade.tone === 'amber' ? '#ffa86b'
    : '#ff5d8f';

  return (
    <div className="score-gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="gauge-bg" x1="0" x2="1">
            <stop offset="0" stopColor="rgba(255,255,255,0.05)" />
            <stop offset="1" stopColor="rgba(255,255,255,0.12)" />
          </linearGradient>
          <linearGradient id="gauge-fg" x1="0" x2="1">
            <stop offset="0" stopColor={colorFor} stopOpacity="0.5" />
            <stop offset="1" stopColor={colorFor} />
          </linearGradient>
          <filter id="gauge-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="url(#gauge-bg)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arcLen} ${2 * Math.PI * r}`}
          transform={`rotate(${startAngle} ${cx} ${cy})`}
        />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="url(#gauge-fg)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arcLen} ${2 * Math.PI * r}`}
          strokeDashoffset={offset}
          transform={`rotate(${startAngle} ${cx} ${cy})`}
          filter="url(#gauge-glow)"
          style={{ transition: 'stroke 0.4s ease' }}
        />
      </svg>
      <div className="score-gauge-inner">
        <div className="score-gauge-letter" style={{ color: colorFor }}>{grade.letter}</div>
        <div className="score-gauge-value">{Math.round(display)}<span>/100</span></div>
        <div className="score-gauge-label">{label} · {grade.label}</div>
      </div>
    </div>
  );
}
