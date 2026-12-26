import { useMemo, useState } from 'react';
import { BadgeCheck, MonitorPlay } from 'lucide-react';
import { VIDEOS, type Video } from '../data/catalog';
import { channelMeta } from '../lib/display';
import { ChannelAvatar } from '../components/ChannelAvatar';
import { VideoCard } from '../components/VideoCard';

const FEATURED_CHANNELS = [
  'Lofi Girl',
  '3Blue1Brown',
  'Kurzgesagt – In a Nutshell',
  'Veritasium',
  'TED',
  'Blender',
  'Rick Astley',
  'Queen',
  'Marvel Entertainment',
];

export function SubscriptionsPage() {
  const channels = useMemo(() => {
    const known = FEATURED_CHANNELS.filter((name) => VIDEOS.some((video) => video.channel === name));
    return known.map((name) => ({
      name,
      meta: channelMeta(name),
      videos: VIDEOS.filter((video) => video.channel === name),
    }));
  }, []);

  const [selected, setSelected] = useState<string>('all');
  const shown: Video[] = useMemo(() => {
    if (selected === 'all') {
      return channels.flatMap((channel) => channel.videos).slice(0, 16);
    }
    return channels.find((channel) => channel.name === selected)?.videos ?? [];
  }, [channels, selected]);

  return (
    <div className="page subs-page">
      <header className="page-head mt-page-head">
        <p className="page-eyebrow">
          <MonitorPlay size={15} />
          Subscriptions
        </p>
        <h1 className="page-title">
          Channels in your <em>pasture</em>.
        </h1>
        <p className="page-sub">
          MooTube cannot read your YouTube subscriptions yet. These are channels from the MooTube
          catalog, so there is still plenty to watch while we work on it.
        </p>
      </header>

      <div className="subs-channel-row" role="group" aria-label="Filter by channel">
        <button
          type="button"
          className={`subs-channel-chip${selected === 'all' ? ' is-active' : ''}`}
          aria-pressed={selected === 'all'}
          onClick={() => setSelected('all')}
        >
          <span className="subs-chip-icon">
            <MonitorPlay size={16} />
          </span>
          <span>
            <strong>All channels</strong>
            <small>{channels.length} creators</small>
          </span>
        </button>
        {channels.map((channel) => (
          <button
            key={channel.name}
            type="button"
            className={`subs-channel-chip${selected === channel.name ? ' is-active' : ''}`}
            aria-pressed={selected === channel.name}
            onClick={() => setSelected(channel.name)}
          >
            <ChannelAvatar name={channel.name} size="sm" />
            <span>
              <strong>
                {channel.name}
                <BadgeCheck size={13} className="channel-check" aria-hidden="true" />
              </strong>
              <small>
                {channel.meta.subscribers} · {channel.videos.length}{' '}
                {channel.videos.length === 1 ? 'video' : 'videos'}
              </small>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-row-heading subs-grid-heading">
        <span className="mt-row-icon" aria-hidden="true">
          <MonitorPlay size={17} />
        </span>
        <h2>{selected === 'all' ? 'Latest from your channels' : selected}</h2>
        <p>{shown.length} videos in the meadow</p>
      </div>

      <div className="video-grid mt-video-grid">
        {shown.map((video) => (
          <VideoCard key={video.id} video={video} showCollection />
        ))}
      </div>
    </div>
  );
}
