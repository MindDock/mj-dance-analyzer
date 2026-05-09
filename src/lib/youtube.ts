const STORE_KEY = 'mj-dance:yt';

export function extractYouTubeId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.hostname === 'youtu.be') return u.pathname.slice(1) || null;
    if (u.hostname.endsWith('youtube.com')) {
      if (u.pathname === '/watch') return u.searchParams.get('v');
      const m = u.pathname.match(/\/(embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
      if (m) return m[2];
    }
  } catch {
    // not a URL — fall through
  }
  return null;
}

export function buildSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function buildEmbedUrl(videoId: string, options: { autoplay?: boolean; mute?: boolean } = {}): string {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });
  if (options.autoplay) params.set('autoplay', '1');
  if (options.mute) params.set('mute', '1');
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

type Store = Record<string, string>;

function loadStore(): Store {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getSavedVideoId(moveId: string): string | null {
  return loadStore()[moveId] ?? null;
}

export function saveVideoId(moveId: string, videoId: string): void {
  const store = loadStore();
  store[moveId] = videoId;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota
  }
}

export function clearVideoId(moveId: string): void {
  const store = loadStore();
  delete store[moveId];
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
}
