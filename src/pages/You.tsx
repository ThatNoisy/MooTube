import {
  ArrowUpRight,
  Check,
  CircleUserRound,
  Clock3,
  ExternalLink,
  Heart,
  History as HistoryIcon,
  Info,
  ListMusic,
  ListVideo,
  LogOut,
} from 'lucide-react';
import { ContinueWatchingRow } from '../components/ContinueWatchingRow';
import { GoogleMark } from '../components/GoogleMark';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { PlaylistCard } from '../components/PlaylistCard';
import { ProfileAvatar } from '../components/ProfileAvatar';
import { YouImportManager } from '../components/YouImportManager';
import { useGoogle } from '../lib/google';
import { useLibrary, type ImportedPlaylist } from '../lib/library';
import { libraryHref } from '../lib/router';
import { notify } from '../lib/toast';

export function YouPage() {
  const { status, profile, token, openSetup, signOut } = useGoogle();
  const { library, removePlaylist } = useLibrary();

  const signedIn = status === 'signed-in' && Boolean(profile) && Boolean(token);

  const handleRemove = (playlist: ImportedPlaylist) => {
    removePlaylist(playlist.id);
    notify(`Removed “${playlist.title}” from your library`);
  };

  const libraryLinks = [
    {
      label: 'Watch Later',
      href: `#${libraryHref('watch-later')}`,
      icon: <Clock3 size={16} />,
      count: library.watchLater.length,
    },
    {
      label: 'Queue',
      href: `#${libraryHref('queue')}`,
      icon: <ListVideo size={16} />,
      count: library.queue.length,
    },
    {
      label: 'Liked',
      href: `#${libraryHref('liked')}`,
      icon: <Heart size={16} />,
      count: library.liked.length,
    },
    {
      label: 'History',
      href: `#${libraryHref('history')}`,
      icon: <HistoryIcon size={16} />,
      count: library.history.length,
    },
    {
      label: 'Playlists',
      href: '#/playlists',
      icon: <ListMusic size={16} />,
      count: library.playlists.length,
    },
  ];

  return (
    <div className="page you-page">
      <header className="page-head">
        <p className="page-eyebrow">
          <CircleUserRound size={15} />
          Your YouTube
        </p>
        <h1 className="page-title">
          Your YouTube, but <em>calmer</em>.
        </h1>
        <p className="page-sub">
          {signedIn && profile
            ? `Signed in as ${profile.title}. Pick playlists to bring into mootube, then keep watching here with your place saved.`
            : "Sign in with Google to import your YouTube playlists and keep watching in mootube's cleaner player. Watching without an account still works, exactly as before."}
        </p>
      </header>

      {signedIn && profile && token ? (
        <>
          <section className="account-panel" aria-label="Google account">
            <div className="account-panel-main">
              <ProfileAvatar profile={profile} size="lg" />
              <div className="account-panel-text">
                <p className="section-eyebrow">Google connected</p>
                <h2>{profile.title}</h2>
                <p>mootube reads your playlists through the official YouTube Data API.</p>
              </div>
            </div>
            <div className="account-panel-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}>
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          </section>

          <nav className="you-library-links" aria-label="Your library">
            {libraryLinks.map((link) => (
              <a key={link.label} className="you-lib-link" href={link.href}>
                <span className="you-lib-icon">{link.icon}</span>
                <span className="you-lib-label">{link.label}</span>
                <strong>{link.count}</strong>
              </a>
            ))}
          </nav>

          <ContinueWatchingRow limit={6} />
          <YouImportManager profile={profile} token={token} />
        </>
      ) : (
        <>
          <section className="google-card" aria-labelledby="you-google-title">
            <div className="google-card-top">
              <span className="google-card-mark">
                <GoogleMark className="gmark gmark-lg" />
              </span>
              <div>
                <p className="section-eyebrow">Optional · Google sign-in</p>
                <h2 id="you-google-title">Bring your YouTube playlists into mootube.</h2>
              </div>
            </div>

            <ul className="google-perks">
              <li>
                <Check size={15} />
                Import playlists you made on YouTube, including private ones you own.
              </li>
              <li>
                <Check size={15} />
                Bring in your Liked videos list — YouTube shares up to 5,000 recent likes.
              </li>
              <li>
                <Check size={15} />
                Continue watching here with resume points, queue, speed and focus mode.
              </li>
            </ul>

            <p className="google-note">
              <Info size={15} />
              <span>
                YouTube does not share Watch Later or watch history with apps. Those stay on
                YouTube; mootube remembers what you watch here, on this device.
              </span>
            </p>

            <div className="google-card-actions">
              <GoogleSignInButton
                className="btn btn-google btn-lg"
                label="Continue with Google"
                navigateOnSuccess={false}
              />
              <button type="button" className="btn btn-ghost" onClick={openSetup}>
                <ExternalLink size={15} />
                Google setup
              </button>
            </div>
            <p className="google-legal">
              mootube&apos;s playlist import asks Google only for read access to your YouTube account.
              Likes and comments need a separate permission that you grant from a video page. It
              never sees your Google password or Gmail. You choose each playlist before it is
              imported.
            </p>
          </section>

          <nav className="you-library-links" aria-label="Your library">
            {libraryLinks.map((link) => (
              <a key={link.label} className="you-lib-link" href={link.href}>
                <span className="you-lib-icon">{link.icon}</span>
                <span className="you-lib-label">{link.label}</span>
                <strong>{link.count}</strong>
              </a>
            ))}
          </nav>

          <ContinueWatchingRow limit={6} />

          {library.playlists.length > 0 ? (
            <section className="you-imported" aria-labelledby="you-imported-title">
              <header className="home-row-head">
                <div>
                  <p className="section-eyebrow">Saved in this browser</p>
                  <h2 id="you-imported-title">Your imported playlists</h2>
                </div>
                <a className="row-seeall" href="#/playlists">
                  See all <ArrowUpRight size={15} />
                </a>
              </header>
              <div className="playlist-grid">
                {library.playlists.slice(0, 3).map((playlist) => (
                  <PlaylistCard
                    key={playlist.id}
                    playlist={playlist}
                    removable
                    onRemove={handleRemove}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
