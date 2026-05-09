import { useState } from 'react';
import { ExternalLink, Pencil, X, PlayCircle } from 'lucide-react';
import { extractYouTubeId, buildEmbedUrl, buildSearchUrl, getSavedVideoId, saveVideoId, clearVideoId } from '../lib/youtube';

type Props = {
  moveId: string;
  query: string;
  defaultVideoId?: string;
};

export function YouTubeFrame({ moveId, query, defaultVideoId }: Props) {
  const [videoId, setVideoId] = useState<string | null>(() => getSavedVideoId(moveId) ?? defaultVideoId ?? null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  const apply = () => {
    const id = extractYouTubeId(draft);
    if (!id) {
      setError('Paste a valid YouTube URL or 11-character ID');
      return;
    }
    saveVideoId(moveId, id);
    setVideoId(id);
    setDraft('');
    setEditing(false);
    setError(null);
  };

  const reset = () => {
    clearVideoId(moveId);
    setVideoId(defaultVideoId ?? null);
  };

  if (videoId && !editing) {
    return (
      <div className="yt-frame">
        <iframe
          src={buildEmbedUrl(videoId)}
          title={`Reference: ${query}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        <div className="yt-frame-bar">
          <span className="yt-tag"><PlayCircle size={14} /> Live Reference · {videoId}</span>
          <div className="yt-actions">
            <a className="ghost-btn" href={buildSearchUrl(query)} target="_blank" rel="noreferrer" title="Search YouTube">
              <ExternalLink size={14} />
            </a>
            <button className="ghost-btn" onClick={() => setEditing(true)} title="Replace video">
              <Pencil size={14} />
            </button>
            <button className="ghost-btn" onClick={reset} title="Clear">
              <X size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="yt-frame yt-empty">
      <div className="yt-empty-card">
        <PlayCircle size={32} className="yt-empty-icon" />
        <h4>Pin a YouTube performance</h4>
        <p>Paste any YouTube URL of an MJ live performance and we'll embed it as your live reference. Searching <em>{query}</em> on YouTube is a good place to start.</p>
        <div className="yt-empty-actions">
          <a className="btn-outline-sm" href={buildSearchUrl(query)} target="_blank" rel="noreferrer">
            <ExternalLink size={14} /> Open YouTube search
          </a>
        </div>
        <div className="yt-input-row">
          <input
            value={draft}
            onChange={(e) => { setDraft(e.target.value); setError(null); }}
            placeholder="Paste youtube.com/watch?v=… or video ID"
            onKeyDown={(e) => { if (e.key === 'Enter') apply(); }}
          />
          <button className="btn-primary-sm" onClick={apply}>Pin</button>
        </div>
        {error && <div className="yt-input-error">{error}</div>}
        {editing && videoId && (
          <button className="ghost-btn" onClick={() => setEditing(false)} style={{ marginTop: 8 }}>Cancel</button>
        )}
      </div>
    </div>
  );
}
