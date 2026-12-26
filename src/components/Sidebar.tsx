import { ArrowUpRight, ShieldCheck, Sparkles } from 'lucide-react';
import { orderedMobile, orderedNav, useCustomization, type NavId } from '../lib/customization';
import { useGoogle } from '../lib/google';
import { useLibrary } from '../lib/library';
import { useRoute, type Route } from '../lib/router';
import { Brand } from './Logo';
import { MascotArt } from './MooIcons';
import { NavIcon } from './NavIcons';
import { ProfileAvatar } from './ProfileAvatar';

function isNavActive(id: NavId, route: Route): boolean {
  switch (id) {
    case 'home':
      return route.view === 'home';
    case 'discover':
      return route.view === 'discover';
    case 'trending':
      return route.view === 'trending';
    case 'subscriptions':
      return route.view === 'subscriptions';
    case 'history':
      return route.view === 'library' && route.tab === 'history';
    case 'playlists':
      return route.view === 'playlists' || route.view === 'playlist';
    case 'liked':
      return route.view === 'library' && route.tab === 'liked';
    case 'watch-later':
      return route.view === 'library' && route.tab === 'watch-later';
    case 'queue':
      return route.view === 'library' && route.tab === 'queue';
    case 'you':
      return route.view === 'you';
    default:
      return false;
  }
}

export function Sidebar({ onOpenShortcuts }: { onOpenShortcuts: () => void }) {
  const route = useRoute();
  const { library } = useLibrary();
  const { status, profile } = useGoogle();
  const { settings } = useCustomization();

  const visible = orderedNav(settings);
  const mainLinks = visible.filter((item) => item.group === 'main');
  const quickLinks = visible.filter((item) => item.group === 'quick');

  const badgeFor = (id: NavId): number => {
    if (id === 'playlists') return library.playlists.length;
    if (id === 'watch-later') return library.watchLater.length;
    if (id === 'queue') return library.queue.length;
    return 0;
  };

  const signedIn = status === 'signed-in' && Boolean(profile);

  return (
    <aside className="sidebar" aria-label="Main navigation">
      <div className="sidebar-top">
        <Brand />
      </div>

      <nav className="side-nav" aria-label="Links">
        {mainLinks.map((item) => {
          const active = isNavActive(item.id, route);
          const count = badgeFor(item.id);
          return (
            <a
              key={item.id}
              href={item.href ?? '#/'}
              className={`side-link${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <NavIcon id={item.id} size={20} />
              <span>{item.label}</span>
              {count > 0 ? <span className="side-count">{count > 99 ? '99+' : count}</span> : null}
            </a>
          );
        })}
        {mainLinks.length === 0 ? (
          <p className="side-nav-empty">All links are hidden. Show some in Studio → Navigation.</p>
        ) : null}
      </nav>

      <a
        href="#/studio"
        className={`side-studio${route.view === 'studio' ? ' is-active' : ''}`}
        aria-current={route.view === 'studio' ? 'page' : undefined}
      >
        <span className="side-studio-icon">
          <Sparkles size={17} />
        </span>
        <span className="side-studio-copy">
          <strong>Personalize</strong>
          <small>Colors, wallpapers, icons & more</small>
        </span>
        <ArrowUpRight size={16} className="side-studio-arrow" />
      </a>

      <div className="sidebar-bottom">
        <div className="side-welcome">
          <div className="side-welcome-art">
            <MascotArt variant={settings.mascot} className="side-welcome-mascot" />
          </div>
          <div className="side-welcome-copy">
            <span>Welcome to</span>
            <strong>MooTube</strong>
            <em>Watch · Discover · Make it yours</em>
          </div>
          <a
            className="side-welcome-ad"
            href="#/about"
            title="About MooTube and the no-ads promise"
          >
            <ShieldCheck size={13} />
            No ads from MooTube. Ever.
          </a>
        </div>

        <div className="side-quick" aria-label="Your space">
          {quickLinks.map((item) => {
            const active = isNavActive(item.id, route);
            const count = badgeFor(item.id);
            if (item.id === 'shortcuts') {
              return (
                <button key={item.id} type="button" className="side-quick-link" onClick={onOpenShortcuts}>
                  <NavIcon id="shortcuts" size={15} />
                  <span>{item.label}</span>
                  <b>?</b>
                </button>
              );
            }
            return (
              <a
                key={item.id}
                href={item.href ?? '#/'}
                className={`side-quick-link${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {item.id === 'you' && signedIn && profile ? (
                  <ProfileAvatar profile={profile} size="sm" />
                ) : (
                  <NavIcon id={item.id} size={15} />
                )}
                <span title={item.label}>{item.id === 'you' ? 'YouTube' : item.label}</span>
                {count > 0 ? <b>{count > 99 ? '99+' : count}</b> : null}
              </a>
            );
          })}
        </div>

        <p className="side-motto">
          A YouTube but <em>better</em> than those cows.
        </p>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const route = useRoute();
  const { library } = useLibrary();
  const { status, profile } = useGoogle();
  const { settings } = useCustomization();

  const items = orderedMobile(settings);
  const badgeFor = (id: NavId): number => {
    if (id === 'playlists') return library.playlists.length;
    if (id === 'watch-later') return library.watchLater.length;
    if (id === 'queue') return library.queue.length;
    return 0;
  };
  const signedIn = status === 'signed-in' && Boolean(profile);

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {items.map((item) => {
        const active = isNavActive(item.id, route);
        const badge = badgeFor(item.id);
        const label = item.id === 'you' ? 'You' : item.label;
        return (
          <a
            key={item.id}
            href={item.href ?? '#/'}
            className={`bottom-link${active ? ' is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <span className="bottom-icon">
              {item.id === 'you' && signedIn && profile ? (
                <ProfileAvatar profile={profile} size="sm" />
              ) : (
                <NavIcon id={item.id} size={19} />
              )}
              {badge > 0 ? <span className="bottom-badge">{badge > 9 ? '9+' : badge}</span> : null}
            </span>
            <span>{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
