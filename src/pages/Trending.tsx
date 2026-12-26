import { Flame, Play } from 'lucide-react';
import { VIDEO_BY_ID, type Video } from '../data/catalog';
import { VideoCard } from '../components/VideoCard';

const TRENDING_IDS = [
  'dQw4w9WgXcQ',
  'TcMBFSGVi1c',
  'fJ9rUzIMcZQ',
  '094y1Z2wpJg',
  'aqz-KE-bpKQ',
  '4t4AQ15yj1M',
  'iG9CE55wbtY',
  'eRsGyueVLvQ',
  'djV11Xbc914',
  '4xDzrJKXOOY',
  'Way9Dexny3w',
  '5MgBikgcWnY',
];

const TRENDING_VIDEOS = TRENDING_IDS.map((id) => VIDEO_BY_ID.get(id)).filter(
  (video): video is Video => video !== undefined,
);

export function TrendingPage() {
  return (
    <div className="page trending-page">
      <header className="page-head mt-page-head">
        <p className="page-eyebrow">
          <Flame size={15} />
          Trending
        </p>
        <h1 className="page-title">
          What the pasture is <em>watching</em>.
        </h1>
        <p className="page-sub">
          The videos pulling the most moos right now. Pick one, or paste your own link in the search
          bar above and MooTube will make it feel at home.
        </p>
      </header>

      <div className="mt-trend-banner">
        <span className="mt-row-icon" aria-hidden="true">
          <Flame size={18} />
        </span>
        <div>
          <strong>Trending Now</strong>
          <p>Fresh heat from across MooTube. Updated as the herd keeps watching.</p>
        </div>
        <button
          type="button"
          className="btn btn-lime btn-sm"
          onClick={() => {
            const first = TRENDING_VIDEOS[0];
            if (first) window.location.hash = `#/watch?v=${first.id}`;
          }}
        >
          <Play size={14} fill="currentColor" strokeWidth={0} />
          Play top pick
        </button>
      </div>

      <div className="video-grid mt-video-grid">
        {TRENDING_VIDEOS.map((video) => (
          <VideoCard key={video.id} video={video} showCollection />
        ))}
      </div>
    </div>
  );
}
