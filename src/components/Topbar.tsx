import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { ArrowRight, ArrowUpRight, Bell, CornerDownLeft, Play, Search, Sparkles, X } from 'lucide-react';
import { QUICK_VIDEOS, searchCatalog, type Video } from '../data/catalog';
import { requestAutoplay } from '../lib/playback';
import { navigate, useRoute } from '../lib/router';
import { formatTime, parseYouTubeInput, youtubeSearchUrl, type ParsedVideoLink } from '../lib/youtube';
import { AccountButton } from './AccountButton';
import { Brand } from './Logo';
import { Thumb } from './Thumb';

type Suggestion =
  | { kind: 'link'; parsed: ParsedVideoLink }
  | { kind: 'video'; video: Video; origin: 'quick' | 'local' }
  | { kind: 'external'; query: string };

export function Topbar({ onOpenShortcuts }: { onOpenShortcuts: () => void }) {
  const route = useRoute();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [bellOpen, setBellOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();
  const parsed = useMemo(() => parseYouTubeInput(query), [query]);
  const localResults = useMemo(
    () => (trimmed && !parsed ? searchCatalog(trimmed).slice(0, 5) : []),
    [trimmed, parsed],
  );

  const items = useMemo<Suggestion[]>(() => {
    if (!trimmed) {
      return QUICK_VIDEOS.map((video): Suggestion => ({ kind: 'video', video, origin: 'quick' }));
    }
    if (parsed) return [{ kind: 'link', parsed }];
    const next: Suggestion[] = localResults.map((video) => ({ kind: 'video', video, origin: 'local' }));
    next.push({ kind: 'external', query: trimmed });
    return next;
  }, [trimmed, parsed, localResults]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [items]);

  useEffect(() => {
    setOpen(false);
    setActiveIndex(-1);
    setQuery(route.view === 'search' ? route.query : '');
  }, [route.tick, route.view, route.query]);

  useEffect(() => {
    const focusSearch = () => {
      inputRef.current?.focus();
      inputRef.current?.select();
      setOpen(true);
    };
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        focusSearch();
      }
    };
    window.addEventListener('mootube:focus-search', focusSearch);
    window.addEventListener('keydown', onShortcut);
    return () => {
      window.removeEventListener('mootube:focus-search', focusSearch);
      window.removeEventListener('keydown', onShortcut);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!bellOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) setBellOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setBellOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [bellOpen]);

  const close = () => {
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  };

  const commit = (item: Suggestion) => {
    if (item.kind === 'link') {
      requestAutoplay();
      navigate(`/watch?v=${item.parsed.id}${item.parsed.start ? `&t=${item.parsed.start}` : ''}`);
      setQuery('');
    } else if (item.kind === 'video') {
      requestAutoplay();
      navigate(`/watch?v=${item.video.id}`);
      setQuery('');
    } else {
      window.open(youtubeSearchUrl(item.query), '_blank', 'noopener,noreferrer');
    }
    close();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (open && activeIndex >= 0 && items[activeIndex]) {
      commit(items[activeIndex]);
      return;
    }
    if (parsed) {
      commit({ kind: 'link', parsed });
      return;
    }
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
      close();
      return;
    }
    inputRef.current?.focus();
    setOpen(true);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((current) => (items.length === 0 ? -1 : (current + 1) % items.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) => (items.length === 0 ? -1 : (current - 1 + items.length) % items.length));
    } else if (event.key === 'Escape') {
      close();
    }
  };

  const groupLabel = !trimmed
    ? 'Quick play'
    : parsed
      ? ''
      : localResults.length > 0
        ? 'From MooTube'
        : 'No local match';

  return (
    <header className="topbar">
      <div className="topbar-mobile-brand">
        <Brand compact />
      </div>

      <div className="search-wrap" ref={wrapperRef}>
        <form className="search-box" role="search" onSubmit={handleSubmit}>
          <Search size={18} className="search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            className="search-input"
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search videos, channels, or topics..."
            aria-label="Search videos, channels, or topics, or paste a YouTube link"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
          />
          {query ? (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                setActiveIndex(-1);
                inputRef.current?.focus();
              }}
            >
              <X size={16} />
            </button>
          ) : (
            <kbd className="search-kbd">⌘ K</kbd>
          )}
        </form>

        {open ? (
          <div className="search-pop" role="listbox" aria-label="Search suggestions">
            {groupLabel ? <p className="search-pop-label">{groupLabel}</p> : null}

            {items.map((item, index) => {
              const isActive = index === activeIndex;

              if (item.kind === 'link') {
                return (
                  <button
                    key={`link-${item.parsed.id}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={`search-opt search-opt-link${isActive ? ' is-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => commit(item)}
                  >
                    <span className="search-opt-icon">
                      <Play size={18} fill="currentColor" strokeWidth={0} />
                    </span>
                    <span className="search-opt-text">
                      <strong>Play this link</strong>
                      <small>
                        {item.parsed.start ? `Starts at ${formatTime(item.parsed.start)} · ` : ''}
                        youtube.com/watch?v={item.parsed.id}
                      </small>
                    </span>
                    <CornerDownLeft size={17} className="search-opt-arrow" />
                  </button>
                );
              }

              if (item.kind === 'video') {
                return (
                  <button
                    key={`${item.origin}-${item.video.id}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={`search-opt${isActive ? ' is-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => commit(item)}
                  >
                    <span className="search-opt-thumb">
                      <Thumb videoId={item.video.id} high={false} />
                    </span>
                    <span className="search-opt-text">
                      <strong>{item.video.title}</strong>
                      <small>
                        {item.video.channel}
                        {item.video.live ? ' · Live now' : ''}
                      </small>
                    </span>
                    {item.origin === 'quick' ? (
                      <span className="search-opt-tag">Play</span>
                    ) : (
                      <ArrowRight size={16} className="search-opt-arrow" />
                    )}
                  </button>
                );
              }

              return (
                <button
                  key="external-search"
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`search-opt search-opt-external${isActive ? ' is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => commit(item)}
                >
                  <span className="search-opt-icon">
                    <Search size={18} />
                  </span>
                  <span className="search-opt-text">
                    <strong>Search all of YouTube for “{item.query}”</strong>
                    <small>Opens YouTube in a new tab</small>
                  </span>
                  <ArrowUpRight size={18} className="search-opt-arrow" />
                </button>
              );
            })}

            <div className="search-pop-foot" aria-hidden="true">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> browse
              </span>
              <span>
                <kbd>↵</kbd> {parsed ? 'play' : trimmed ? 'search' : 'play'}
              </span>
              <span>
                <kbd>esc</kbd> close
              </span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="topbar-actions">
        <a
          className="topbar-studio-btn"
          href="#/studio"
          aria-label="Personalize MooTube"
          title="Personalize MooTube"
        >
          <Sparkles size={17} />
          <span>Customize</span>
        </a>
        <div className="bell-wrap" ref={bellRef}>
          <button
            type="button"
            className="bell-btn"
            aria-label="Notifications"
            aria-haspopup="dialog"
            aria-expanded={bellOpen}
            onClick={() => setBellOpen((value) => !value)}
          >
            <Bell size={20} />
            <span className="bell-dot" aria-hidden="true" />
          </button>
          {bellOpen ? (
            <div className="bell-pop" role="dialog" aria-label="Notifications">
              <strong>Notifications</strong>
              <p>You&apos;re all caught up. New uploads and imported playlists will show up here.</p>
              <a href="#/library?tab=history" onClick={() => setBellOpen(false)}>
                Open watch history
              </a>
            </div>
          ) : null}
        </div>
        <span className="topbar-divider" aria-hidden="true" />
        <AccountButton onOpenShortcuts={onOpenShortcuts} />
      </div>
    </header>
  );
}
