import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Check,
  ExternalLink,
  ListMusic,
  ListPlus,
  ListVideo,
  Play,
  RefreshCw,
  Share2,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { ChannelAvatar } from '../components/ChannelAvatar';
import { Player } from '../components/Player';
import { Thumb } from '../components/Thumb';
import { YouTubeComments } from '../components/YouTubeComments';
import {
  CATEGORY_BY_ID,
  VIDEOS,
  getCatalogVideo,
  getCollection,
  getSuggestions,
  isCategoryId,
  type CategoryId,
} from '../data/catalog';
import { useCustomization } from '../lib/customization';
import { channelMeta, compactNumber, videoStats } from '../lib/display';
import { useGoogle } from '../lib/google';
import { GoogleApiError } from '../lib/googleApi';
import { resolveVideo, useLibrary, type VideoMeta } from '../lib/library';
import { consumeAutoplay, requestAutoplay } from '../lib/playback';
import { navigate, playlistHref } from '../lib/router';
import { notify } from '../lib/toast';
import { formatTime, thumbUrl, watchHref, youtubeWatchUrl } from '../lib/youtube';
import {
  fetchVideoDetails,
  findChannelLives,
  pickLiveCandidate,
  rateVideo,
  type YouTubeReadAuth,
  type YouTubeVideoDetails,
} from '../lib/youtubeData';

interface WatchPageProps {
  videoId: string;
  startAt?: number;
  playlistId?: string | null;
}

const SUBS_KEY = 'mootube.subscribedChannels.v1';

function formatPublishedAge(value: string): string {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }
  const months = Math.max(1, Math.floor(days / 30));
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  const years = Math.max(1, Math.floor(days / 365));
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}

function readSubscribedChannels(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(SUBS_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
  } catch {
    return [];
  }
}

function writeSubscribedChannels(channels: string[]) {
  try {
    window.localStorage.setItem(SUBS_KEY, JSON.stringify(channels));
  } catch {
    /* Subscriptions still work for this visit. */
  }
}

export function WatchPage({ videoId, startAt, playlistId }: WatchPageProps) {
  const {
    library,
    toggleWatchLater,
    toggleLiked,
    addToQueue,
    removeFromQueue,
    clearQueue,
    rememberMeta,
    touchHistory,
    updateProgress,
    setAutoplay,
    markPlaylistPlayed,
  } = useLibrary();
  const { settings, updatePlayer } = useCustomization();
  const { apiKey, token, hasWriteAccess, openSetup, expireSession } = useGoogle();
  const playerPrefs = settings.player;
  const [autoplay] = useState(() => consumeAutoplay());
  const [theater, setTheater] = useState(false);
  const [focus, setFocus] = useState(false);
  const [subscribedChannels, setSubscribedChannels] = useState<string[]>(readSubscribedChannels);
  const [liveInfo, setLiveInfo] = useState<{ id: string; title: string } | null>(null);
  const [liveRefreshing, setLiveRefreshing] = useState(false);
  const [remote, setRemote] = useState<YouTubeVideoDetails | null>(null);
  const [likeBusy, setLikeBusy] = useState(false);

  const progressRef = useRef({ time: 0, duration: 0 });
  const lastSavedRef = useRef(0);
  const startedRef = useRef(false);
  const liveBusyRef = useRef(false);
  const liveAutoTriedRef = useRef(false);

  const readAuth = useMemo<YouTubeReadAuth | null>(
    () => (apiKey ? { apiKey } : token ? { token } : null),
    [apiKey, token],
  );

  const video = resolveVideo(videoId, library);
  const catalogVideo = getCatalogVideo(videoId);
  const activeVideoId = liveInfo?.id ?? videoId;
  const liveNow = Boolean(video.live) || remote?.liveBroadcastContent === 'live';
  const canRefreshLive = Boolean(catalogVideo?.live && catalogVideo.channelId);
  const displayTitle = liveInfo?.title || (liveNow && remote?.title) || video.title;
  const collection = video.collectionId ? getCollection(video.collectionId) : undefined;
  const categoryId = isCategoryId(video.category ?? null) ? (video.category as CategoryId) : null;
  const category = categoryId ? CATEGORY_BY_ID[categoryId] : undefined;
  const isSaved = library.watchLater.includes(videoId);
  const isLiked = library.liked.includes(videoId);
  const isSubscribed = subscribedChannels.includes(video.channel);
  const mockStats = videoStats(video);
  const stats = {
    views: remote
      ? liveNow && remote.concurrentViewers !== undefined
        ? `${compactNumber(remote.concurrentViewers)} watching`
        : remote.viewCount !== undefined
          ? `${compactNumber(remote.viewCount)} views`
          : mockStats.views
      : mockStats.views,
    age: liveNow
      ? 'Live now'
      : remote?.publishedAt
        ? formatPublishedAge(remote.publishedAt)
        : mockStats.age,
    likes: remote?.likeCount,
  };
  const chMeta = channelMeta(video.channel);

  const queueItems = library.queue.map((id) => resolveVideo(id, library));
  const suggestions = getSuggestions(video, library.queue, 6).filter((item) => item.id !== videoId);
  const playlist = playlistId
    ? library.playlists.find((item) => item.id === playlistId)
    : undefined;
  const playlistIndex = playlist
    ? playlist.items.findIndex((item) => item.id === videoId)
    : -1;
  const inPlaylist = Boolean(playlist && playlistIndex >= 0);
  const nextPlaylistItem =
    playlist && playlistIndex >= 0 ? playlist.items[playlistIndex + 1] : undefined;

  useEffect(() => {
    document.body.classList.toggle('theater-mode', theater);
    return () => document.body.classList.remove('theater-mode');
  }, [theater]);

  useEffect(() => {
    document.body.classList.toggle('focus-mode', focus);
    return () => document.body.classList.remove('focus-mode');
  }, [focus]);

  useEffect(() => {
    setRemote(null);
    if (!readAuth) return;
    const controller = new AbortController();
    fetchVideoDetails(activeVideoId, readAuth, controller.signal)
      .then((details) => setRemote(details))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        if (error instanceof GoogleApiError && error.code === 'unauthorized') expireSession();
        /* Like counts are optional. Playback still works when data is unavailable. */
      });
    return () => controller.abort();
  }, [activeVideoId, readAuth, expireSession]);

  useEffect(() => {
    const interval = updateProgress;
    return () => {
      const { time, duration } = progressRef.current;
      if (startedRef.current && duration > 0) interval(videoId, time, duration);
    };
  }, [videoId, updateProgress]);

  const toggleTheater = () => setTheater((value) => !value);

  const toggleFocus = () => {
    if (focus) {
      setFocus(false);
    } else {
      setTheater(false);
      setFocus(true);
    }
  };

  const flushProgress = () => {
    const { time, duration } = progressRef.current;
    if (startedRef.current && duration > 0) updateProgress(videoId, time, duration);
  };

  const handleReadyMeta = (info: { title: string; author: string }) => {
    if (startedRef.current) return;
    startedRef.current = true;

    const curated = Boolean(collection);
    const nextMeta: VideoMeta = {
      id: videoId,
      title: curated ? video.title : info.title || video.title,
      channel: curated ? video.channel : info.author || video.channel,
      category: video.category,
      collectionId: video.collectionId,
      live: video.live,
    };

    rememberMeta(nextMeta);
    touchHistory(nextMeta, Boolean(startAt && startAt > 0));
    if (playlist && playlistIndex >= 0) markPlaylistPlayed(playlist.id, videoId);
  };

  const handleProgress = (time: number, duration: number) => {
    progressRef.current = { time, duration };
    const now = Date.now();
    if (startedRef.current && duration > 0 && now - lastSavedRef.current > 3000) {
      lastSavedRef.current = now;
      updateProgress(videoId, time, duration);
    }
  };

  const handleEnded = () => {
    const { duration } = progressRef.current;
    if (startedRef.current && duration > 0) updateProgress(videoId, duration, duration);

    const nextInQueue = library.queue[0];
    if (nextInQueue) {
      removeFromQueue(nextInQueue);
      requestAutoplay();
      navigate(`/watch?v=${nextInQueue}`);
      return;
    }

    if (!library.autoplay) return;
    if (playlist && nextPlaylistItem) {
      requestAutoplay();
      navigate(`/watch?v=${nextPlaylistItem.id}&list=${encodeURIComponent(playlist.id)}`);
      return;
    }
    const next = getSuggestions(video, library.queue, 1)[0];
    if (next && next.id !== videoId) {
      requestAutoplay();
      navigate(`/watch?v=${next.id}`);
    }
  };

  const handleNext = () => {
    const nextInQueue = library.queue[0];
    if (nextInQueue) {
      removeFromQueue(nextInQueue);
      requestAutoplay();
      navigate(`/watch?v=${nextInQueue}`);
      return;
    }
    if (playlist && nextPlaylistItem) {
      requestAutoplay();
      navigate(`/watch?v=${nextPlaylistItem.id}&list=${encodeURIComponent(playlist.id)}`);
      return;
    }
    const next = getSuggestions(video, library.queue, 1)[0];
    if (next && next.id !== videoId) {
      requestAutoplay();
      navigate(`/watch?v=${next.id}`);
      return;
    }
    notify('Nothing lined up next yet.');
  };

  const playQueueItem = (id: string) => {
    removeFromQueue(id);
    requestAutoplay();
    navigate(`/watch?v=${id}`);
  };

  const playPlaylistItem = (id: string) => {
    if (!playlist) return;
    requestAutoplay();
    navigate(`/watch?v=${id}&list=${encodeURIComponent(playlist.id)}`);
  };

  const handleSave = () => {
    const added = toggleWatchLater(video);
    notify(added ? 'Saved to Watch Later' : 'Removed from Watch Later');
  };

  const handleLike = async () => {
    if (likeBusy) return;
    if (!hasWriteAccess || !token) {
      const added = toggleLiked(video);
      notify(
        added
          ? 'Added to liked videos. Turn on YouTube likes and comments to like on YouTube.'
          : 'Removed from liked videos',
      );
      return;
    }

    const nextLiked = !isLiked;
    setLikeBusy(true);
    try {
      await rateVideo(activeVideoId, nextLiked ? 'like' : 'none', token);
      toggleLiked(video);
      notify(nextLiked ? 'Liked on YouTube' : 'Removed your like on YouTube');
    } catch (error) {
      if (error instanceof GoogleApiError && error.code === 'unauthorized') {
        expireSession();
        notify('Sign in again to like videos.');
      } else {
        notify(error instanceof Error ? error.message : 'Could not update your like.');
      }
    } finally {
      setLikeBusy(false);
    }
  };

  /** Finds the channel's current broadcast after a live stream ends or rotates. */
  const refreshLive = async (auto = false) => {
    if (liveBusyRef.current) return;
    const channelId = catalogVideo?.channelId;
    if (!catalogVideo?.live || !channelId) {
      if (!auto) {
        notify('MooTube needs the channel link to find the current live stream. Open it on YouTube instead.');
      }
      return;
    }
    if (!readAuth) {
      if (!auto) {
        notify('Add a YouTube API key in Google setup to refresh live streams.');
        openSetup();
      }
      return;
    }

    liveBusyRef.current = true;
    liveAutoTriedRef.current = true;
    setLiveRefreshing(true);
    try {
      const candidates = await findChannelLives(channelId, readAuth);
      const otherLiveIds = VIDEOS.filter(
        (item) => item.live && item.channelId === channelId && item.id !== videoId,
      ).map((item) => item.id);
      const picked = pickLiveCandidate(candidates, {
        matchTerms: catalogVideo.liveMatch,
        excludeIds: otherLiveIds,
        currentId: activeVideoId,
      });
      if (picked && picked.videoId !== activeVideoId) {
        setLiveInfo({ id: picked.videoId, title: picked.title });
        notify('Loaded the current live stream');
      } else if (picked) {
        if (!auto) notify('This is the current live stream.');
      } else if (!auto) {
        notify('No matching live stream is running right now.');
      }
    } catch (error) {
      if (error instanceof GoogleApiError && error.code === 'unauthorized') {
        expireSession();
        if (!auto) notify('Sign in again to refresh live streams.');
      } else if (!auto) {
        notify(error instanceof Error ? error.message : 'Could not check the current live stream.');
      }
    } finally {
      liveBusyRef.current = false;
      setLiveRefreshing(false);
    }
  };

  const handlePlayerError = (code: number) => {
    if (!liveNow || liveAutoTriedRef.current) return;
    if (code === 100 || code === 101 || code === 150 || code === 5) {
      void refreshLive(true);
    }
  };

  const handleSubscribe = () => {
    const next = isSubscribed
      ? subscribedChannels.filter((name) => name !== video.channel)
      : [...subscribedChannels, video.channel];
    setSubscribedChannels(next);
    writeSubscribedChannels(next);
    notify(isSubscribed ? `Unsubscribed from ${video.channel}` : `Subscribed to ${video.channel}`);
  };

  const handleCopy = () => {
    const url = window.location.href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => notify('Link copied to clipboard'))
        .catch(() => notify('Could not copy the link'));
    } else {
      notify('Clipboard is not available here.');
    }
  };

  const handleSuggestionQueue = (item: VideoMeta) => {
    const result = addToQueue(item);
    notify(result === 'added' ? 'Added to queue' : 'Already in your queue');
  };

  const handleAutoplayToggle = () => {
    const next = !library.autoplay;
    setAutoplay(next);
    updatePlayer({ autoplayNext: next });
    notify(next ? 'Autoplay is on' : 'Autoplay is off');
  };

  const descriptionText = collection
    ? collection.description
    : inPlaylist && playlist
      ? playlist.description || 'From your YouTube playlist.'
      : 'You pasted a link and MooTube made it feel at home. Queue it, save it, or send it to a friend.';

  return (
    <div className="page watch-page">
      <div className="watch-topline">
        <button type="button" className="ghost-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={16} />
          Home
        </button>
        <div className="watch-topline-right">
          {theater ? (
            <>
              <span className="mode-pill">Theater mode</span>
              <button type="button" className="ghost-btn" onClick={toggleTheater}>
                Exit theater
                <kbd>Esc</kbd>
              </button>
            </>
          ) : null}
        </div>
      </div>

      <button type="button" className="focus-exit" onClick={toggleFocus}>
        <X size={16} />
        Exit focus
        <kbd>Esc</kbd>
      </button>

      <div className={`watch-layout${playerPrefs.showRail ? '' : ' is-solo'}`}>
        <main className="watch-main">
          <div
            className={`player-shell${playerPrefs.ambientGlow ? '' : ' no-ambient'}`}
            style={{ '--ambient': `url("${thumbUrl(activeVideoId, false)}")` } as CSSProperties}
          >
            <div className="player-ambient" aria-hidden="true" />
            <Player
              videoId={activeVideoId}
              title={displayTitle}
              startAt={startAt}
              autoplay={autoplay}
              isLiveStream={liveNow}
              theater={theater}
              focus={focus}
              onToggleTheater={toggleTheater}
              onToggleFocus={toggleFocus}
              onReadyMeta={handleReadyMeta}
              onProgress={handleProgress}
              onPause={flushProgress}
              onEnded={handleEnded}
              onNext={handleNext}
              onError={handlePlayerError}
              onRefreshLive={canRefreshLive ? () => void refreshLive(false) : undefined}
              liveRefreshBusy={liveRefreshing}
            />
          </div>

          <section className="watch-info" aria-label="Video details">
            <div className="watch-tags">
              {category ? (
                <span className="watch-cat" style={{ color: category.accent }}>
                  {category.label}
                </span>
              ) : null}
              {collection ? (
                <span className="watch-collection">{collection.title}</span>
              ) : inPlaylist && playlist ? (
                <a className="watch-collection watch-playlist-tag" href={`#${playlistHref(playlist.id)}`}>
                  <ListMusic size={12} />
                  {playlist.title}
                </a>
              ) : (
                <span className="watch-collection">Shared link</span>
              )}
              {liveNow ? (
                <span className="watch-live">
                  <span className="live-dot" />
                  Live
                </span>
              ) : null}
              {canRefreshLive ? (
                <button
                  type="button"
                  className="watch-live-refresh"
                  onClick={() => void refreshLive(false)}
                  disabled={liveRefreshing}
                  title="Find this channel's current live stream"
                >
                  <RefreshCw size={12} className={liveRefreshing ? 'spin' : ''} />
                  {liveRefreshing ? 'Finding live…' : 'Refresh live'}
                </button>
              ) : null}
            </div>

            <h1 className="watch-title">{displayTitle}</h1>

            <div className="watch-channel-bar">
              <div className="watch-channel-block">
                <ChannelAvatar name={video.channel} size="md" />
                <div className="watch-channel-meta">
                  <span className="watch-channel">
                    {video.channel}
                    <BadgeCheck size={15} className="channel-check" aria-hidden="true" />
                  </span>
                  <span className="watch-subcount">{chMeta.subscribers}</span>
                </div>
                <button
                  type="button"
                  className={`subscribe-btn${isSubscribed ? ' is-on' : ''}`}
                  aria-pressed={isSubscribed}
                  onClick={handleSubscribe}
                >
                  {isSubscribed ? (
                    <>
                      <Check size={15} />
                      Subscribed
                    </>
                  ) : (
                    'Subscribe'
                  )}
                </button>
              </div>

              <div className="watch-actions">
                <button
                  type="button"
                  className={`action-btn${isLiked ? ' is-active' : ''}`}
                  onClick={() => void handleLike()}
                  aria-pressed={isLiked}
                  disabled={likeBusy}
                  title={
                    hasWriteAccess && token
                      ? isLiked
                        ? 'Remove your like on YouTube'
                        : 'Like on YouTube'
                      : 'Save to liked videos in MooTube'
                  }
                >
                  <ThumbsUp size={17} fill={isLiked ? 'currentColor' : 'none'} />
                  {likeBusy ? 'Saving…' : isLiked ? 'Liked' : 'Like'}
                  {stats.likes !== undefined ? (
                    <span className="action-count">{compactNumber(stats.likes)}</span>
                  ) : null}
                </button>
                <button
                  type="button"
                  className={`action-btn${isSaved ? ' is-active' : ''}`}
                  onClick={handleSave}
                  aria-pressed={isSaved}
                  title="Watch Later"
                >
                  <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
                <button type="button" className="action-btn" onClick={handleCopy}>
                  <Share2 size={17} />
                  Share
                </button>
                <a
                  className="action-btn"
                  href={youtubeWatchUrl(activeVideoId, startAt)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open on YouTube"
                  title="Open on YouTube"
                >
                  <ExternalLink size={17} />
                  YouTube
                </a>
              </div>
            </div>

            <div className="watch-desc-card">
              <p className="watch-desc-stats">
                {stats.views} · {stats.age}
              </p>
              <p className="watch-description">{descriptionText}</p>
              <span className="watch-fineprint">
                Playback is powered by YouTube. Ads shown inside the video, if any, come from
                YouTube. Some videos do not allow embedding, and YouTube may ask you to sign in and
                confirm you are not a bot in shared or cloud browsers.
              </span>
            </div>

            <YouTubeComments
              key={activeVideoId}
              videoId={activeVideoId}
              commentCount={remote?.commentCount}
            />
          </section>
        </main>

        {playerPrefs.showRail ? (
        <aside className="watch-rail" aria-label="Up next, playlist and queue">
          {playlist && inPlaylist ? (
            <section className="rail-card rail-playlist" aria-label="Playlist">
              <header className="rail-head">
                <div className="rail-title">
                  <ListMusic size={18} />
                  <h2 title={playlist.title}>
                    <a href={`#${playlistHref(playlist.id)}`}>{playlist.title}</a>
                  </h2>
                </div>
                <span className="rail-playlist-count">
                  {playlistIndex + 1} / {playlist.items.length}
                </span>
              </header>
              <ol className="rail-playlist-list">
                {playlist.items.map((item, index) => {
                  const current = item.id === videoId;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`rail-playlist-item${current ? ' is-current' : ''}`}
                        aria-current={current ? 'true' : undefined}
                        onClick={() => {
                          if (!current) playPlaylistItem(item.id);
                        }}
                      >
                        <span className="rail-playlist-index" aria-hidden="true">
                          {current ? <Play size={12} fill="currentColor" strokeWidth={0} /> : String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="rail-playlist-thumb">
                          <Thumb videoId={item.id} high={false} loading="lazy" />
                        </span>
                        <span className="rail-playlist-text">
                          <span className="rail-playlist-title">{item.title}</span>
                          <span className="rail-playlist-channel">
                            {item.channel}
                            {item.live ? ' · Live' : ''}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <a className="rail-playlist-link" href={`#${playlistHref(playlist.id)}`}>
                Open playlist
                <ArrowUpRight size={14} />
              </a>
            </section>
          ) : null}

          <section className="rail-card rail-upnext">
            <header className="rail-head rail-upnext-head">
              <div className="rail-title">
                <ListVideo size={18} />
                <h2>Up Next</h2>
                {queueItems.length > 0 ? <span className="rail-count">{queueItems.length}</span> : null}
              </div>
              <div className="autoplay-compact">
                <span>Autoplay</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={library.autoplay}
                  aria-label="Autoplay next"
                  className={`switch${library.autoplay ? ' is-on' : ''}`}
                  onClick={handleAutoplayToggle}
                >
                  <span />
                </button>
              </div>
            </header>

            {queueItems.length > 0 ? (
              <>
                <div className="rail-queue-head">
                  <span>Your queue</span>
                  <button
                    type="button"
                    className="rail-clear"
                    onClick={() => {
                      clearQueue();
                      notify('Queue cleared');
                    }}
                  >
                    <Trash2 size={13} />
                    Clear
                  </button>
                </div>
                <ol className="rail-queue">
                  {queueItems.map((item, index) => (
                    <li key={item.id} className="rail-queue-item">
                      <span className="rail-index" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <a
                        className="rail-thumb"
                        href={watchHref(item.id)}
                        aria-label={`Play ${item.title} now`}
                        onClick={(event) => {
                          event.preventDefault();
                          playQueueItem(item.id);
                        }}
                      >
                        <Thumb videoId={item.id} high={false} />
                      </a>
                      <div className="rail-item-text">
                        <a
                          className="rail-item-title"
                          href={watchHref(item.id)}
                          onClick={(event) => {
                            event.preventDefault();
                            playQueueItem(item.id);
                          }}
                        >
                          {item.title}
                        </a>
                        <p>{item.channel}</p>
                      </div>
                      <button
                        type="button"
                        className="rail-remove"
                        aria-label={`Remove ${item.title} from queue`}
                        title="Remove from queue"
                        onClick={() => {
                          removeFromQueue(item.id);
                          notify('Removed from queue');
                        }}
                      >
                        <X size={15} />
                      </button>
                    </li>
                  ))}
                </ol>
                <div className="rail-divider" />
              </>
            ) : null}

            {suggestions.length === 0 ? (
              <p className="rail-empty-text">
                You&apos;ve reached the end of this collection.{' '}
                <a href="#/discover">Explore more</a> in the meadow.
              </p>
            ) : (
              <ul className="rail-suggest-list">
                {suggestions.map((item) => {
                  const itemStats = videoStats(item);
                  const itemDuration = item.duration && item.duration > 0 ? item.duration : 0;
                  return (
                    <li key={item.id} className="rail-suggest-item">
                      <a
                        className="rail-thumb"
                        href={watchHref(item.id)}
                        aria-label={`Play ${item.title}`}
                        onClick={() => requestAutoplay()}
                      >
                        <Thumb videoId={item.id} high={false} />
                        {item.live ? (
                          <span className="rail-thumb-badge is-live">Live</span>
                        ) : itemDuration > 0 ? (
                          <span className="rail-thumb-badge">{formatTime(itemDuration)}</span>
                        ) : null}
                      </a>
                      <div className="rail-item-text">
                        <a
                          className="rail-item-title"
                          href={watchHref(item.id)}
                          onClick={() => requestAutoplay()}
                        >
                          {item.title}
                        </a>
                        <p className="rail-item-channel">
                          {item.channel}
                          <BadgeCheck size={12} className="channel-check" aria-hidden="true" />
                        </p>
                        <p className="rail-item-stats">
                          {itemStats.views} · {itemStats.age}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="rail-add"
                        aria-label={`Add ${item.title} to queue`}
                        title="Add to queue"
                        onClick={() => handleSuggestionQueue(item)}
                      >
                        <ListPlus size={17} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>
        ) : null}
      </div>
    </div>
  );
}
