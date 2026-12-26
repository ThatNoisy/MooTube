import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Heart,
  Info,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { MooMark } from '../components/MooIcons';
import { useCustomization } from '../lib/customization';
import { MOOTUBE_NO_ADS_POLICY } from '../lib/noAdsPolicy';

export function AboutPage() {
  const { settings } = useCustomization();
  const policy = MOOTUBE_NO_ADS_POLICY;
  const youtube = policy.providers[0];

  return (
    <div className="page about-page">
      <header className="page-head about-head">
        <p className="page-eyebrow">
          <ShieldCheck size={15} />
          About MooTube
        </p>
        <h1 className="page-title">
          Built to <em>stay</em> ad-free.
        </h1>
        <p className="page-sub">
          MooTube is a calmer place to watch and discover videos. You can change almost everything
          about how it looks and plays. One thing never changes: MooTube has no ads of its own.
        </p>
      </header>

      <section className="about-promise" aria-labelledby="about-promise-title">
        <span className="about-promise-mark" aria-hidden="true">
          <MooMark variant={settings.appIcon} size={52} />
        </span>
        <div className="about-promise-body">
          <p className="section-eyebrow">The MooTube promise</p>
          <blockquote id="about-promise-title" className="about-promise-quote">
            “{policy.promise}”
          </blockquote>
          <p className="about-promise-cite">
            Permanent brand promise · kept in the code as <code>{policy.id}</code>
          </p>
        </div>
      </section>

      <div className="about-grid">
        <section className="about-card" aria-labelledby="about-never-title">
          <div className="about-card-head">
            <span className="about-card-icon" aria-hidden="true">
              <ShieldCheck size={18} />
            </span>
            <h2 id="about-never-title">What MooTube never does</h2>
          </div>
          <ul className="about-list">
            {policy.never.map((item) => (
              <li key={item}>
                <Check size={15} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="about-card" aria-labelledby="about-money-title">
          <div className="about-card-head">
            <span className="about-card-icon" aria-hidden="true">
              <Heart size={18} />
            </span>
            <h2 id="about-money-title">No ads, no paywall to watch</h2>
          </div>
          <ul className="about-list">
            {policy.monetization.map((item) => (
              <li key={item}>
                <Check size={15} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="about-provider" aria-labelledby="about-provider-title">
        <div className="about-card-head">
          <span className="about-card-icon" aria-hidden="true">
            <Info size={18} />
          </span>
          <div>
            <p className="section-eyebrow">Third-party video providers</p>
            <h2 id="about-provider-title">Where YouTube’s part begins</h2>
          </div>
        </div>
        <p className="about-provider-lead">
          MooTube plays YouTube videos inside the official YouTube player. YouTube runs that player,
          not MooTube. We say this plainly so nobody mistakes the promise for a claim about YouTube.
        </p>
        <div className="about-provider-card">
          <div className="about-provider-top">
            <span className="about-provider-name">{youtube.name}</span>
            <span className="about-provider-badge">
              <CircleAlert size={13} aria-hidden="true" />
              The provider controls playback
            </span>
          </div>
          <ul className="about-list">
            <li>
              <Check size={15} aria-hidden="true" />
              <span>
                <strong>Playback:</strong> {youtube.playback}
              </span>
            </li>
            <li>
              <Check size={15} aria-hidden="true" />
              <span>
                <strong>Ads:</strong> {youtube.adNotice}
              </span>
            </li>
            <li>
              <Check size={15} aria-hidden="true" />
              <span>
                <strong>Limits:</strong> {youtube.limits}
              </span>
            </li>
          </ul>
        </div>
        <p className="about-provider-foot">
          If MooTube adds other video sources, each one will get the same plain notice here and on
          the watch page. Sources with truly ad-free playback come first.
        </p>
        <div className="about-note">
          <Check size={15} aria-hidden="true" />
          <span>
            The promise covers MooTube’s own pages, menus, recommendations, Studio, and player
            controls. It never means that MooTube can block or remove a provider’s ads.
          </span>
        </div>
      </section>

      <div className="about-grid">
        <section className="about-card" aria-labelledby="about-private-title">
          <div className="about-card-head">
            <span className="about-card-icon" aria-hidden="true">
              <Lock size={18} />
            </span>
            <h2 id="about-private-title">Private by design</h2>
          </div>
          <ul className="about-list">
            {policy.privacy.map((item) => (
              <li key={item}>
                <Check size={15} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="about-card" aria-labelledby="about-yours-title">
          <div className="about-card-head">
            <span className="about-card-icon" aria-hidden="true">
              <Sparkles size={18} />
            </span>
            <h2 id="about-yours-title">Make it yours</h2>
          </div>
          <p className="about-card-text">
            MooTube is built to be customized: themes, wallpapers, icons, mascots, accent colors,
            layouts, fonts, navigation, and player controls. Save looks you like, then export them
            or share them with a friend.
          </p>
          <div className="about-actions">
            <a className="btn btn-lime btn-sm" href="#/studio">
              Open the Studio
              <ArrowUpRight size={15} />
            </a>
            <a className="btn btn-ghost btn-sm" href="#/">
              Back to Home
            </a>
          </div>
        </section>
      </div>

      <p className="about-footnote">
        <Info size={14} aria-hidden="true" />
        <span>
          The full policy lives in the project as <code>MOOTUBE_NO_ADS_POLICY.md</code>. Every build
          runs an automated check for ad SDKs, ad placements, and ad scripts. MooTube is not
          affiliated with YouTube.
        </span>
      </p>
    </div>
  );
}
