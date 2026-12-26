import { ArrowUpRight, Compass, ListMusic } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { GoogleMark } from '../components/GoogleMark';
import { PlaylistCard } from '../components/PlaylistCard';
import { useGoogle } from '../lib/google';
import { useLibrary, type ImportedPlaylist } from '../lib/library';
import { notify } from '../lib/toast';

export function PlaylistsPage() {
  const { library, removePlaylist } = useLibrary();
  const { status } = useGoogle();
  const totalVideos = library.playlists.reduce((sum, playlist) => sum + playlist.items.length, 0);

  const handleRemove = (playlist: ImportedPlaylist) => {
    removePlaylist(playlist.id);
    notify(`Removed “${playlist.title}” from your library`);
  };

  return (
    <div className="page playlists-page">
      <header className="page-head playlists-head">
        <div>
          <p className="page-eyebrow">
            <ListMusic size={15} />
            Playlists
          </p>
          <h1 className="page-title">
            Your playlists, <em>on tap</em>.
          </h1>
          <p className="page-sub">
            YouTube playlists you import show up here with your place saved. Play them in order,
            keep your own queue, and pick up where you left off.
          </p>
        </div>
        <a className="btn btn-ghost playlists-import-btn" href="#/you">
          <GoogleMark />
          {status === 'signed-in' ? 'Import more from YouTube' : 'Import from YouTube'}
        </a>
      </header>

      {library.playlists.length === 0 ? (
        <EmptyState
          icon={<ListMusic size={52} />}
          title="No playlists yet"
          text="Sign in with Google on Your YouTube and choose playlists to import. They stay in your library until you remove them."
          action={
            <>
              <a className="btn btn-lime" href="#/you">
                <GoogleMark />
                Bring your playlists
              </a>
              <a className="btn btn-ghost" href="#/discover">
                <Compass size={16} />
                Browse Discover
              </a>
            </>
          }
        />
      ) : (
        <>
          <div className="library-toolbar">
            <span>
              {library.playlists.length} {library.playlists.length === 1 ? 'playlist' : 'playlists'} ·{' '}
              {totalVideos} {totalVideos === 1 ? 'video' : 'videos'} saved
            </span>
            <span className="library-toolbar-hint">Resume points stay on this device</span>
          </div>

          <div className="playlist-grid">
            {library.playlists.map((playlist) => (
              <PlaylistCard
                key={playlist.id}
                playlist={playlist}
                removable
                onRemove={handleRemove}
              />
            ))}
          </div>

          <section className="discover-banner playlists-banner">
            <div>
              <p className="page-eyebrow">More on YouTube?</p>
              <h2>Bring another playlist in.</h2>
              <p>Open Your YouTube to import more playlists or your Liked videos list.</p>
            </div>
            <a className="btn btn-lime" href="#/you">
              <GoogleMark />
              Open Your YouTube
              <ArrowUpRight size={15} />
            </a>
          </section>
        </>
      )}
    </div>
  );
}
