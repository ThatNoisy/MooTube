import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Box,
  CassetteTape,
  Clapperboard,
  Download,
  Film,
  Flame,
  Gamepad2,
  GraduationCap,
  Headphones,
  LayoutGrid,
  MessagesSquare,
  Music2,
  Palette,
  Radio,
  Sparkles,
  Star,
  ThumbsUp,
} from 'lucide-react';
import { VIDEO_BY_ID, VIDEOS, type Video } from '../data/catalog';
import { useGoogle } from '../lib/google';
import { isCustomized, orderedTopics, useCustomization, type TopicId } from '../lib/customization';
import { useLibrary } from '../lib/library';
import { ContinueWatchingRow } from '../components/ContinueWatchingRow';
import { GoogleMark } from '../components/GoogleMark';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { MascotArt } from '../components/MooIcons';
import { TopicIcon } from '../components/NavIcons';
import { PlaylistCard } from '../components/PlaylistCard';
import { VideoCard } from '../components/VideoCard';

const TOPICS: Array<{
  id: TopicId;
  label: string;
  match: (video: Video) => boolean;
}> = [
  { id: 'all', label: 'All', match: () => true },
  { id: 'focus', label: 'Focus', match: (video) => video.category === 'focus' },
  { id: 'music', label: 'Music', match: (video) => video.category === 'music' },
  { id: 'film', label: 'Film', match: (video) => video.category === 'film' },
  { id: 'learn', label: 'Learn', match: (video) => video.category === 'learn' },
  { id: 'talks', label: 'Talks', match: (video) => video.category === 'talk' },
  { id: 'nostalgia', label: 'Nostalgia', match: (video) => video.category === 'nostalgia' },
  { id: 'live', label: 'Live', match: (video) => Boolean(video.live) },
  { id: 'trailers', label: 'Trailers', match: (video) => video.tags.includes('trailer') },
  { id: 'open', label: 'Open films', match: (video) => video.tags.includes('open movie') },
  {
    id: 'retro',
    label: 'Retro',
    match: (video) =>
      video.tags.some((tag) => ['retro', '80s', '90s', 'classic', '2005', '2006', '2007', '2009'].includes(tag)),
  },
];

const TOPIC_ICON_GLYPH: Record<TopicId, ReactNode> = {
  all: <LayoutGrid size={15} />,
  focus: <Headphones size={15} />,
  music: <Music2 size={15} />,
  film: <Clapperboard size={15} />,
  learn: <GraduationCap size={15} />,
  talks: <MessagesSquare size={15} />,
  nostalgia: <CassetteTape size={15} />,
  live: <Radio size={15} />,
  trailers: <Film size={15} />,
  open: <Box size={15} />,
  retro: <Gamepad2 size={15} />,
};

function pickVideos(ids: string[]): Video[] {
  return ids
    .map((id) => VIDEO_BY_ID.get(id))
    .filter((video): video is Video => video !== undefined);
}

const RECOMMENDED = pickVideos(['fNk_zzaMoSs', 'arj7oStGLkU', 'aqz-KE-bpKQ', '4t4AQ15yj1M']);
const TRENDING = pickVideos(['dQw4w9WgXcQ', 'TcMBFSGVi1c', 'fJ9rUzIMcZQ', '094y1Z2wpJg']);
const NEW_UPLOADS = pickVideos(['h6fcK_fRYaI', 'WhWc3b3KhnY', 'fLJsdqxnZb0', '60ItHLz5WEA']);

interface HomeRowProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  href: string;
  videos: Video[];
}

function HomeRow({ icon, title, subtitle, href, videos }: HomeRowProps) {
  return (
    <section className="mt-row" aria-label={title}>
      <header className="mt-row-head">
        <div className="mt-row-heading">
          <span className="mt-row-icon" aria-hidden="true">
            {icon}
          </span>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <a className="mt-seeall" href={href}>
          See All <ArrowRight size={16} />
        </a>
      </header>
      <div className="mt-grid">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>
    </section>
  );
}

function StudioPromo() {
  const { settings, themes } = useCustomization();
  const customized = isCustomized(settings);

  return (
    <section className="home-studio-promo" aria-labelledby="home-studio-title">
      <div className="hsp-art" aria-hidden="true">
        <MascotArt variant={settings.mascot} />
      </div>
      <div className="hsp-copy">
        <p className="page-eyebrow">
          <Sparkles size={14} />
          MooTube Studio
        </p>
        <h2 id="home-studio-title">
          Your MooTube, <em>your rules</em>.
        </h2>
        <p>
          Pick your app icon and mascot, paint the whole app any color, set a wallpaper, switch between Modern, Compact
          and Minimal, and tune your player. Save your looks and share them in a click.
        </p>
        <div className="hsp-chips">
          <span>
            <Palette size={12} /> Unlimited colors
          </span>
          <span>
            <Star size={12} /> 8 icons &amp; mascots
          </span>
          <span>
            <LayoutGrid size={12} /> 3 layouts
          </span>
          <span>
            <Download size={12} /> Share themes
          </span>
        </div>
      </div>
      <div className="hsp-actions">
        <a className="btn btn-lime" href="#/studio">
          <Sparkles size={15} />
          Open Studio
        </a>
        <a className="btn btn-ghost" href="#/studio">
          Browse themes
        </a>
        <small>
          {customized
            ? 'Your custom look is live'
            : themes.length > 0
              ? `${themes.length} saved ${themes.length === 1 ? 'look' : 'looks'}`
              : 'Private · stays on this device'}
        </small>
      </div>
    </section>
  );
}

export function HomePage() {
  const { library } = useLibrary();
  const { status, profile } = useGoogle();
  const { settings } = useCustomization();
  const [topicId, setTopicId] = useState<TopicId>('all');

  const topics = useMemo(() => {
    const allowed = orderedTopics(settings);
    return allowed
      .map((entry) => TOPICS.find((topic) => topic.id === entry.id))
      .filter((topic): topic is (typeof TOPICS)[number] => topic !== undefined);
  }, [settings]);

  useEffect(() => {
    if (!topics.some((topic) => topic.id === topicId)) setTopicId('all');
  }, [topics, topicId]);

  const activeTopic = topics.find((topic) => topic.id === topicId) ?? TOPICS[0];
  const filtered = useMemo(() => {
    if (activeTopic.id === 'all') return null;
    return VIDEOS.filter(activeTopic.match).slice(0, 12);
  }, [activeTopic]);

  return (
    <div className="page home-page mt-home">
      <nav className="topic-row" aria-label="Browse topics">
        {topics.map((topic) => (
          <button
            key={topic.id}
            type="button"
            className={`topic-pill${topic.id === topicId ? ' is-active' : ''}`}
            aria-pressed={topic.id === topicId}
            onClick={() => setTopicId(topic.id)}
          >
            <span className="topic-icon" aria-hidden="true">
              {TOPIC_ICON_GLYPH[topic.id] ?? <TopicIcon id={topic.id} size={15} />}
            </span>
            {topic.label}
          </button>
        ))}
      </nav>

      <ContinueWatchingRow limit={10} />

      {filtered ? (
        <section className="mt-row" aria-label={`${activeTopic.label} picks`}>
          <header className="mt-row-head">
            <div className="mt-row-heading">
              <span className="mt-row-icon" aria-hidden="true">
                {TOPIC_ICON_GLYPH[activeTopic.id] ?? <TopicIcon id={activeTopic.id} size={15} />}
              </span>
              <h2>{activeTopic.label} picks</h2>
              <p>
                {filtered.length > 0
                  ? `${filtered.length} ${filtered.length === 1 ? 'video' : 'videos'} picked for this mood`
                  : 'Nothing in the meadow for this topic yet'}
              </p>
            </div>
            <button type="button" className="mt-seeall mt-seeall-btn" onClick={() => setTopicId('all')}>
              Show all <ArrowRight size={16} />
            </button>
          </header>
          {filtered.length > 0 ? (
            <div className="mt-grid">
              {filtered.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          ) : (
            <p className="mt-empty">Try another topic, or paste a YouTube link in the search bar above.</p>
          )}
        </section>
      ) : (
        <>
          <StudioPromo />
          <HomeRow
            icon={<ThumbsUp size={17} />}
            title="Recommended for You"
            subtitle="Videos we think you'll love"
            href="#/discover"
            videos={RECOMMENDED}
          />
          <HomeRow
            icon={<Flame size={17} />}
            title="Trending Now"
            subtitle="The most popular videos on MooTube right now"
            href="#/trending"
            videos={TRENDING}
          />
          <HomeRow
            icon={<Sparkles size={17} />}
            title="New Uploads"
            subtitle="Fresh videos from creators you might like"
            href="#/discover"
            videos={NEW_UPLOADS}
          />
        </>
      )}

      {library.playlists.length > 0 ? (
        <section className="home-playlists mt-row" aria-labelledby="home-playlists-title">
          <header className="mt-row-head">
            <div className="mt-row-heading">
              <span className="mt-row-icon" aria-hidden="true">
                <Sparkles size={17} />
              </span>
              <h2 id="home-playlists-title">Your playlists</h2>
              <p>From your YouTube, with your place saved</p>
            </div>
            <a className="mt-seeall" href="#/playlists">
              See All <ArrowRight size={16} />
            </a>
          </header>
          <div className="playlist-strip">
            {library.playlists.slice(0, 8).map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        </section>
      ) : (
        <section className="yt-import-card" aria-labelledby="home-youtube-title">
          <span className="yt-import-icon" aria-hidden="true">
            <GoogleMark className="gmark gmark-lg" />
          </span>
          <div className="yt-import-copy">
            <h2 id="home-youtube-title">
              {status === 'signed-in' && profile
                ? `${profile.title}, bring your playlists in.`
                : 'Bring your YouTube playlists into MooTube.'}
            </h2>
            <p>
              {status === 'signed-in'
                ? 'Choose playlists on Your YouTube and they will show up here with your place saved.'
                : 'Sign in with Google to import your playlists and liked videos. Keep your place, skip the clutter.'}
            </p>
          </div>
          <div className="yt-import-actions">
            {status === 'signed-in' ? (
              <a className="btn btn-lime" href="#/you">
                Import playlists
              </a>
            ) : (
              <GoogleSignInButton className="btn btn-google" label="Sign in with Google" />
            )}
            <a className="btn btn-ghost" href="#/you">
              How it works
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
