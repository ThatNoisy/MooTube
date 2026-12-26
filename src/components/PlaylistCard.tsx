import { Play, Trash2 } from 'lucide-react';
import { useLibrary, type ImportedPlaylist } from '../lib/library';
import { requestAutoplay } from '../lib/playback';
import { playlistHref } from '../lib/router';
import { formatTime, watchHref } from '../lib/youtube';
import { PlaylistCover } from './PlaylistCover';

interface PlaylistCardProps {
  playlist: ImportedPlaylist;
  removable?: boolean;
  onRemove?: (playlist: ImportedPlaylist) => void;
}

export function PlaylistCard({ playlist, removable = false, onRemove }: PlaylistCardProps) {
  const { library } = useLibrary();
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
  const coverHref = `#${playlistHref(playlist.id)}`;
  const playHref = target ? watchHref(target.id, resumeAt, playlist.id) : coverHref;

  return (
    <article className="playlist-card">
      <a className="playlist-card-cover" href={coverHref} aria-label={`Open playlist ${playlist.title}`}>
        <PlaylistCover items={playlist.items} title={playlist.title} />
      </a>

      <div className="playlist-card-body">
        <a className="playlist-card-title" href={coverHref}>
          {playlist.title}
        </a>
        <p className="playlist-card-meta">
          <span>From YouTube</span>
          <span>·</span>
          <span>{playlist.channel}</span>
        </p>
        {last ? (
          <p className="playlist-card-last">
            {resumeAt !== undefined ? `Resume at ${formatTime(resumeAt)}` : 'Last played'}:{' '}
            <span>{last.title}</span>
          </p>
        ) : playlist.description ? (
          <p className="playlist-card-desc">{playlist.description}</p>
        ) : null}

        <div className="playlist-card-actions">
          {target ? (
            <a
              className="btn btn-lime btn-sm"
              href={playHref}
              onClick={() => requestAutoplay()}
            >
              <Play size={13} fill="currentColor" strokeWidth={0} />
              {last ? 'Continue' : 'Play all'}
            </a>
          ) : null}
          <a className="btn btn-ghost btn-sm" href={coverHref}>
            Open
          </a>
          {removable && onRemove ? (
            <button
              type="button"
              className="card-icon-btn danger playlist-remove"
              aria-label={`Remove ${playlist.title} from your library`}
              title="Remove from library"
              onClick={() => onRemove(playlist)}
            >
              <Trash2 size={15} />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
