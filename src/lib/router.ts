import { useSyncExternalStore } from 'react';

export type View =
  | 'home'
  | 'discover'
  | 'trending'
  | 'subscriptions'
  | 'search'
  | 'watch'
  | 'library'
  | 'playlists'
  | 'playlist'
  | 'you'
  | 'studio'
  | 'about';
export type LibraryTab = 'watch-later' | 'queue' | 'history' | 'liked';

export interface Route {
  view: View;
  hash: string;
  tick: number;
  params: URLSearchParams;
  videoId: string | null;
  startAt: number | undefined;
  query: string;
  tab: LibraryTab;
  playlistId: string | null;
}

interface Snapshot {
  hash: string;
  tick: number;
}

const LIBRARY_TABS: LibraryTab[] = ['watch-later', 'queue', 'history', 'liked'];

let snapshot: Snapshot = {
  hash: typeof window === 'undefined' ? '#/' : window.location.hash || '#/',
  tick: 0,
};

const listeners = new Set<() => void>();

function sync() {
  snapshot = {
    hash: window.location.hash || '#/',
    tick: snapshot.tick + 1,
  };
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', sync);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return snapshot;
}

export function navigate(path: string, options?: { replace?: boolean }) {
  if (typeof window === 'undefined') return;
  const normalized = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;

  if (window.location.hash === normalized || (normalized === '#/' && window.location.hash === '')) {
    sync();
    return;
  }

  if (options?.replace) {
    window.history.replaceState(null, '', normalized);
    sync();
  } else {
    window.location.hash = normalized;
  }
}

function parseTime(value: string | null): number | undefined {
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

function parseRoute(current: Snapshot): Route {
  const raw = current.hash.replace(/^#/, '').replace(/^\/+/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  const params = new URLSearchParams(queryPart);
  const firstSegment = pathPart.split('/')[0] || 'home';

  const base: Route = {
    view: 'home',
    hash: current.hash,
    tick: current.tick,
    params,
    videoId: null,
    startAt: undefined,
    query: '',
    tab: 'watch-later',
    playlistId: null,
  };

  if (firstSegment === 'watch' && params.get('v')) {
    const start = parseTime(params.get('t'));
    const list = params.get('list');
    return {
      ...base,
      view: 'watch',
      videoId: params.get('v'),
      startAt: start !== undefined && start > 0 ? Math.floor(start) : undefined,
      playlistId: list && /^[A-Za-z0-9_-]{2,120}$/.test(list) ? list : null,
    };
  }

  if (firstSegment === 'discover') return { ...base, view: 'discover' };
  if (firstSegment === 'trending') return { ...base, view: 'trending' };
  if (firstSegment === 'subscriptions') return { ...base, view: 'subscriptions' };
  if (firstSegment === 'search') return { ...base, view: 'search', query: params.get('q') ?? '' };
  if (firstSegment === 'playlists') return { ...base, view: 'playlists' };
  if (firstSegment === 'you') return { ...base, view: 'you' };
  if (firstSegment === 'about') return { ...base, view: 'about' };
  if (firstSegment === 'studio' || firstSegment === 'customize') return { ...base, view: 'studio' };

  if (firstSegment === 'playlist') {
    const id = params.get('id');
    return id
      ? { ...base, view: 'playlist', playlistId: id }
      : { ...base, view: 'playlists' };
  }

  if (firstSegment === 'library') {
    const tabParam = params.get('tab');
    const tab = LIBRARY_TABS.includes(tabParam as LibraryTab) ? (tabParam as LibraryTab) : 'watch-later';
    return { ...base, view: 'library', tab };
  }

  return base;
}

export function useRoute(): Route {
  const current = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return parseRoute(current);
}

export function libraryHref(tab: LibraryTab): string {
  return `/library?tab=${tab}`;
}

export function playlistHref(id: string): string {
  return `/playlist?id=${encodeURIComponent(id)}`;
}
