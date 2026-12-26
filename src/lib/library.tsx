import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getCatalogVideo } from '../data/catalog';

export interface VideoMeta {
  id: string;
  title: string;
  channel: string;
  category?: string;
  collectionId?: string;
  live?: boolean;
  duration?: number;
  tags?: string[];
}

export interface PlaylistItem {
  id: string;
  title: string;
  channel: string;
  duration?: number;
  live?: boolean;
}

export interface ImportedPlaylist {
  id: string;
  title: string;
  description: string;
  channel: string;
  source: 'youtube';
  importedAt: number;
  updatedAt: number;
  lastPlayedId?: string;
  lastPlayedAt?: number;
  items: PlaylistItem[];
}

type StoredMeta = Omit<VideoMeta, 'id'>;

export interface HistoryEntry {
  id: string;
  title: string;
  channel: string;
  progress: number;
  duration: number;
  updatedAt: number;
}

export interface LibraryState {
  watchLater: string[];
  liked: string[];
  queue: string[];
  history: HistoryEntry[];
  meta: Record<string, StoredMeta>;
  playlists: ImportedPlaylist[];
  autoplay: boolean;
}

const STORAGE_KEY = 'mootube.library.v1';

const EMPTY_LIBRARY: LibraryState = {
  watchLater: [],
  liked: [],
  queue: [],
  history: [],
  meta: {},
  playlists: [],
  autoplay: true,
};

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<HistoryEntry>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.title === 'string' &&
    typeof entry.channel === 'string' &&
    typeof entry.progress === 'number' &&
    typeof entry.duration === 'number' &&
    typeof entry.updatedAt === 'number'
  );
}

function isPlaylistItem(value: unknown): value is PlaylistItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<PlaylistItem>;
  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.channel === 'string' &&
    (item.duration === undefined || typeof item.duration === 'number') &&
    (item.live === undefined || typeof item.live === 'boolean')
  );
}

function readPlaylists(value: unknown): ImportedPlaylist[] {
  if (!Array.isArray(value)) return [];
  const playlists: ImportedPlaylist[] = [];
  value.forEach((raw) => {
    if (!raw || typeof raw !== 'object') return;
    const item = raw as Partial<ImportedPlaylist>;
    if (typeof item.id !== 'string' || typeof item.title !== 'string') return;
    playlists.push({
      id: item.id,
      title: item.title,
      description: typeof item.description === 'string' ? item.description : '',
      channel: typeof item.channel === 'string' ? item.channel : 'YouTube',
      source: 'youtube',
      importedAt: typeof item.importedAt === 'number' ? item.importedAt : Date.now(),
      updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
      lastPlayedId: typeof item.lastPlayedId === 'string' ? item.lastPlayedId : undefined,
      lastPlayedAt: typeof item.lastPlayedAt === 'number' ? item.lastPlayedAt : undefined,
      items: Array.isArray(item.items) ? item.items.filter(isPlaylistItem).slice(0, 1000) : [],
    });
  });
  return playlists.slice(0, 60);
}

function readStoredLibrary(): LibraryState {
  if (typeof window === 'undefined') return EMPTY_LIBRARY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_LIBRARY;
    const parsed = JSON.parse(raw) as Partial<LibraryState>;
    const meta: Record<string, StoredMeta> = {};
    if (parsed.meta && typeof parsed.meta === 'object') {
      Object.entries(parsed.meta).forEach(([id, value]) => {
        if (!value || typeof value !== 'object') return;
        const item = value as Partial<StoredMeta>;
        if (typeof item.title === 'string' && typeof item.channel === 'string') {
          meta[id] = {
            title: item.title,
            channel: item.channel,
            category: typeof item.category === 'string' ? item.category : undefined,
            collectionId: typeof item.collectionId === 'string' ? item.collectionId : undefined,
            live: typeof item.live === 'boolean' ? item.live : undefined,
            duration: typeof item.duration === 'number' ? item.duration : undefined,
          };
        }
      });
    }
    return {
      watchLater: Array.isArray(parsed.watchLater) ? parsed.watchLater.filter(isString) : [],
      liked: Array.isArray(parsed.liked) ? parsed.liked.filter(isString) : [],
      queue: Array.isArray(parsed.queue) ? parsed.queue.filter(isString) : [],
      history: Array.isArray(parsed.history) ? parsed.history.filter(isHistoryEntry).slice(0, 80) : [],
      meta,
      playlists: readPlaylists(parsed.playlists),
      autoplay: typeof parsed.autoplay === 'boolean' ? parsed.autoplay : true,
    };
  } catch {
    return EMPTY_LIBRARY;
  }
}

function withMeta(state: LibraryState, video: VideoMeta): LibraryState {
  const existing = state.meta[video.id];
  const next: StoredMeta = {
    title: video.title,
    channel: video.channel,
    category: video.category,
    collectionId: video.collectionId,
    live: video.live,
    duration: video.duration,
  };

  const unchanged =
    existing &&
    existing.title === next.title &&
    existing.channel === next.channel &&
    existing.category === next.category &&
    existing.collectionId === next.collectionId &&
    existing.live === next.live &&
    existing.duration === next.duration;

  if (unchanged) return state;
  return { ...state, meta: { ...state.meta, [video.id]: next } };
}

/** Pick the curated record when it exists, then the saved record, then a safe placeholder. */
export function resolveVideo(id: string, library: LibraryState): VideoMeta {
  const curated = getCatalogVideo(id);
  if (curated) return curated;
  const stored = library.meta[id];
  if (stored) return { id, ...stored };
  for (const playlist of library.playlists) {
    const item = playlist.items.find((entry) => entry.id === id);
    if (item) {
      return { id, title: item.title, channel: item.channel, live: item.live, duration: item.duration };
    }
  }
  return { id, title: 'YouTube video', channel: 'YouTube' };
}

interface LibraryContextValue {
  library: LibraryState;
  toggleWatchLater: (video: VideoMeta) => boolean;
  removeWatchLater: (id: string) => void;
  toggleLiked: (video: VideoMeta) => boolean;
  addToQueue: (video: VideoMeta) => 'added' | 'exists';
  removeFromQueue: (id: string) => void;
  moveQueueItem: (id: string, direction: -1 | 1) => void;
  clearQueue: () => void;
  removeHistory: (id: string) => void;
  clearHistory: () => void;
  rememberMeta: (video: VideoMeta) => void;
  touchHistory: (video: VideoMeta, keepProgress?: boolean) => void;
  updateProgress: (id: string, progress: number, duration: number) => void;
  setAutoplay: (value: boolean) => void;
  upsertPlaylist: (playlist: ImportedPlaylist) => void;
  removePlaylist: (id: string) => void;
  markPlaylistPlayed: (playlistId: string, videoId: string) => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [library, setLibrary] = useState<LibraryState>(() => readStoredLibrary());
  const stateRef = useRef(library);
  stateRef.current = library;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    } catch {
      /* Storage can be full or blocked. The app still works for this session. */
    }
  }, [library]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setLibrary(readStoredLibrary());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleWatchLater = useCallback((video: VideoMeta) => {
    const exists = stateRef.current.watchLater.includes(video.id);
    setLibrary((previous) => {
      const base = withMeta(previous, video);
      const currentlySaved = base.watchLater.includes(video.id);
      return {
        ...base,
        watchLater: currentlySaved
          ? base.watchLater.filter((id) => id !== video.id)
          : [video.id, ...base.watchLater],
      };
    });
    return !exists;
  }, []);

  const removeWatchLater = useCallback((id: string) => {
    setLibrary((previous) => ({
      ...previous,
      watchLater: previous.watchLater.filter((item) => item !== id),
    }));
  }, []);

  const toggleLiked = useCallback((video: VideoMeta) => {
    const exists = stateRef.current.liked.includes(video.id);
    setLibrary((previous) => {
      const base = withMeta(previous, video);
      const currentlyLiked = base.liked.includes(video.id);
      return {
        ...base,
        liked: currentlyLiked ? base.liked.filter((id) => id !== video.id) : [video.id, ...base.liked],
      };
    });
    return !exists;
  }, []);

  const addToQueue = useCallback((video: VideoMeta) => {
    if (stateRef.current.queue.includes(video.id)) return 'exists' as const;
    setLibrary((previous) => {
      if (previous.queue.includes(video.id)) return previous;
      const base = withMeta(previous, video);
      return { ...base, queue: [...base.queue, video.id].slice(0, 100) };
    });
    return 'added' as const;
  }, []);

  const removeFromQueue = useCallback((id: string) => {
    setLibrary((previous) => ({
      ...previous,
      queue: previous.queue.filter((item) => item !== id),
    }));
  }, []);

  const moveQueueItem = useCallback((id: string, direction: -1 | 1) => {
    setLibrary((previous) => {
      const index = previous.queue.indexOf(id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= previous.queue.length) return previous;
      const queue = previous.queue.slice();
      [queue[index], queue[target]] = [queue[target], queue[index]];
      return { ...previous, queue };
    });
  }, []);

  const clearQueue = useCallback(() => {
    setLibrary((previous) => ({ ...previous, queue: [] }));
  }, []);

  const removeHistory = useCallback((id: string) => {
    setLibrary((previous) => ({
      ...previous,
      history: previous.history.filter((entry) => entry.id !== id),
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setLibrary((previous) => ({ ...previous, history: [] }));
  }, []);

  const rememberMeta = useCallback((video: VideoMeta) => {
    setLibrary((previous) => {
      const base = withMeta(previous, video);
      return base === previous ? previous : base;
    });
  }, []);

  const touchHistory = useCallback((video: VideoMeta, keepProgress = false) => {
    setLibrary((previous) => {
      const base = withMeta(previous, video);
      const existing = base.history.find((entry) => entry.id === video.id);
      const entry: HistoryEntry = existing
        ? {
            ...existing,
            title: video.title,
            channel: video.channel,
            progress: keepProgress ? existing.progress : 0,
            updatedAt: Date.now(),
          }
        : {
            id: video.id,
            title: video.title,
            channel: video.channel,
            progress: 0,
            duration: 0,
            updatedAt: Date.now(),
          };
      return {
        ...base,
        history: [entry, ...base.history.filter((item) => item.id !== video.id)].slice(0, 80),
      };
    });
  }, []);

  const updateProgress = useCallback((id: string, progress: number, duration: number) => {
    if (!Number.isFinite(progress) || !Number.isFinite(duration) || duration <= 0) return;
    setLibrary((previous) => {
      const index = previous.history.findIndex((entry) => entry.id === id);
      if (index === -1) return previous;
      const existing = previous.history[index];
      const nextProgress = Math.min(Math.max(0, progress), duration);
      if (Math.abs(existing.progress - nextProgress) < 0.05 && existing.duration === duration) {
        return previous;
      }
      const history = previous.history.slice();
      history[index] = { ...existing, progress: nextProgress, duration };
      return { ...previous, history };
    });
  }, []);

  const setAutoplay = useCallback((value: boolean) => {
    setLibrary((previous) => ({ ...previous, autoplay: value }));
  }, []);

  const upsertPlaylist = useCallback((playlist: ImportedPlaylist) => {
    setLibrary((previous) => {
      const existing = previous.playlists.find((item) => item.id === playlist.id);
      const keepLast =
        playlist.lastPlayedId ||
        (existing?.lastPlayedId && playlist.items.some((item) => item.id === existing.lastPlayedId)
          ? existing.lastPlayedId
          : undefined);
      const merged: ImportedPlaylist = {
        ...playlist,
        importedAt: existing?.importedAt ?? playlist.importedAt,
        lastPlayedId: keepLast,
        lastPlayedAt: existing?.lastPlayedAt,
      };
      const rest = previous.playlists.filter((item) => item.id !== playlist.id);
      return { ...previous, playlists: [merged, ...rest].slice(0, 60) };
    });
  }, []);

  const removePlaylist = useCallback((id: string) => {
    setLibrary((previous) => ({
      ...previous,
      playlists: previous.playlists.filter((playlist) => playlist.id !== id),
    }));
  }, []);

  const markPlaylistPlayed = useCallback((playlistId: string, videoId: string) => {
    setLibrary((previous) => {
      const index = previous.playlists.findIndex((playlist) => playlist.id === playlistId);
      if (index === -1) return previous;
      const playlist = previous.playlists[index];
      if (!playlist.items.some((item) => item.id === videoId)) return previous;
      if (playlist.lastPlayedId === videoId) return previous;
      const playlists = previous.playlists.slice();
      playlists[index] = { ...playlist, lastPlayedId: videoId, lastPlayedAt: Date.now() };
      return { ...previous, playlists };
    });
  }, []);

  const value = useMemo<LibraryContextValue>(
    () => ({
      library,
      toggleWatchLater,
      removeWatchLater,
      toggleLiked,
      addToQueue,
      removeFromQueue,
      moveQueueItem,
      clearQueue,
      removeHistory,
      clearHistory,
      rememberMeta,
      touchHistory,
      updateProgress,
      setAutoplay,
      upsertPlaylist,
      removePlaylist,
      markPlaylistPlayed,
    }),
    [
      library,
      toggleWatchLater,
      removeWatchLater,
      toggleLiked,
      addToQueue,
      removeFromQueue,
      moveQueueItem,
      clearQueue,
      removeHistory,
      clearHistory,
      rememberMeta,
      touchHistory,
      updateProgress,
      setAutoplay,
      upsertPlaylist,
      removePlaylist,
      markPlaylistPlayed,
    ],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryContextValue {
  const context = useContext(LibraryContext);
  if (!context) throw new Error('useLibrary must be used inside LibraryProvider.');
  return context;
}
