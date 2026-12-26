import { ArrowUpRight, Play } from 'lucide-react';
import { useLibrary } from '../lib/library';
import { requestAutoplay } from '../lib/playback';
import { formatTime, watchHref } from '../lib/youtube';
import { Thumb } from './Thumb';

export function ContinueWatchingRow({ limit = 10 }: { limit?: number }) {
  const { library } = useLibrary();
  const items = library.history
    .filter(
      (entry) =>
        entry.duration > 0 && entry.progress > 8 && entry.progress < entry.duration - 5,
    )
    .slice(0, limit);

  if (items.length === 0) return null;

  return (
    <section className="continue-row" aria-labelledby="continue-watching-title">
      <header className="home-row-head">
        <div>
          <p className="section-eyebrow">Pick up where you left off</p>
          <h2 id="continue-watching-title">Continue watching</h2>
        </div>
        <a className="row-seeall" href="#/library?tab=history">
          Watch history <ArrowUpRight size={15} />
        </a>
      </header>

      <div className="continue-track">
        {items.map((entry) => {
          const percent = Math.max(
            0,
            Math.min(100, Math.round((entry.progress / entry.duration) * 100)),
          );
          const playlist =
            library.playlists.find((item) => item.lastPlayedId === entry.id) ??
            library.playlists.find((item) =>
              item.items.some((video) => video.id === entry.id),
            );
          const href = watchHref(entry.id, Math.floor(entry.progress), playlist?.id);
          return (
            <a
              key={entry.id}
              className="continue-card"
              href={href}
              onClick={() => requestAutoplay()}
            >
              <span className="continue-thumb">
                <Thumb videoId={entry.id} high={false} className="continue-thumb-img" />
                <span className="continue-progress" aria-hidden="true">
                  <span style={{ width: `${percent}%` }} />
                </span>
                <span className="continue-badge">
                  <Play size={11} fill="currentColor" strokeWidth={0} />
                  Resume
                </span>
              </span>
              <span className="continue-title">{entry.title}</span>
              <span className="continue-meta">
                {entry.channel} · Resume at {formatTime(entry.progress)}
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
