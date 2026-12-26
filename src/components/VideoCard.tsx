import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Check,
  Clock3,
  ExternalLink,
  Heart,
  ListPlus,
  MoreVertical,
  Play,
} from 'lucide-react';
import { CATEGORY_BY_ID, getCollection } from '../data/catalog';
import { videoStats } from '../lib/display';
import { useLibrary, type VideoMeta } from '../lib/library';
import { requestAutoplay } from '../lib/playback';
import { notify } from '../lib/toast';
import { formatTime, watchHref, youtubeWatchUrl } from '../lib/youtube';
import { ChannelAvatar } from './ChannelAvatar';
import { Thumb } from './Thumb';

interface VideoCardProps {
  video: VideoMeta;
  showCollection?: boolean;
  showLike?: boolean;
}

export function VideoCard({ video, showCollection = false, showLike = false }: VideoCardProps) {
  const { library, toggleWatchLater, toggleLiked, addToQueue } = useLibrary();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const saved = library.watchLater.includes(video.id);
  const liked = library.liked.includes(video.id);
  const queued = library.queue.includes(video.id);
  const collection = video.collectionId ? getCollection(video.collectionId) : undefined;
  const category = collection ? CATEGORY_BY_ID[collection.category] : undefined;
  const stats = videoStats(video);
  const href = watchHref(video.id);
  const badge = category?.label ?? (showCollection && collection ? collection.title : '');
  const duration = video.duration && video.duration > 0 ? video.duration : 0;

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleSave = () => {
    const added = toggleWatchLater(video);
    notify(added ? 'Saved to Watch Later' : 'Removed from Watch Later');
    setMenuOpen(false);
  };

  const handleLike = () => {
    const added = toggleLiked(video);
    notify(added ? 'Added to liked videos' : 'Removed from liked videos');
    setMenuOpen(false);
  };

  const handleQueue = () => {
    const result = addToQueue(video);
    notify(result === 'added' ? 'Added to queue' : 'Already in your queue');
    setMenuOpen(false);
  };

  return (
    <article className={`video-card mt-card${showLike ? ' is-liked-list' : ''}${menuOpen ? ' menu-open' : ''}`}>
      <a
        className="card-thumb"
        href={href}
        aria-label={`Play ${video.title}`}
        onClick={() => requestAutoplay()}
      >
        <Thumb videoId={video.id} className="card-thumb-img" high={false} loading="lazy" />
        <span className="card-shade" aria-hidden="true" />
        {badge ? <span className="card-badge">{badge}</span> : null}
        {video.live ? (
          <span className="card-live">
            <span className="card-live-dot" />
            Live
          </span>
        ) : duration > 0 ? (
          <span className="card-duration">{formatTime(duration)}</span>
        ) : null}
        <span className="card-play" aria-hidden="true">
          <Play size={20} fill="currentColor" strokeWidth={0} />
        </span>
      </a>

      <div className="card-body">
        <a className="card-title" href={href} onClick={() => requestAutoplay()}>
          {video.title}
        </a>

        <div className="card-channel-row">
          <ChannelAvatar name={video.channel} size="xs" />
          <div className="card-meta">
            <span className="card-channel">
              {video.channel}
              <BadgeCheck size={13} className="channel-check" aria-hidden="true" />
            </span>
            <span className="card-stats">
              {stats.views} · {stats.age}
            </span>
          </div>
          <div className="card-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="card-kebab"
              aria-label={`More actions for ${video.title}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((value) => !value)}
            >
              <MoreVertical size={18} />
            </button>
            {menuOpen ? (
              <div className="card-menu" role="menu" aria-label={`Actions for ${video.title}`}>
                <button type="button" role="menuitem" className="card-menu-item" onClick={handleQueue}>
                  {queued ? <Check size={15} /> : <ListPlus size={15} />}
                  {queued ? 'In your queue' : 'Add to queue'}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`card-menu-item${saved ? ' is-active' : ''}`}
                  onClick={handleSave}
                >
                  {saved ? <Check size={15} /> : <Clock3 size={15} />}
                  {saved ? 'Remove from Watch Later' : 'Save to Watch Later'}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`card-menu-item${liked ? ' is-active' : ''}`}
                  onClick={handleLike}
                >
                  <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
                  {liked ? 'Remove from Liked' : 'Like'}
                </button>
                <div className="card-menu-divider" />
                <a
                  type="button"
                  role="menuitem"
                  className="card-menu-item"
                  href={youtubeWatchUrl(video.id)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMenuOpen(false)}
                >
                  <ExternalLink size={15} />
                  Open on YouTube
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
