import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { GoogleModals } from './components/GoogleModals';
import { MooMark } from './components/MooIcons';
import { ShortcutsModal } from './components/ShortcutsModal';
import { MobileNav, Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { CustomizationProvider, useCustomization } from './lib/customization';
import { GoogleProvider } from './lib/google';
import { LibraryProvider } from './lib/library';
import { useRoute } from './lib/router';
import { AboutPage } from './pages/About';
import { DiscoverPage } from './pages/Discover';
import { HomePage } from './pages/Home';
import { LibraryPage } from './pages/Library';
import { PlaylistPage } from './pages/Playlist';
import { PlaylistsPage } from './pages/Playlists';
import { SearchPage } from './pages/Search';
import { StudioPage } from './pages/Studio';
import { SubscriptionsPage } from './pages/Subscriptions';
import { TrendingPage } from './pages/Trending';
import { WatchPage } from './pages/Watch';
import { YouPage } from './pages/You';

function AppInner() {
  const route = useRoute();
  const { settings } = useCustomization();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const openShortcuts = useCallback(() => setShortcutsOpen(true), []);
  const closeShortcuts = useCallback(() => setShortcutsOpen(false), []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.tick]);

  useEffect(() => {
    const onToast = (event: Event) => {
      const custom = event as CustomEvent<string>;
      if (!custom.detail) return;
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      setToast({ id: Date.now(), message: custom.detail });
      toastTimer.current = window.setTimeout(() => setToast(null), 2600);
    };

    window.addEventListener('mootube:toast', onToast as EventListener);
    return () => {
      window.removeEventListener('mootube:toast', onToast as EventListener);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (shortcutsOpen || document.body.classList.contains('modal-open')) return;

      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (typing) return;

      if (event.key === '/') {
        event.preventDefault();
        window.dispatchEvent(new Event('mootube:focus-search'));
      } else if (event.key === '?') {
        event.preventDefault();
        setShortcutsOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcutsOpen]);

  let page: ReactNode;
  if (route.view === 'watch' && route.videoId) {
    page = (
      <WatchPage
        key={`${route.videoId}:${route.playlistId ?? ''}:${route.tick}`}
        videoId={route.videoId}
        startAt={route.startAt}
        playlistId={route.playlistId}
      />
    );
  } else if (route.view === 'playlists') {
    page = <PlaylistsPage />;
  } else if (route.view === 'playlist' && route.playlistId) {
    page = <PlaylistPage key={route.playlistId} playlistId={route.playlistId} />;
  } else if (route.view === 'you') {
    page = <YouPage />;
  } else if (route.view === 'discover') {
    page = <DiscoverPage />;
  } else if (route.view === 'trending') {
    page = <TrendingPage />;
  } else if (route.view === 'subscriptions') {
    page = <SubscriptionsPage />;
  } else if (route.view === 'search') {
    page = <SearchPage key={route.query} query={route.query} />;
  } else if (route.view === 'library') {
    page = <LibraryPage key={route.tab} tab={route.tab} />;
  } else if (route.view === 'studio') {
    page = <StudioPage />;
  } else if (route.view === 'about') {
    page = <AboutPage />;
  } else {
    page = <HomePage />;
  }

  return (
    <div className="app">
      <div className="app-wallpaper" aria-hidden="true" />
      <Sidebar onOpenShortcuts={openShortcuts} />
      <div className="shell">
        <Topbar onOpenShortcuts={openShortcuts} />
        {page}
        {route.view !== 'watch' ? (
          <footer className="site-footer">
            <div className="footer-brand">
              <MooMark variant={settings.appIcon} size={32} />
              <span>MooTube</span>
            </div>
            <p className="footer-motto">
              A YouTube but <em>better</em> than those cows.
            </p>
            <p className="footer-fine">
              MooTube has no ads, trackers, or sponsored cards of its own. That will not change.
              Videos are embedded from YouTube, which may show its own ads inside the player. Some
              videos do not allow embedding. Optional Google sign-in uses the YouTube Data API to
              import playlists you choose. Likes and comments need a separate permission that you
              grant only when you choose. Not affiliated with YouTube.
            </p>
            <nav className="footer-links" aria-label="MooTube links">
              <a href="#/about">About MooTube &amp; no-ads promise</a>
              <a href="#/studio">Personalize MooTube</a>
              <a href="#/you">Your YouTube</a>
            </nav>
          </footer>
        ) : null}
      </div>
      <MobileNav />
      <ShortcutsModal open={shortcutsOpen} onClose={closeShortcuts} />
      <GoogleModals />
      {toast ? (
        <div key={toast.id} className="toast" role="status" aria-live="polite">
          <span className="toast-icon">
            <Check size={14} />
          </span>
          {toast.message}
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <CustomizationProvider>
      <GoogleProvider>
        <LibraryProvider>
          <AppInner />
        </LibraryProvider>
      </GoogleProvider>
    </CustomizationProvider>
  );
}
