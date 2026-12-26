import { ArrowLeft, ListMusic, Play, RotateCcw } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { PlaylistCover } from '../components/PlaylistCover';
import { Thumb } from '../components/Thumb';
import { useLibrary } from '../lib/library';
import { requestAutoplay } from '../lib/playback';
import { formatRelativeTime, formatTime, watchHref } from '../lib/youtube';

export function PlaylistPage({ playlistId }: { playlistId: string }) {
  const { library } = useLibrary();
  const playlist = library.playlists.find((item) => item.id === playlistId);

  if (!playlist) {
    return (
      <div className="page playlist-page">
        <EmptyState
          icon={<ListMusic size={52} />}
          title="Playlist not found"
          text="It may have been removed from your library. Import it again from Your YouTube."
          action={
            <>
              <a className="btn btn-lime" href="#/playlists">
                <ArrowLeft size={15} />
                Back to playlists
              </a>
              <a className="btn btn-ghost" href="#/you">
                Your YouTube
              </a>
            </>
          }
        />
      </div>
    );
  }

  const first = playlist.items[0];
  const last = playlist.lastPlayedId
    ? playlist.items.find((item) => item.id === playlist.lastPlayedId)
    : undefined;
  const history = last ? library.history.find((entry) => entry.id === last.id) : undefined;
  const canResume = Boolean(
    history && history.duration > 0 && history.progress > 8 && history.progress < history.duration - 5,
  );
  const resumeAt = canResume && history ? Math.floor(history.progress) : undefined;
  const target = last ?? first;
  const continueHref = target
    ? watchHref(target.id, last ? resumeAt : undefined, playlist.id)
    : '#/playlists';
  const startHref = first ? watchHref(first.id, undefined, playlist.id) : '#/playlists';

  return (
    <div className="page playlist-page">
      <div className="playlist-topline">
        <a className="ghost-btn" href="#/playlists">
          <ArrowLeft size={16} />
          Playlists
        </a>
        <span className="playlist-source">
          <ListMusic size={14} />
          Imported from YouTube
        </span>
      </div>

      <header className="playlist-hero">
        <div className="playlist-hero-cover">
          <PlaylistCover items={playlist.items} title={playlist.title} hero />
        </div>
        <div className="playlist-hero-info">
          <p className="page-eyebrow">
            <ListMusic size={15} />
            Playlist
          </p>
          <h1 className="playlist-hero-title">{playlist.title}</h1>
          <p className="playlist-hero-meta">
            <span>{playlist.channel}</span>
            <span>·</span>
            <span>
              {playlist.items.length} {playlist.items.length === 1 ? 'video' : 'videos'}
            </span>
            <span>·</span>
            <span>Imported {formatRelativeTime(playlist.importedAt)}</span>
          </p>
          {playlist.description ? (
            <p className="playlist-hero-desc">{playlist.description}</p>
          ) : null}
          <div className="playlist-hero-actions">
            {target ? (
              <a
                className="btn btn-lime"
                href={continueHref}
                onClick={() => requestAutoplay()}
              >
                <Play size={16} fill="currentColor" strokeWidth={0} />
                {last ? 'Continue' : 'Play all'}
              </a>
            ) : null}
            {last && first ? (
              <a className="btn btn-ghost" href={startHref} onClick={() => requestAutoplay()}>
                <RotateCcw size={15} />
                Start from beginning
              </a>
            ) : null}
          </div>
          {last ? (
            <p className="playlist-resume-note">
              <Play size={12} fill="currentColor" strokeWidth={0} />
              {canResume && resumeAt !== undefined
                ? `Resume at ${formatTime(resumeAt)}`
                : 'Last played'}
              {': '}
              <span>{last.title}</span>
            </p>
          ) : null}
        </div>
      </header>

      {playlist.items.length === 0 ? (
        <EmptyState
          compact
          icon={<ListMusic size={40} />}
          title="This playlist is empty"
          text="Re-import it from Your YouTube to refresh its videos."
          action={
            <a className="btn btn-lime" href="#/you">
              Open Your YouTube
            </a>
          }
        />
      ) : (
        <ol className="playlist-items">
          {playlist.items.map((item, index) => {
            const isLast = item.id === playlist.lastPlayedId;
            const entry = isLast
              ? library.history.find((row) => row.id === item.id)
              : undefined;
            const percent =
              entry && entry.duration > 0
                ? Math.min(100, Math.round((entry.progress / entry.duration) * 100))
                : 0;
            return (
              <li key={item.id}>
                <a
                  className={`playlist-row${isLast ? ' is-last' : ''}`}
                  href={watchHref(item.id, undefined, playlist.id)}
                  onClick={() => requestAutoplay()}
                >
                  <span className="playlist-row-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="playlist-row-thumb">
                    <Thumb videoId={item.id} high={false} loading="lazy" />
                    {percent > 0 ? (
                      <span className="playlist-row-progress" aria-hidden="true">
                        <span style={{ width: `${percent}%` }} />
                      </span>
                    ) : null}
                  </span>
                  <span className="playlist-row-text">
                    <span className="playlist-row-title">{item.title}</span>
                    <span className="playlist-row-channel">
                      {item.channel}
                      {item.live ? ' · Live' : ''}
                      {isLast ? ' · Last played' : ''}
                    </span>
                  </span>
                  <span className="playlist-row-side">
                    {item.live ? (
                      <span className="playlist-row-live">LIVE</span>
                    ) : item.duration ? (
                      <span className="playlist-row-duration">{formatTime(item.duration)}</span>
                    ) : null}
                    <Play
                      className="playlist-row-play"
                      size={16}
                      fill="currentColor"
                      strokeWidth={0}
                    />
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
