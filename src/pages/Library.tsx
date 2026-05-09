import { useMemo, useState } from 'react';
import { MJ_MOVES, type Difficulty } from '../data/mjMoves';
import { MoveCard } from '../components/MoveCard';

const DIFFS: ('All' | Difficulty)[] = ['All', 'Beginner', 'Intermediate', 'Signature', 'Master'];

export function Library() {
  const [filter, setFilter] = useState<'All' | Difficulty>('All');
  const [query, setQuery] = useState('');

  const moves = useMemo(() => MJ_MOVES.filter(m => {
    if (filter !== 'All' && m.difficulty !== filter) return false;
    if (query && !(m.name + m.cnName + m.song).toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [filter, query]);

  return (
    <div className="library">
      <div className="library-head">
        <div>
          <span className="eyebrow">Catalog</span>
          <h1>Eight moves that built a legend.</h1>
          <p>Each entry is a teachable, scoreable unit — keyframes, breakdowns, focus joints, and a live reference.</p>
        </div>
        <div className="library-controls">
          <input
            className="search-input"
            placeholder="Search moves, songs, eras…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="filter-chips">
            {DIFFS.map(d => (
              <button
                key={d}
                className={`chip ${filter === d ? 'active' : ''}`}
                onClick={() => setFilter(d)}
              >{d}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="library-grid">
        {moves.map((m, i) => (
          <MoveCard key={m.id} move={m} index={i} />
        ))}
        {moves.length === 0 && (
          <div className="library-empty">No moves match your filters.</div>
        )}
      </div>
    </div>
  );
}
