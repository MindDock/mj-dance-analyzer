// Loader for MediaPipe Pose via CDN. We avoid bundling the heavy WASM/TFLite
// assets into the Vite build — the CDN already serves them with proper
// content-type and caching.

declare global {
  interface Window {
    Pose?: any;
    POSE_CONNECTIONS?: any;
    Camera?: any;
  }
}

const SCRIPTS = [
  'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js',
  'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js',
  'https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js',
];

let loadingPromise: Promise<void> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[data-mp="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.dataset.mp = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

export function loadMediaPipe(): Promise<void> {
  if (loadingPromise) return loadingPromise;
  loadingPromise = (async () => {
    for (const src of SCRIPTS) {
      await loadScript(src);
    }
    if (typeof window.Pose !== 'function') {
      throw new Error('MediaPipe Pose did not initialize');
    }
  })();
  return loadingPromise;
}
