import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { MJMove } from '../data/mjMoves';
import { ReferenceDancer } from './ReferenceDancer';

type Props = {
  move: MJMove;
  index: number;
};

export function MoveCard({ move, index }: Props) {
  return (
    <Link
      to={`/move/${move.id}`}
      className="move-card"
      style={{ ['--accent' as any]: move.accent, animationDelay: `${index * 70}ms` }}
    >
      <div className="move-card-stage">
        <ReferenceDancer move={move} playing showAngles={false} />
        <div className="move-card-stage-overlay" />
      </div>
      <div className="move-card-meta">
        <div className="move-card-row">
          <span className="move-card-num">{String(index + 1).padStart(2, '0')}</span>
          <span className={`difficulty-pill diff-${move.difficulty.toLowerCase()}`}>{move.difficulty}</span>
        </div>
        <h3 className="move-card-title">{move.name}</h3>
        <p className="move-card-cn">{move.cnName}</p>
        <p className="move-card-tag">{move.tagline}</p>
        <div className="move-card-foot">
          <span>{move.song} · {move.bpm} BPM</span>
          <ArrowUpRight size={16} />
        </div>
      </div>
    </Link>
  );
}
