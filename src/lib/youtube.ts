export interface ParsedVideoLink {
  id: string;
  start?: number;
}

/* Keep declarations loose: the IFrame API is loaded at runtime from YouTube. */
declare global {
  interface Window {
    YT?: {
      Player: new (element: HTMLElement | string, options: Record<string, unknown>) => any;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

function parseStartValue(value: string | null): number | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return Number(trimmed);

  if (trimmed.includes(':')) {
    const parts = trimmed.split(':').map(Number);
    if (parts.some((part) => !Number.isFinite(part))) return undefined;
    return parts.reduce((seconds, part) => seconds * 60 + part, 0);
  }

  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i.exec(trimmed);
  if (!match || (!match[1] && !match[2] && !match[3])) return undefined;
  return Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0);
}

export function parseYouTubeInput(raw: string): ParsedVideoLink | null {
  const value = raw.trim();
  if (!value) return null;

  /* A bare ID must look like an ID, not an eleven-letter English word. */
  if (VIDEO_ID_PATTERN.test(value) && /[A-Z0-9_-]/.test(value)) {
    return { id: value };
  }

  let candidate = value;
  const hasProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(candidate);
  const looksLikeYouTubeHost =
    /^(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(candidate) ||
    /^(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com)$/i.test(candidate);

  if (!hasProtocol) {
    if (!looksLikeYouTubeHost) return null;
    candidate = `https://${candidate}`;
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
  if (!['youtube.com', 'youtu.be', 'youtube-nocookie.com'].includes(host)) return null;

  let id: string | null = null;

  if (host === 'youtu.be') {
    id = url.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (url.pathname.replace(/\/+$/, '') === '/watch') {
    id = url.searchParams.get('v');
  } else {
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] && ['shorts', 'embed', 'live', 'v'].includes(parts[0]) && parts[1]) {
      id = parts[1];
    }
  }

  if (!id || !VIDEO_ID_PATTERN.test(id)) return null;

  const startRaw =
    url.searchParams.get('t') ??
    url.searchParams.get('start') ??
    url.searchParams.get('time_continue');
  const start = parseStartValue(startRaw);

  return start !== undefined ? { id, start } : { id };
}

export function watchHref(videoId: string, startSeconds?: number, listId?: string): string {
  let href = `#/watch?v=${videoId}`;
  if (listId) href += `&list=${encodeURIComponent(listId)}`;
  if (startSeconds !== undefined && startSeconds > 0) {
    href += `&t=${Math.floor(startSeconds)}`;
  }
  return href;
}

export function thumbUrl(videoId: string, high = false): string {
  return `https://i.ytimg.com/vi/${videoId}/${high ? 'maxresdefault' : 'hqdefault'}.jpg`;
}

export function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  const diff = Math.max(0, now - timestamp);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function youtubeWatchUrl(videoId: string, startSeconds?: number): string {
  const base = `https://www.youtube.com/watch?v=${videoId}`;
  if (startSeconds !== undefined && startSeconds > 0) {
    return `${base}&t=${Math.floor(startSeconds)}s`;
  }
  return base;
}

export function youtubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

let youtubeApiPromise: Promise<NonNullable<Window['YT']>> | null = null;

export function loadYouTubeAPI(): Promise<NonNullable<Window['YT']>> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('The YouTube player needs a browser window.'));
  }

  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }

  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    let settled = false;

    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      youtubeApiPromise = null;
      reject(new Error(message));
    };

    const timer = window.setTimeout(() => {
      fail('The YouTube player took too long to load.');
    }, 15_000);

    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === 'function') previousCallback();
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (window.YT && typeof window.YT.Player === 'function') {
        resolve(window.YT);
      } else {
        youtubeApiPromise = null;
        reject(new Error('The YouTube player is not available.'));
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]',
    );

    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.addEventListener('error', () => fail('The YouTube player could not be loaded.'));
      document.head.appendChild(script);
    }
  });

  return youtubeApiPromise;
}
