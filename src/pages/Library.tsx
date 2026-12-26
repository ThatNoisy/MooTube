import { useEffect, useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock3,
  Compass,
  Heart,
  History as HistoryIcon,
  ListVideo,
  Play,
  Trash2,
  X,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { Thumb } from '../components/Thumb';
import { VideoCard } from '../components/VideoCard';
import { resolveVideo, useLibrary } from '../lib/library';
import { requestAutoplay } from '../lib/playback';
import { navigate, type LibraryTab } from '../lib/router';
import { notify } from '../lib/toast';
import { formatRelativeTime, formatTime, watchHref } from '../lib/youtube';

interface Heading {
  eyebrow: string;
  title: ReactNode;
  sub: string;
}

const HEADINGS: Record<LibraryTab, Heading> = {
  'watch-later': {
    eyebrow: 'Watch Later',
    title: (
      <>
        Saved for a rainy <em>scroll</em>.
      </>
    ),
    sub: 'Your shortlist. No notifications, no nudges, just the videos you meant to watch.',
  },
  queue: {
    eyebrow: 'Queue',
    title: (
      <>
        Up next, in your <em>order</em>.
      </>
    ),
    sub: 'Videos play from the top when the current one ends. Move them around, or press play on any row.',
  },
  history: {
    eyebrow: 'History',
    title: (
      <>
        Where you left <em>off</em>.
      </>
    ),
    sub: 'Only this browser knows what you watched. Resume where you stopped, or tidy the list.',
  },
  liked: {
    eyebrow: 'Liked',
    title: (
      <>
        The ones that hit <em>different</em>.
      </>
    ),
    sub: 'Everything you gave a little heart to, in one place.',
  },
};

export function LibraryPage({ tab }: { tab: LibraryTab }) {
  const {
    library,
    removeFromQueue,
    moveQueueItem,
    clearQueue,
    clearHistory,
    removeHistory,
  } = useLibrary();
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = window.setTimeout(() => setConfirming(false), 3500);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  const heading = HEADINGS[tab];
  const watchLaterVideos = library.watchLater.map((id) => resolveVideo(id, library));
  const likedVideos = library.liked.map((id) => resolveVideo(id, library));

  const tabs: Array<{ id: LibraryTab; label: string; icon: ReactNode; count: number }> = [
    { id: 'watch-later', label: 'Watch Later', icon: <Clock3 size={16} />, count: library.watchLater.length },
    { id: 'queue', label: 'Queue', icon: <ListVideo size={16} />, count: library.queue.length },
    { id: 'liked', label: 'Liked', icon: <Heart size={16} />, count: library.liked.length },
    { id: 'history', label: 'History', icon: <HistoryIcon size={16} />, count: library.history.length },
  ];

  const handleClear = (target: 'queue' | 'history') => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    if (target === 'queue') {
      clearQueue();
      notify('Queue cleared');
    } else {
      clearHistory();
      notify('History cleared');
    }
    setConfirming(false);
  };

  const playQueueItem = (id: string) => {
    removeFromQueue(id);
    requestAutoplay();
    navigate(`/watch?v=${id}`);
  };

  return (
    <div className="page library-page">
      <header className="page-head">
        <p className="page-eyebrow">{heading.eyebrow}</p>
        <h1 className="page-title">{heading.title}</h1>
        <p className="page-sub">{heading.sub}</p>
      </header>

      <nav className="library-tabs" aria-label="Library sections">
        {tabs.map((item) => (
          <a
            key={item.id}
            href={`#/library?tab=${item.id}`}
            className={`library-tab${item.id === tab ? ' is-active' : ''}`}
            aria-current={item.id === tab ? 'page' : undefined}
          >
            {item.icon}
            <span>{item.label}</span>
            <span className="library-tab-count">{item.count}</span>
          </a>
        ))}
      </nav>

      {tab === 'watch-later' ? (
        watchLaterVideos.length === 0 ? (
          <EmptyState
            title="Nothing saved yet"
            text="Tap the clock icon on any card and it will wait for you here. No notifications, no guilt."
            action={
              <a className="btn btn-lime" href="#/discover">
                <Compass size={16} />
                Find something good
              </a>
            }
          />
        ) : (
          <>
            <div className="library-toolbar">
              <span>
                {watchLaterVideos.length} {watchLaterVideos.length === 1 ? 'video' : 'videos'} saved
              </span>
              <span className="library-toolbar-hint">Only on this device</span>
            </div>
            <div className="video-grid">
              {watchLaterVideos.map((video) => (
                <VideoCard key={video.id} video={video} showCollection />
              ))}
            </div>
          </>
        )
      ) : null}

      {tab === 'liked' ? (
        likedVideos.length === 0 ? (
          <EmptyState
            title="No likes yet"
            text="Tap the heart on any watch page and the video will land here. A tiny museum of your good taste."
            action={
              <a className="btn btn-lime" href="#/discover">
                <Compass size={16} />
                Explore Discover
              </a>
            }
          />
        ) : (
          <>
            <div className="library-toolbar">
              <span>
                {likedVideos.length} {likedVideos.length === 1 ? 'video' : 'videos'} liked
              </span>
              <span className="library-toolbar-hint">Only on this device</span>
            </div>
            <div className="video-grid">
              {likedVideos.map((video) => (
                <VideoCard key={video.id} video={video} showCollection showLike />
              ))}
            </div>
          </>
        )
      ) : null}

      {tab === 'queue' ? (
        library.queue.length === 0 ? (
          <EmptyState
            title="Your queue is empty"
            text="Add videos from any row with the list icon. They will line up here and play in order when the current video ends."
            action={
              <a className="btn btn-lime" href="#/discover">
                <Compass size={16} />
                Find something to watch
              </a>
            }
          />
        ) : (
          <>
            <div className="library-toolbar">
              <span>
                {library.queue.length} lined up · plays top to bottom
              </span>
              <button
                type="button"
                className={`btn btn-ghost btn-sm danger${confirming ? ' is-danger' : ''}`}
                onClick={() => handleClear('queue')}
              >
                <Trash2 size={15} />
                {confirming ? 'Tap again to clear' : 'Clear queue'}
              </button>
            </div>

            <ol className="queue-list">
              {library.queue.map((id, index) => {
                const video = resolveVideo(id, library);
                const href = watchHref(id);
                return (
                  <li key={id} className="queue-row">
                    <span className="queue-index" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <a
                      className="row-thumb queue-thumb"
                      href={href}
                      aria-label={`Play ${video.title} now`}
                      onClick={(event) => {
                        event.preventDefault();
                        playQueueItem(id);
                      }}
                    >
                      <Thumb videoId={id} high={false} />
                    </a>
                    <div className="queue-text">
                      <a
                        className="row-title"
                        href={href}
                        onClick={(event) => {
                          event.preventDefault();
                          playQueueItem(id);
                        }}
                      >
                        {video.title}
                      </a>
                      <p className="row-channel">
                        {video.channel}
                        {video.live ? ' · Live' : ''}
                      </p>
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="card-icon-btn"
                        disabled={index === 0}
                        aria-label={`Move ${video.title} up`}
                        title="Move up"
                        onClick={() => moveQueueItem(id, -1)}
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button
                        type="button"
                        className="card-icon-btn"
                        disabled={index === library.queue.length - 1}
                        aria-label={`Move ${video.title} down`}
                        title="Move down"
                        onClick={() => moveQueueItem(id, 1)}
                      >
                        <ArrowDown size={16} />
                      </button>
                      <button
                        type="button"
                        className="card-icon-btn danger"
                        aria-label={`Remove ${video.title} from queue`}
                        title="Remove from queue"
                        onClick={() => {
                          removeFromQueue(id);
                          notify('Removed from queue');
                        }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-lime btn-sm queue-play-btn"
                      onClick={() => playQueueItem(id)}
                    >
                      <Play size={14} fill="currentColor" strokeWidth={0} />
                      Play now
                    </button>
                  </li>
                );
              })}
            </ol>
          </>
        )
      ) : null}

      {tab === 'history' ? (
        library.history.length === 0 ? (
          <EmptyState
            title="No watch history yet"
            text="Videos you play will show up here with your progress. It stays in this browser and never leaves your device."
            action={
              <a className="btn btn-lime" href="#/discover">
                <Compass size={16} />
                Find your first watch
              </a>
            }
          />
        ) : (
          <>
            <div className="library-toolbar">
              <span>
                {library.history.length} {library.history.length === 1 ? 'video' : 'videos'} in your history
              </span>
              <button
                type="button"
                className={`btn btn-ghost btn-sm danger${confirming ? ' is-danger' : ''}`}
                onClick={() => handleClear('history')}
              >
                <Trash2 size={15} />
                {confirming ? 'Tap again to clear' : 'Clear history'}
              </button>
            </div>

            <div className="history-list">
              {library.history.map((entry) => {
                const percent =
                  entry.duration > 0
                    ? Math.min(100, Math.round((entry.progress / entry.duration) * 100))
                    : 0;
                const canResume =
                  entry.progress > 8 && entry.duration > 0 && entry.progress < entry.duration - 5;
                const finished = entry.duration > 0 && entry.progress >= entry.duration - 5;
                const resumeAt = canResume ? Math.floor(entry.progress) : undefined;
                const href = watchHref(entry.id, resumeAt);

                return (
                  <article key={entry.id} className="history-row">
                    <a
                      className="row-thumb history-thumb"
                      href={href}
                      aria-label={`${canResume ? 'Resume' : 'Play'} ${entry.title}`}
                      onClick={() => requestAutoplay()}
                    >
                      <Thumb videoId={entry.id} high={false} />
                      {entry.duration > 0 ? (
                        <span className="history-progress" aria-hidden="true">
                          <span style={{ width: `${percent}%` }} />
                        </span>
                      ) : null}
                    </a>

                    <div className="history-text">
                      <a className="row-title" href={href} onClick={() => requestAutoplay()}>
                        {entry.title}
                      </a>
                      <p className="row-channel">
                        {entry.channel} <span>·</span> {formatRelativeTime(entry.updatedAt)}
                      </p>
                      <p className="history-meta">
                        {canResume
                          ? `Resume at ${formatTime(entry.progress)} · ${percent}% watched`
                          : finished
                            ? 'Watched'
                            : 'Start from the beginning'}
                      </p>
                    </div>

                    <div className="history-actions">
                      <a className="btn btn-ghost btn-sm" href={href} onClick={() => requestAutoplay()}>
                        <Play size={14} fill="currentColor" strokeWidth={0} />
                        {canResume ? 'Resume' : 'Play'}
                      </a>
                      <button
                        type="button"
                        className="card-icon-btn danger"
                        aria-label={`Remove ${entry.title} from history`}
                        title="Remove from history"
                        onClick={() => {
                          removeHistory(entry.id);
                          notify('Removed from history');
                        }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )
      ) : null}
    </div>
  );
}
