import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  CircleUserRound,
  Clock3,
  Keyboard,
  ListMusic,
  ListVideo,
  LogOut,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useGoogle } from '../lib/google';
import { useRoute } from '../lib/router';
import { GoogleSignInButton } from './GoogleSignInButton';
import { ProfileAvatar } from './ProfileAvatar';

export function AccountButton({ onOpenShortcuts }: { onOpenShortcuts?: () => void }) {
  const { status, profile, signOut } = useGoogle();
  const route = useRoute();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const signedIn = status === 'signed-in' && Boolean(profile);

  useEffect(() => {
    setOpen(false);
  }, [route.tick]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="account-wrap" ref={wrapRef}>
      <button
        type="button"
        className="account-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={signedIn && profile ? `Google account: ${profile.title}` : 'Account menu'}
        onClick={() => setOpen((value) => !value)}
      >
        {signedIn && profile ? (
          <ProfileAvatar profile={profile} size="md" />
        ) : (
          <span className="account-avatar-guest">
            <UserRound size={17} />
          </span>
        )}
        <span className="account-label">{signedIn && profile ? profile.title : 'MooUser'}</span>
        <ChevronDown size={15} className="account-chev" />
      </button>

      {open ? (
        <div className="account-menu" role="menu" aria-label="Account">
          {signedIn && profile ? (
            <>
              <div className="account-menu-head">
                <ProfileAvatar profile={profile} size="md" />
                <div>
                  <strong>{profile.title}</strong>
                  <span>Google connected</span>
                </div>
              </div>
              <a
                role="menuitem"
                className="account-menu-item account-menu-studio"
                href="#/studio"
                onClick={close}
              >
                <Sparkles size={16} />
                Personalize MooTube
              </a>
              <a role="menuitem" className="account-menu-item" href="#/you" onClick={close}>
                <CircleUserRound size={16} />
                Your YouTube
              </a>
              <a role="menuitem" className="account-menu-item" href="#/playlists" onClick={close}>
                <ListMusic size={16} />
                Playlists
              </a>
              <a
                role="menuitem"
                className="account-menu-item"
                href="#/library?tab=watch-later"
                onClick={close}
              >
                <Clock3 size={16} />
                Watch Later
              </a>
              <a role="menuitem" className="account-menu-item" href="#/library?tab=queue" onClick={close}>
                <ListVideo size={16} />
                Queue
              </a>
              {onOpenShortcuts ? (
                <button
                  type="button"
                  role="menuitem"
                  className="account-menu-item"
                  onClick={() => {
                    close();
                    onOpenShortcuts();
                  }}
                >
                  <Keyboard size={16} />
                  Keyboard shortcuts
                </button>
              ) : null}
              <a role="menuitem" className="account-menu-item" href="#/about" onClick={close}>
                <ShieldCheck size={16} />
                About MooTube
              </a>
              <div className="account-menu-divider" />
              <button
                type="button"
                role="menuitem"
                className="account-menu-item is-danger"
                onClick={() => {
                  close();
                  signOut();
                }}
              >
                <LogOut size={16} />
                Sign out
              </button>
              <p className="account-menu-note">
                Imported playlists stay in this browser after you sign out.
              </p>
            </>
          ) : (
            <>
              <div className="account-menu-head">
                <span className="account-avatar-guest account-avatar-lg">
                  <UserRound size={19} />
                </span>
                <div>
                  <strong>Welcome to MooTube</strong>
                  <span>You&apos;re browsing as a guest</span>
                </div>
              </div>
              <p className="account-menu-note">
                Sign in with Google to import your YouTube playlists and liked videos. MooTube has no
                ads or trackers of its own — ever.
              </p>
              <div className="account-menu-cta" onClick={close}>
                <GoogleSignInButton className="btn btn-google account-signin" label="Sign in with Google" />
              </div>
              <a
                role="menuitem"
                className="account-menu-item account-menu-studio"
                href="#/studio"
                onClick={close}
              >
                <Sparkles size={16} />
                Personalize MooTube
              </a>
              <div className="account-menu-divider" />
              <a role="menuitem" className="account-menu-item" href="#/you" onClick={close}>
                <CircleUserRound size={16} />
                Your YouTube
              </a>
              <a role="menuitem" className="account-menu-item" href="#/playlists" onClick={close}>
                <ListMusic size={16} />
                Playlists
              </a>
              <a
                role="menuitem"
                className="account-menu-item"
                href="#/library?tab=watch-later"
                onClick={close}
              >
                <Clock3 size={16} />
                Watch Later
              </a>
              <a role="menuitem" className="account-menu-item" href="#/library?tab=queue" onClick={close}>
                <ListVideo size={16} />
                Queue
              </a>
              {onOpenShortcuts ? (
                <button
                  type="button"
                  role="menuitem"
                  className="account-menu-item"
                  onClick={() => {
                    close();
                    onOpenShortcuts();
                  }}
                >
                  <Keyboard size={16} />
                  Keyboard shortcuts
                </button>
              ) : null}
              <a role="menuitem" className="account-menu-item" href="#/about" onClick={close}>
                <ShieldCheck size={16} />
                About MooTube
              </a>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
