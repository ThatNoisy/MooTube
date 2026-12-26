import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bell,
  Check,
  Compass,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileJson,
  LayoutGrid,
  Lock,
  Monitor,
  Moon,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shuffle,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { Brand } from '../components/Logo';
import { appIconSvgString, ICON_VARIANTS, MascotArt, MooMark, type IconVariant } from '../components/MooIcons';
import { NavIcon, TopicIcon } from '../components/NavIcons';
import { Thumb } from '../components/Thumb';
import {
  ACCENT_SWATCHES,
  DENSITY_OPTIONS,
  FONT_OPTIONS,
  LAYOUT_OPTIONS,
  NAV_BY_ID,
  THEME_MODE_OPTIONS,
  THEME_PRESETS,
  TOPIC_BY_ID,
  WALLPAPERS,
  buildPalette,
  normalizeHex,
  orderedMobile,
  orderedNav,
  orderedTopics,
  useCustomization,
  type CustomizationSettings,
  type Density,
  type FontId,
  type LayoutStyle,
  type SavedTheme,
  type ThemeMode,
  type WallpaperId,
} from '../lib/customization';
import { useLibrary } from '../lib/library';
import { notify } from '../lib/toast';

type StudioTab = 'themes' | 'icons' | 'colors' | 'layout' | 'nav' | 'player' | 'backup';

const TABS: Array<{ id: StudioTab; label: string; icon: ReactNode }> = [
  { id: 'themes', label: 'Themes', icon: <Sparkles size={15} /> },
  { id: 'icons', label: 'Icons', icon: <Star size={15} /> },
  { id: 'colors', label: 'Colors & Background', icon: <Palette size={15} /> },
  { id: 'layout', label: 'Layout & Fonts', icon: <LayoutGrid size={15} /> },
  { id: 'nav', label: 'Navigation', icon: <Compass size={15} /> },
  { id: 'player', label: 'Player', icon: <Play size={15} /> },
  { id: 'backup', label: 'Import / Export', icon: <Download size={15} /> },
];

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const SEEK_OPTIONS = [5, 10, 15];

const PREVIEW_CARDS = [
  {
    id: 'fNk_zzaMoSs',
    title: 'Chill Vibes – Lo-Fi Hip Hop',
    channel: 'Lofi Girl',
    meta: '45M views',
    time: '12:34',
    color: '#a78bfa',
  },
  {
    id: '4t4AQ15yj1M',
    title: 'Minecraft Survival #1',
    channel: 'DreamBlocks',
    meta: '32M views',
    time: '20:12',
    color: '#34d399',
  },
  {
    id: 'aqz-KE-bpKQ',
    title: 'Big Buck Bunny',
    channel: 'Blender Studio',
    meta: '18M views',
    time: '10:34',
    color: '#f59e0b',
  },
];

const WALLPAPER_OPTIONS: Array<{
  id: WallpaperId;
  name: string;
  description: string;
  background: string;
  tone: 'dark' | 'light' | 'neutral';
}> = [
  { id: 'none', name: 'None', description: 'Plain theme background', background: 'none', tone: 'neutral' },
  ...WALLPAPERS,
  { id: 'custom', name: 'Your image', description: 'Upload a picture or use a link', background: 'none', tone: 'neutral' },
];

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const light = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) => light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (value: number) =>
    Math.round(value * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function randomAccent(): string {
  return hslToHex(Math.floor(Math.random() * 360), 66 + Math.floor(Math.random() * 20), 48 + Math.floor(Math.random() * 12));
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function downloadJson(data: unknown, filename: string) {
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  } catch {
    notify('Could not start the download in this browser.');
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  return false;
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('decode'));
      image.onload = () => {
        try {
          const maxWidth = 1600;
          const scale = Math.min(1, maxWidth / Math.max(1, image.naturalWidth));
          const width = Math.max(1, Math.round(image.naturalWidth * scale));
          const height = Math.max(1, Math.round(image.naturalHeight * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('canvas'));
            return;
          }
          ctx.fillStyle = '#0b0a14';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(image, 0, 0, width, height);
          let quality = 0.8;
          let dataUrl = canvas.toDataURL('image/jpeg', quality);
          while (dataUrl.length > 1_400_000 && quality > 0.4) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }
          if (dataUrl.length > 3_200_000) reject(new Error('large'));
          else resolve(dataUrl);
        } catch {
          reject(new Error('canvas'));
        }
      };
      image.src = String(reader.result ?? '');
    };
    reader.readAsDataURL(file);
  });
}

function formatSavedDate(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return 'Saved';
  }
}

/* ------------------------------------------------------------------ */
/* Reusable controls                                                   */
/* ------------------------------------------------------------------ */

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`ui-switch${checked ? ' is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

function ToggleRow({
  title,
  hint,
  checked,
  onChange,
  icon,
}: {
  title: string;
  hint?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  icon?: ReactNode;
}) {
  return (
    <div className="setting-row">
      <div className="setting-copy">
        {icon ? <span className="setting-icon">{icon}</span> : null}
        <div>
          <strong>{title}</strong>
          {hint ? <p>{hint}</p> : null}
        </div>
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

function SliderRow({
  title,
  hint,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
  ariaLabel,
}: {
  title: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  onChange: (next: number) => void;
  ariaLabel: string;
}) {
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div className="slider-row">
      <div className="slider-head">
        <div>
          <strong>{title}</strong>
          {hint ? <p>{hint}</p> : null}
        </div>
        <span className="slider-value">{display}</span>
      </div>
      <input
        type="range"
        className="range studio-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--fill': `${fill}%` } as CSSProperties}
        aria-label={ariaLabel}
      />
    </div>
  );
}

function SectionHead({
  eyebrow,
  title,
  text,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
}) {
  return (
    <div className="studio-section-head">
      {eyebrow ? <span>{eyebrow}</span> : null}
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Theme swatch                                                        */
/* ------------------------------------------------------------------ */

type SwatchSettings = Pick<
  CustomizationSettings,
  'themeMode' | 'accent' | 'wallpaper' | 'wallpaperDim' | 'appIcon' | 'layout'
>;

function SwatchArt({ settings }: { settings: SwatchSettings }) {
  const { resolvedTheme } = useCustomization();
  const light = settings.themeMode === 'system' ? resolvedTheme === 'light' : settings.themeMode === 'light';
  const wallpaper = WALLPAPERS.find((item) => item.id === settings.wallpaper);
  const background = settings.wallpaper === 'none' ? 'none' : wallpaper?.background ?? 'none';
  const pal = buildPalette(settings.accent);
  const dim = settings.wallpaperDim / 100;
  const alpha = light ? 0.68 + 0.32 * dim : dim;
  const iconUrl = `data:image/svg+xml,${encodeURIComponent(
    appIconSvgString(settings.appIcon, { accent: pal.accent, accentSoft: pal.faviconSoft, accentDeep: pal.faviconDeep }),
  )}`;
  const windowColor = light ? 'rgba(255,255,255,0.88)' : 'rgba(17,15,30,0.82)';
  const textColor = light ? '#211a3d' : '#f4f2ff';

  return (
    <div className="swatch-art" style={{ color: textColor }}>
      <div
        className="swatch-bg"
        style={{
          backgroundImage: background === 'none' ? undefined : background,
          backgroundColor: background === 'none' ? (light ? '#ebe5fb' : '#131120') : undefined,
        }}
      />
      <div
        className="swatch-scrim"
        style={{ background: light ? `rgba(246,243,255,${alpha})` : `rgba(8,7,15,${alpha})` }}
      />
      <div className="swatch-window" style={{ background: windowColor }}>
        <span className="sw-side">
          <img src={iconUrl} alt="" width={18} height={18} />
          <i style={{ background: pal.accent, width: '74%' }} />
          <i style={{ width: '58%' }} />
          <i style={{ width: '66%' }} />
        </span>
        <span className="sw-main">
          <span className="sw-search" />
          <span className="sw-pills">
            <b style={{ background: pal.gradient }} />
            <b />
            <b />
            <b />
          </span>
          <span className="sw-cards">
            <i />
            <i />
            <i />
          </span>
        </span>
      </div>
      <span className="swatch-tag">
        <b style={{ background: pal.accent }} />
        {settings.layout}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Live preview                                                        */
/* ------------------------------------------------------------------ */

function StudioPreview() {
  const { settings, resolvedTheme, themes, appliedThemeId } = useCustomization();
  const visible = orderedNav(settings);
  const mainLinks = visible.filter((item) => item.group === 'main').slice(0, 4);
  const phoneLinks = orderedMobile(settings);
  const topics = orderedTopics(settings).slice(0, 5);
  const player = settings.player;
  const wallpaper = WALLPAPERS.find((item) => item.id === settings.wallpaper);

  const appliedName =
    appliedThemeId === null
      ? null
      : appliedThemeId.startsWith('saved:')
        ? themes.find((theme) => `saved:${theme.id}` === appliedThemeId)?.name ?? null
        : THEME_PRESETS.find((preset) => preset.id === appliedThemeId)?.name ?? null;

  const iconMeta = ICON_VARIANTS.find((item) => item.id === settings.appIcon);
  const mascotMeta = ICON_VARIANTS.find((item) => item.id === settings.mascot);

  return (
    <aside className="studio-preview" aria-label="Live preview">
      <div className="studio-preview-head">
        <span className="sp-live">
          <i />
          Live preview
        </span>
        <span className="sp-mode">
          {resolvedTheme === 'light' ? <Sun size={13} /> : <Moon size={13} />}
          {settings.themeMode === 'system' ? `System · ${resolvedTheme}` : settings.themeMode}
        </span>
      </div>

      <div className="sp-bg">
        <div className="sp-bg-art" aria-hidden="true" />

        <div className="sp-browser">
          <div className="sp-browser-bar">
            <span className="sp-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="sp-url">mootube — your way</span>
          </div>
          <div className="sp-browser-body">
            <div className="sp-side">
              <div className="sp-brand">
                <MooMark variant={settings.appIcon} size={22} />
                <b>
                  Moo<span>Tube</span>
                </b>
              </div>
              <div className="sp-nav">
                {mainLinks.map((item, index) => (
                  <span key={item.id} className={`sp-nav-item${index === 0 ? ' is-active' : ''}`}>
                    <NavIcon id={item.id} size={11} />
                    {item.label}
                  </span>
                ))}
              </div>
              <div className="sp-side-mascot">
                <MascotArt variant={settings.mascot} />
              </div>
              <span className="sp-side-pill">
                <Sparkles size={10} />
                Make it yours
              </span>
            </div>

            <div className="sp-main">
              <div className="sp-top">
                <span className="sp-search">
                  <Search size={10} />
                  Search MooTube...
                </span>
                <span className="sp-top-icon">
                  <Bell size={10} />
                </span>
                <MooMark variant={settings.appIcon} size={17} />
              </div>
              <div className="sp-pills">
                {topics.map((topic, index) => (
                  <span key={topic.id} className={index === 0 ? 'is-active' : ''}>
                    {topic.label}
                  </span>
                ))}
              </div>
              <div className="sp-grid">
                {PREVIEW_CARDS.map((card) => (
                  <div key={card.id} className="sp-card">
                    <div className="sp-thumb">
                      <Thumb videoId={card.id} high={false} />
                      <span className="sp-card-play">
                        <Play size={9} fill="currentColor" strokeWidth={0} />
                      </span>
                      <span className="sp-time">{card.time}</span>
                    </div>
                    <div className="sp-card-info">
                      <span className="sp-avatar" style={{ background: card.color }}>
                        {card.channel.slice(0, 1)}
                      </span>
                      <span className="sp-lines">
                        <b>{card.title}</b>
                        <i>
                          {card.channel} · {card.meta}
                        </i>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="sp-player" aria-hidden="true">
                <span className="sp-progress">
                  <i />
                </span>
                <div className="sp-controls">
                  <span className="sp-cbtn sp-playbtn">
                    <Play size={9} fill="currentColor" strokeWidth={0} />
                  </span>
                  {player.show.skip ? (
                    <>
                      <span className="sp-cbtn">↺{player.seekSeconds}</span>
                      <span className="sp-cbtn">↻{player.seekSeconds}</span>
                    </>
                  ) : null}
                  {player.show.volume ? (
                    <span className="sp-cbtn">
                      <Volume2 size={9} />
                    </span>
                  ) : null}
                  {player.show.time ? <span className="sp-timecode">1:24 / 4:32</span> : null}
                  <span className="sp-cgap" />
                  {player.show.loop ? <span className="sp-cbtn">↻</span> : null}
                  {player.show.speed ? <span className="sp-cbtn">{player.defaultRate === 1 ? '1×' : `${player.defaultRate}×`}</span> : null}
                  {player.show.theater ? <span className="sp-cbtn sp-rect" /> : null}
                  {player.show.focus ? <span className="sp-cbtn sp-dot" /> : null}
                  <span className="sp-cbtn">⛶</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="sp-phone" aria-label="Phone preview">
          <div className="sp-phone-notch" />
          <div className="sp-phone-top">
            <MooMark variant={settings.appIcon} size={15} />
            <b>
              Moo<span>Tube</span>
            </b>
            <span className="sp-cgap" />
            <Search size={9} />
            <i className="sp-p-avatar" />
          </div>
          <div className="sp-phone-pills">
            {topics.slice(0, 3).map((topic, index) => (
              <span key={topic.id} className={index === 0 ? 'is-active' : ''}>
                {topic.label}
              </span>
            ))}
          </div>
          {PREVIEW_CARDS.slice(0, 2).map((card) => (
            <div key={card.id} className="sp-pcard">
              <div className="sp-thumb">
                <Thumb videoId={card.id} high={false} />
                <span className="sp-time">{card.time}</span>
              </div>
              <div className="sp-lines">
                <b>{card.title}</b>
                <i>
                  {card.channel} · {card.meta}
                </i>
              </div>
            </div>
          ))}
          <div className="sp-phone-nav">
            {phoneLinks.map((item, index) => (
              <span key={item.id} className={index === 0 ? 'is-active' : ''}>
                <NavIcon id={item.id} size={11} />
              </span>
            ))}
            <span className="sp-phone-studio">
              <Sparkles size={11} />
            </span>
          </div>
        </div>
      </div>

      <div className="studio-facts">
        <div>
          <span>Icon</span>
          <strong>{iconMeta?.label ?? 'Classic Moo'}</strong>
        </div>
        <div>
          <span>Mascot</span>
          <strong>{mascotMeta?.label ?? 'Classic Moo'}</strong>
        </div>
        <div>
          <span>Wallpaper</span>
          <strong>
            {settings.wallpaper === 'custom'
              ? settings.wallpaperImage
                ? 'Your image'
                : 'Your image (empty)'
              : wallpaper?.name ?? 'None'}
          </strong>
        </div>
        <div>
          <span>Active look</span>
          <strong>{appliedName ?? 'Custom mix'}</strong>
        </div>
      </div>
      <p className="studio-preview-note">
        Live preview. The real sidebar, player, cards and phone bar follow these choices as you click.
      </p>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Themes tab                                                          */
/* ------------------------------------------------------------------ */

function ThemesTab() {
  const { settings, themes, appliedThemeId, applyPreset, applySavedTheme, saveTheme, deleteTheme } =
    useCustomization();
  const [name, setName] = useState('');

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = saveTheme(name);
    if (saved) {
      setName('');
      notify(`Saved “${saved.name}” to Your themes`);
    }
  };

  const handleDelete = (theme: SavedTheme) => {
    deleteTheme(theme.id);
    notify(`Removed “${theme.name}”`);
  };

  const handleExportSaved = (theme: SavedTheme) => {
    downloadJson(
      {
        format: 'mootube-theme',
        version: 1,
        name: theme.name,
        exportedAt: new Date().toISOString(),
        settings: theme.settings,
      },
      `${slugify(theme.name) || 'mootube-theme'}.mootube-theme.json`,
    );
    notify(`Exported “${theme.name}”`);
  };

  return (
    <div className="studio-tab-body">
      <SectionHead
        eyebrow="Curated looks"
        title="Start with a theme, then make it yours."
        text="Every theme is a full look: color mode, accent, wallpaper, layout, density, font and mascot. Click one to apply it instantly."
      />

      <div className="preset-grid">
        {THEME_PRESETS.map((preset) => {
          const active = appliedThemeId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              className={`theme-card${active ? ' is-active' : ''}`}
              onClick={() => {
                applyPreset(preset.id);
                notify(`Applied “${preset.name}”`);
              }}
              aria-pressed={active}
            >
              <SwatchArt settings={preset.settings} />
              <span className="theme-card-body">
                <span className="theme-card-title">
                  <strong>{preset.name}</strong>
                  {active ? (
                    <span className="theme-active-badge">
                      <Check size={11} /> Active
                    </span>
                  ) : null}
                </span>
                <span className="theme-card-desc">{preset.description}</span>
              </span>
            </button>
          );
        })}
        <button
          type="button"
          className="theme-card theme-card-surprise"
          onClick={() => {
            const others = THEME_PRESETS.filter((preset) => preset.id !== appliedThemeId);
            const pick = others[Math.floor(Math.random() * others.length)] ?? THEME_PRESETS[0];
            applyPreset(pick.id);
            notify(`Surprise! “${pick.name}” is applied.`);
          }}
        >
          <span className="surprise-art">
            <Sparkles size={30} />
            <span>Roll a fresh look</span>
          </span>
          <span className="theme-card-body">
            <span className="theme-card-title">
              <strong>Surprise me</strong>
            </span>
            <span className="theme-card-desc">Pick a random curated theme. Save it if you love it.</span>
          </span>
        </button>
      </div>

      <SectionHead
        eyebrow="Your themes"
        title="Save your looks. Reuse them anytime."
        text="Saved themes live in this browser. Export one to share it with a friend, or open Import / Export for a full backup."
      />

      <form className="save-theme-form" onSubmit={handleSave}>
        <input
          type="text"
          className="studio-input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name this look, e.g. “Friday Night Neon”"
          maxLength={48}
          aria-label="Name for your saved theme"
        />
        <button type="submit" className="btn btn-lime">
          <Save size={15} />
          Save current look
        </button>
      </form>

      {themes.length === 0 ? (
        <div className="studio-empty">
          <span className="studio-empty-icon">
            <Sparkles size={20} />
          </span>
          <div>
            <strong>No saved themes yet</strong>
            <p>Tweak colors, icons or layout, then save the result here. Each card shows your active look at a glance.</p>
          </div>
        </div>
      ) : (
        <div className="saved-theme-grid">
          {themes.map((theme) => {
            const active = appliedThemeId === `saved:${theme.id}`;
            return (
              <div key={theme.id} className={`saved-theme-card${active ? ' is-active' : ''}`}>
                <SwatchArt settings={theme.settings} />
                <div className="saved-theme-body">
                  <div className="saved-theme-title">
                    <strong>{theme.name}</strong>
                    <span>{formatSavedDate(theme.createdAt)}</span>
                  </div>
                  <div className="saved-theme-actions">
                    <button
                      type="button"
                      className="btn btn-lime btn-sm"
                      onClick={() => {
                        applySavedTheme(theme.id);
                        notify(`Applied “${theme.name}”`);
                      }}
                    >
                      {active ? <Check size={13} /> : <Play size={13} fill="currentColor" strokeWidth={0} />}
                      {active ? 'Applied' : 'Apply'}
                    </button>
                    <button
                      type="button"
                      className="studio-icon-btn"
                      onClick={() => handleExportSaved(theme)}
                      aria-label={`Export ${theme.name}`}
                      title="Export theme"
                    >
                      <Download size={15} />
                    </button>
                    <button
                      type="button"
                      className="studio-icon-btn is-danger"
                      onClick={() => handleDelete(theme)}
                      aria-label={`Delete ${theme.name}`}
                      title="Delete theme"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="studio-tip">
        <Sparkles size={16} />
        <p>
          <strong>Tip:</strong> start from a preset, then change only what you want. Accent, wallpaper, icons and player
          controls all mix freely. Current accent: <code>{settings.accent}</code>.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Icons tab                                                           */
/* ------------------------------------------------------------------ */

function IconsTab() {
  const { settings, update } = useCustomization();

  const chooseIcon = (variant: IconVariant, label: string) => {
    update({ appIcon: variant });
    notify(`App icon set to ${label}`);
  };

  const chooseMascot = (variant: IconVariant, label: string) => {
    update({ mascot: variant });
    notify(`Mascot set to ${label}`);
  };

  return (
    <div className="studio-tab-body">
      <SectionHead
        eyebrow="App icon"
        title="Pick the face of your MooTube."
        text="The icon shows in the sidebar, phone header, browser tab and live preview. Pick from eight hand-drawn Moo moods."
      />
      <div className="icon-grid">
        {ICON_VARIANTS.map((variant) => {
          const active = settings.appIcon === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              className={`icon-choice${active ? ' is-active' : ''}`}
              onClick={() => chooseIcon(variant.id, variant.label)}
              aria-pressed={active}
            >
              <span className="icon-choice-art">
                <MooMark variant={variant.id} size={64} />
                {active ? (
                  <span className="choice-check">
                    <Check size={12} />
                  </span>
                ) : null}
              </span>
              <strong>{variant.label}</strong>
              <small>{variant.blurb}</small>
            </button>
          );
        })}
      </div>
      <p className="studio-note">
        Inside MooTube and in the browser tab, the icon changes right away. On a phone home screen, the launcher icon comes
        from the app build, so it stays the same until the mobile app is rebuilt.
      </p>

      <SectionHead
        eyebrow="Mascot"
        title="Choose your Studio sidekick."
        text="The mascot appears in the sidebar welcome card and in your Studio previews. Match your icon or mix it up."
      />
      <div className="mascot-toolbar">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            update({ mascot: settings.appIcon });
            notify('Mascot matched to your app icon');
          }}
        >
          <Sparkles size={14} />
          Match mascot to icon
        </button>
      </div>
      <div className="mascot-grid">
        {ICON_VARIANTS.map((variant) => {
          const active = settings.mascot === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              className={`mascot-choice${active ? ' is-active' : ''}`}
              onClick={() => chooseMascot(variant.id, variant.label)}
              aria-pressed={active}
              aria-label={`${variant.label} mascot`}
            >
              <span className="mascot-choice-art">
                <MascotArt variant={variant.id} />
                {active ? (
                  <span className="choice-check">
                    <Check size={12} />
                  </span>
                ) : null}
              </span>
              <span className="mascot-choice-label">
                <strong>{variant.label}</strong>
                <small>{ICON_VARIANTS.find((item) => item.id === variant.id)?.label === 'Classic Moo' ? 'Welcome home' : variant.blurb}</small>
              </span>
            </button>
          );
        })}
      </div>

      <SectionHead eyebrow="Brand preview" title="How your brand looks now." />
      <div className="brand-preview-row">
        <div className="brand-preview-card">
          <div className="studio-brand-lockup">
            <Brand />
          </div>
          <div className="brand-preview-apps">
            <MooMark variant={settings.appIcon} size={40} />
            <MooMark variant={settings.appIcon} size={28} />
            <MooMark variant={settings.appIcon} size={20} />
          </div>
        </div>
        <div className="brand-preview-mascot">
          <MascotArt variant={settings.mascot} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Colors & background tab                                             */
/* ------------------------------------------------------------------ */

function ColorsTab() {
  const { settings, resolvedTheme, update, setAccent } = useCustomization();
  const [hexInput, setHexInput] = useState(settings.accent);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHexInput(settings.accent);
  }, [settings.accent]);

  const applyHex = () => {
    const normalized = normalizeHex(hexInput);
    if (!normalized) {
      setHexInput(settings.accent);
      notify('Enter a hex color like #8b5cf6 (3 or 6 digits).');
      return;
    }
    setAccent(normalized);
  };

  const handleHexSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyHex();
  };

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Choose an image file (PNG, JPG, WebP or GIF).');
      return;
    }
    if (file.size > 12_000_000) {
      notify('That image is larger than 12 MB. Pick a smaller one or use an image link.');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await compressImage(file);
      update({
        wallpaper: 'custom',
        wallpaperImage: dataUrl,
        wallpaperDim: Math.max(settings.wallpaperDim, 18),
      });
      notify('Custom background added. Use Blur and Dim to fine-tune it.');
    } catch {
      notify('Could not read that image. Try a PNG or JPG file.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const applyImageUrl = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const raw = imageUrl.trim();
    if (!raw) {
      notify('Paste an image link first.');
      return;
    }
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        notify('Image links must start with https:// or http://');
        return;
      }
    } catch {
      notify('That does not look like a valid link.');
      return;
    }
    update({
      wallpaper: 'custom',
      wallpaperImage: raw,
      wallpaperDim: Math.max(settings.wallpaperDim, 18),
    });
    setImageUrl('');
    notify('Background image linked. It loads from that address.');
  };

  const activeWallpaper = WALLPAPER_OPTIONS.find((item) => item.id === settings.wallpaper) ?? WALLPAPER_OPTIONS[0];

  return (
    <div className="studio-tab-body">
      <SectionHead
        eyebrow="Appearance"
        title="Dark, light, or follow your device."
        text="Theme mode changes the whole app: cards, text, menus, inputs and the player. You can also schedule it by choosing System."
      />
      <div className="mode-grid">
        {THEME_MODE_OPTIONS.map((option) => {
          const active = settings.themeMode === option.id;
          const icon = option.id === 'dark' ? <Moon size={18} /> : option.id === 'light' ? <Sun size={18} /> : <Monitor size={18} />;
          return (
            <button
              key={option.id}
              type="button"
              className={`mode-card${active ? ' is-active' : ''}`}
              onClick={() => update({ themeMode: option.id as ThemeMode })}
              aria-pressed={active}
            >
              <span className="mode-icon">{icon}</span>
              <span>
                <strong>{option.name}</strong>
                <small>
                  {option.blurb}
                  {option.id === 'system' ? ` · now ${resolvedTheme}` : ''}
                </small>
              </span>
              {active ? (
                <span className="mode-check">
                  <Check size={13} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <SectionHead
        eyebrow="Accent color"
        title="Unlimited colors. One click re-colors everything."
        text="Buttons, active links, glows, progress bars, focus rings and icons all follow your accent. Pick a swatch, spin the wheel, or type any hex code."
      />
      <div className="accent-panel">
        <div className="accent-swatches" role="group" aria-label="Accent color presets">
          {ACCENT_SWATCHES.map((swatch) => {
            const active = settings.accent === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                className={`accent-swatch${active ? ' is-active' : ''}`}
                style={{ background: swatch.hex }}
                onClick={() => setAccent(swatch.hex)}
                aria-label={`${swatch.name} accent`}
                aria-pressed={active}
                title={`${swatch.name} · ${swatch.hex}`}
              >
                {active ? <Check size={15} /> : null}
              </button>
            );
          })}
        </div>
        <div className="accent-custom">
          <label className="accent-wheel" title="Open the color picker">
            <input
              type="color"
              value={settings.accent}
              onChange={(event) => setAccent(event.target.value)}
              aria-label="Pick any accent color"
            />
            <span className="accent-wheel-ring" style={{ background: settings.accent }}>
              <Plus size={16} />
            </span>
            <span className="accent-wheel-label">
              Any color
              <small>Color wheel</small>
            </span>
          </label>
          <form className="accent-hex-form" onSubmit={handleHexSubmit}>
            <span className="hex-preview" style={{ background: settings.accent }} aria-hidden="true" />
            <input
              type="text"
              className="studio-input hex-input"
              value={hexInput}
              onChange={(event) => setHexInput(event.target.value)}
              onBlur={applyHex}
              placeholder="#8b5cf6"
              maxLength={7}
              spellCheck={false}
              aria-label="Accent hex code"
            />
            <button type="submit" className="btn btn-ghost btn-sm">
              Apply
            </button>
          </form>
          <button
            type="button"
            className="btn btn-ghost btn-sm accent-random"
            onClick={() => {
              setAccent(randomAccent());
              notify('New random accent applied');
            }}
          >
            <Shuffle size={14} />
            Random
          </button>
        </div>
        <div className="accent-samples" aria-hidden="true">
          <span className="btn btn-lime btn-sm">Primary button</span>
          <span className="topic-pill is-active">
            <span className="topic-icon">
              <Sparkles size={13} />
            </span>
            Active pill
          </span>
          <span className="sample-link">Accent text</span>
          <span className="sample-progress">
            <i />
          </span>
        </div>
      </div>

      <SectionHead
        eyebrow="Background & wallpaper"
        title="Set the mood behind everything."
        text="Use a built-in wallpaper, upload your own picture, or paste an image link. Blur and dim keep text easy to read."
      />
      <div className="wallpaper-grid" role="group" aria-label="Wallpaper presets">
        {WALLPAPER_OPTIONS.map((wallpaper) => {
          const active = settings.wallpaper === wallpaper.id;
          const customImage = wallpaper.id === 'custom' && settings.wallpaperImage;
          return (
            <button
              key={wallpaper.id}
              type="button"
              className={`wallpaper-tile${active ? ' is-active' : ''}${wallpaper.id === 'custom' ? ' is-custom' : ''}`}
              onClick={() => {
                if (wallpaper.id === 'none') {
                  update({ wallpaper: 'none' });
                  return;
                }
                if (wallpaper.id === 'custom') {
                  if (!settings.wallpaperImage) {
                    update({ wallpaper: 'custom' });
                    notify('Choose an image below to finish your custom wallpaper.');
                    window.setTimeout(() => fileRef.current?.click(), 60);
                  } else {
                    update({ wallpaper: 'custom' });
                  }
                  return;
                }
                update({ wallpaper: wallpaper.id });
              }}
              aria-pressed={active}
              title={`${wallpaper.name} — ${wallpaper.description}`}
            >
              <span
                className="wallpaper-tile-art"
                style={
                  customImage
                    ? { backgroundImage: `url("${settings.wallpaperImage}")` }
                    : wallpaper.background === 'none'
                      ? undefined
                      : { backgroundImage: wallpaper.background }
                }
              >
                {wallpaper.id === 'none' ? (
                  <span className="wallpaper-none-mark">
                    <span />
                  </span>
                ) : null}
                {wallpaper.id === 'custom' && !customImage ? (
                  <span className="wallpaper-upload-mark">
                    <Upload size={16} />
                    Upload
                  </span>
                ) : null}
                {active ? (
                  <span className="wallpaper-check">
                    <Check size={12} />
                  </span>
                ) : null}
              </span>
              <span className="wallpaper-tile-name">{wallpaper.name}</span>
            </button>
          );
        })}
      </div>
      <p className="studio-note">
        Selected: <strong>{activeWallpaper.name}</strong> — {activeWallpaper.description}. Light mode washes the wallpaper
        into a soft pastel so dark text stays readable.
      </p>

      <div className="custom-bg-panel">
        <div className="custom-bg-col">
          <h3>Upload your own picture</h3>
          <p>PNG, JPG, WebP or GIF up to 12 MB. MooTube shrinks it on this device and saves it in your browser.</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="visually-hidden-input"
            onChange={(event) => void handleUpload(event.target.files?.[0] ?? null)}
          />
          <div className="custom-bg-actions">
            <button
              type="button"
              className="btn btn-lime btn-sm"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
            >
              <Upload size={14} />
              {uploading ? 'Preparing image…' : 'Choose image'}
            </button>
            {settings.wallpaperImage ? (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  update({ wallpaper: settings.wallpaper === 'custom' ? 'violet' : settings.wallpaper, wallpaperImage: '' });
                  notify('Custom background removed');
                }}
              >
                Remove image
              </button>
            ) : null}
          </div>
        </div>
        <div className="custom-bg-col">
          <h3>Use an image link</h3>
          <p>Paste a direct image address. Your browser loads it from that site each time MooTube opens.</p>
          <form className="image-url-form" onSubmit={applyImageUrl}>
            <input
              type="url"
              className="studio-input"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://example.com/wallpaper.jpg"
              aria-label="Image URL for background"
            />
            <button type="submit" className="btn btn-ghost btn-sm">
              Use link
            </button>
          </form>
        </div>
      </div>

      <div className="slider-stack">
        <SliderRow
          title="Background blur"
          hint="Softens the picture behind the app."
          value={settings.wallpaperBlur}
          min={0}
          max={24}
          display={`${settings.wallpaperBlur}px`}
          onChange={(value) => update({ wallpaperBlur: value })}
          ariaLabel="Background blur"
        />
        <SliderRow
          title="Background dim"
          hint="Adds a tint over the wallpaper to protect contrast. Higher means calmer and darker (or lighter in Light mode)."
          value={settings.wallpaperDim}
          min={0}
          max={90}
          display={`${settings.wallpaperDim}%`}
          onChange={(value) => update({ wallpaperDim: value })}
          ariaLabel="Background dim"
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Layout & fonts tab                                                  */
/* ------------------------------------------------------------------ */

function LayoutTab() {
  const { settings, update } = useCustomization();
  const [fontName, setFontName] = useState(settings.customFontName);
  const [fontUrl, setFontUrl] = useState(settings.customFontUrl);

  useEffect(() => {
    setFontName(settings.customFontName);
    setFontUrl(settings.customFontUrl);
  }, [settings.customFontName, settings.customFontUrl]);

  const previewWidth = Math.round(settings.thumbSize * 0.46);

  const applyCustomFont = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const url = fontUrl.trim();
    if (url && !/^https:\/\//i.test(url)) {
      notify('Font URL must start with https://');
      return;
    }
    update({ font: 'custom', customFontName: fontName.trim(), customFontUrl: url });
    notify('Custom font applied. If it does not show, check the font name or URL.');
  };

  return (
    <div className="studio-tab-body">
      <SectionHead
        eyebrow="Layout style"
        title="Modern, compact, or minimal."
        text="Change the shape of the whole app without touching your colors or icons. Combine any layout with any density."
      />
      <div className="layout-grid">
        {LAYOUT_OPTIONS.map((option) => {
          const active = settings.layout === option.id;
          return (
            <button
              key={option.id}
              type="button"
              className={`layout-card${active ? ' is-active' : ''}`}
              onClick={() => update({ layout: option.id as LayoutStyle })}
              aria-pressed={active}
            >
              <span className={`layout-sketch sketch-${option.id}`} aria-hidden="true">
                <i />
                <b />
                <b />
                <b />
                <em />
              </span>
              <span className="layout-card-copy">
                <strong>{option.name}</strong>
                <small>{option.blurb}</small>
              </span>
              {active ? (
                <span className="choice-check">
                  <Check size={12} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <SectionHead
        eyebrow="Video thumbnails"
        title="Make the cards fit your screen."
        text="Slide from small thumbnails (more videos per row) to large thumbnails (bigger artwork). Cards wrap automatically on every screen size."
      />
      <div className="thumb-size-panel">
        <SliderRow
          title="Thumbnail size"
          hint="Also scales the Up Next thumbnails on the watch page."
          value={settings.thumbSize}
          min={210}
          max={380}
          step={10}
          display={`${settings.thumbSize}px min width`}
          onChange={(value) => update({ thumbSize: value })}
          ariaLabel="Video thumbnail size"
        />
        <div className="thumb-size-preview" aria-hidden="true">
          {PREVIEW_CARDS.slice(0, 3).map((card) => (
            <div key={card.id} className="thumb-size-sample" style={{ width: previewWidth }}>
              <div className="thumb-size-image">
                <Thumb videoId={card.id} high={false} />
              </div>
              <b>{card.title}</b>
              <i>{card.channel}</i>
            </div>
          ))}
        </div>
        <div className="thumb-scale-labels">
          <span>Small · more per row</span>
          <span>Large · more detail</span>
        </div>
      </div>

      <SectionHead
        eyebrow="Interface density"
        title="Cozy, compact, or roomy."
        text="Density adjusts spacing: sidebar links, page padding, row gaps and card padding. Layout changes card style; density changes breathing room."
      />
      <div className="segmented-row" role="group" aria-label="Interface density">
        {DENSITY_OPTIONS.map((option) => {
          const active = settings.density === option.id;
          return (
            <button
              key={option.id}
              type="button"
              className={`segmented-btn${active ? ' is-active' : ''}`}
              onClick={() => update({ density: option.id as Density })}
              aria-pressed={active}
            >
              <strong>{option.name}</strong>
              <small>{option.blurb}</small>
            </button>
          );
        })}
      </div>

      <SectionHead
        eyebrow="Typography"
        title="Pick a font that feels like you."
        text="Six built-in typefaces, your device font, or bring your own. The font applies to the whole interface."
      />
      <div className="font-grid">
        {FONT_OPTIONS.map((font) => {
          const active = settings.font === font.id;
          return (
            <button
              key={font.id}
              type="button"
              className={`font-card${active ? ' is-active' : ''}`}
              onClick={() => update({ font: font.id as FontId })}
              aria-pressed={active}
            >
              <span
                className="font-sample"
                style={{ fontFamily: font.id === 'serif' ? font.display : font.stack }}
              >
                Aa
              </span>
              <span className="font-card-copy">
                <strong style={{ fontFamily: font.id === 'serif' ? font.display : font.stack }}>{font.name}</strong>
                <small>{font.blurb}</small>
              </span>
              {active ? (
                <span className="choice-check">
                  <Check size={12} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {settings.font === 'custom' ? (
        <form className="custom-font-panel" onSubmit={applyCustomFont}>
          <h3>Bring your own font</h3>
          <div className="custom-font-fields">
            <label>
              <span>Font family name</span>
              <input
                type="text"
                className="studio-input"
                value={fontName}
                onChange={(event) => setFontName(event.target.value)}
                placeholder="e.g. Satoshi or Space Grotesk"
                maxLength={60}
              />
            </label>
            <label>
              <span>Font file or Google Fonts CSS link (https)</span>
              <input
                type="url"
                className="studio-input"
                value={fontUrl}
                onChange={(event) => setFontUrl(event.target.value)}
                placeholder="https://fonts.googleapis.com/css2?family=..."
                maxLength={600}
              />
            </label>
          </div>
          <div className="custom-font-actions">
            <button type="submit" className="btn btn-lime btn-sm">
              Apply custom font
            </button>
            <span>
              Use a Google Fonts CSS link (family name must match) or a direct .woff2 / .ttf file. Fonts load from the web
              address you enter, so only use links you trust.
            </span>
          </div>
        </form>
      ) : null}

      <SectionHead eyebrow="Motion" title="Calm the animations." />
      <ToggleRow
        title="Reduce motion"
        hint="Shortens and disables hover lifts, pulses and transitions across MooTube."
        checked={settings.reduceMotion}
        onChange={(value) => update({ reduceMotion: value })}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation tab                                                      */
/* ------------------------------------------------------------------ */

function NavTab() {
  const { settings, update } = useCustomization();
  const visible = orderedNav(settings);
  const hiddenNav = new Set(settings.hiddenNav);
  const hiddenTopics = new Set(settings.hiddenTopics);
  const phoneLinks = orderedMobile(settings);

  const togglePhone = (id: (typeof settings.mobileOrder)[number]) => {
    if (id === 'home') return;
    const chosen = settings.mobileOrder.filter((item) => NAV_BY_ID[item].mobile && !hiddenNav.has(item));
    if (chosen.includes(id)) {
      update({ mobileOrder: chosen.filter((item) => item !== id) });
      return;
    }
    if (chosen.length >= 5) {
      notify('The phone bar holds 5 links. Remove one first.');
      return;
    }
    update({ mobileOrder: [...chosen, id] });
  };

  const moveNav = (id: (typeof settings.navOrder)[number], direction: -1 | 1) => {
    if (NAV_BY_ID[id].locked) return;
    const next = [...settings.navOrder];
    const index = next.indexOf(id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= next.length) return;
    if (next[target] === 'home') return;
    [next[index], next[target]] = [next[target], next[index]];
    update({ navOrder: next });
  };

  const toggleNav = (id: (typeof settings.navOrder)[number]) => {
    if (NAV_BY_ID[id].locked) {
      notify('Home always stays on so you can find your way back.');
      return;
    }
    const nextHidden = hiddenNav.has(id)
      ? settings.hiddenNav.filter((item) => item !== id)
      : [...settings.hiddenNav, id];
    update({ hiddenNav: nextHidden });
  };

  const moveTopic = (id: (typeof settings.topicOrder)[number], direction: -1 | 1) => {
    if (id === 'all') return;
    const next = [...settings.topicOrder];
    const index = next.indexOf(id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= next.length) return;
    if (next[target] === 'all') return;
    [next[index], next[target]] = [next[target], next[index]];
    update({ topicOrder: next });
  };

  const toggleTopic = (id: (typeof settings.topicOrder)[number]) => {
    if (id === 'all') {
      notify('“All” always stays visible.');
      return;
    }
    const nextHidden = hiddenTopics.has(id)
      ? settings.hiddenTopics.filter((item) => item !== id)
      : [...settings.hiddenTopics, id];
    update({ hiddenTopics: nextHidden });
  };

  return (
    <div className="studio-tab-body">
      <SectionHead
        eyebrow="Sidebar & phone bar"
        title="Put the links you use first."
        text="Reorder sidebar links with the arrows and hide what you never use. Then pick up to five links for your phone's bottom bar. Home always stays on and first."
      />

      <div className="phone-bar-preview" aria-label="Phone bar preview">
        <span className="phone-bar-preview-label">Phone bar preview</span>
        <div className="phone-bar-preview-items">
          {phoneLinks.length > 0 ? (
            phoneLinks.map((item, index) => (
              <span key={item.id} className={index === 0 ? 'is-active' : ''}>
                <NavIcon id={item.id} size={15} />
                <small>{item.label}</small>
              </span>
            ))
          ) : (
            <span>
              <NavIcon id="home" size={15} />
              <small>Home</small>
            </span>
          )}
          <span className="phone-bar-preview-studio">
            <Sparkles size={15} />
            <small>Studio</small>
          </span>
        </div>
      </div>

      <div className="phone-picker" role="group" aria-label="Choose phone bar links">
        <span className="phone-picker-label">Phone bar links. Tap to add or remove a link (up to 5, Home is always first).</span>
        {visible
          .filter((item) => item.mobile)
          .map((item) => {
            const on = phoneLinks.some((link) => link.id === item.id);
            const locked = item.id === 'home';
            return (
              <button
                key={item.id}
                type="button"
                className={`phone-pick${on ? ' is-on' : ''}`}
                onClick={() => togglePhone(item.id)}
                disabled={locked}
                aria-pressed={on}
                title={locked ? 'Home always stays first in the phone bar' : on ? 'Remove from phone bar' : 'Add to phone bar'}
              >
                <NavIcon id={item.id} size={13} />
                {item.id === 'you' ? 'You' : item.label}
              </button>
            );
          })}
      </div>

      <div className="reorder-list">
        {settings.navOrder.map((id, index) => {
          const item = NAV_BY_ID[id];
          const hidden = hiddenNav.has(id);
          return (
            <div key={id} className={`reorder-row${hidden ? ' is-hidden' : ''}`}>
              <span className="reorder-icon">
                <NavIcon id={id} size={17} />
              </span>
              <span className="reorder-copy">
                <strong>{item.label}</strong>
                <small>
                  {item.locked ? 'Always visible' : item.group === 'main' ? 'Sidebar link' : 'Quick link'} · {item.desc}
                </small>
              </span>
              <span className={`reorder-tag${item.group === 'quick' ? ' is-quick' : ''}`}>
                {item.locked ? 'Locked' : item.group === 'main' ? 'Sidebar' : 'Quick'}
              </span>
              <span className="reorder-actions">
                <button
                  type="button"
                  className="studio-icon-btn"
                  onClick={() => moveNav(id, -1)}
                  disabled={item.locked || index <= 1}
                  aria-label={`Move ${item.label} up`}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  className="studio-icon-btn"
                  onClick={() => moveNav(id, 1)}
                  disabled={item.locked || index >= settings.navOrder.length - 1}
                  aria-label={`Move ${item.label} down`}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  className={`studio-icon-btn${hidden ? ' is-off' : ''}`}
                  onClick={() => toggleNav(id)}
                  disabled={item.locked}
                  aria-label={hidden ? `Show ${item.label}` : `Hide ${item.label}`}
                  title={item.locked ? 'Home always stays visible' : hidden ? 'Show link' : 'Hide link'}
                >
                  {item.locked ? <Lock size={14} /> : hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </span>
            </div>
          );
        })}
      </div>

      <SectionHead
        eyebrow="Categories & topics"
        title="Order your Home topics and Explore filters."
        text="These chips sit at the top of Home and Explore. Reorder them or hide the ones you do not use. Category names stay the same; every category still works on Discover."
      />
      <div className="reorder-list">
        {settings.topicOrder.map((id, index) => {
          const item = TOPIC_BY_ID[id];
          const hidden = hiddenTopics.has(id);
          const locked = id === 'all';
          return (
            <div key={id} className={`reorder-row${hidden ? ' is-hidden' : ''}`}>
              <span className="reorder-icon">
                <TopicIcon id={id} size={16} />
              </span>
              <span className="reorder-copy">
                <strong>{item.label}</strong>
                <small>
                  {locked
                    ? 'Always first on Home'
                    : item.kind === 'category'
                      ? 'Category · shows on Home and Explore'
                      : 'Topic · shows on Home'}
                </small>
              </span>
              <span className={`reorder-tag${item.kind === 'extra' ? ' is-quick' : ''}`}>
                {item.kind === 'category' ? 'Category' : 'Topic'}
              </span>
              <span className="reorder-actions">
                <button
                  type="button"
                  className="studio-icon-btn"
                  onClick={() => moveTopic(id, -1)}
                  disabled={locked || index <= 1}
                  aria-label={`Move ${item.label} up`}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  className="studio-icon-btn"
                  onClick={() => moveTopic(id, 1)}
                  disabled={locked || index >= settings.topicOrder.length - 1}
                  aria-label={`Move ${item.label} down`}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  className={`studio-icon-btn${hidden ? ' is-off' : ''}`}
                  onClick={() => toggleTopic(id)}
                  disabled={locked}
                  aria-label={hidden ? `Show ${item.label}` : `Hide ${item.label}`}
                >
                  {locked ? <Lock size={14} /> : hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Player tab                                                          */
/* ------------------------------------------------------------------ */

function PlayerTab() {
  const { settings, updatePlayer } = useCustomization();
  const { library, setAutoplay } = useLibrary();
  const player = settings.player;
  const show = player.show;

  const resetPlayer = () => {
    updatePlayer({
      autoplayNext: true,
      defaultVolume: 80,
      startMuted: false,
      defaultRate: 1,
      loopByDefault: false,
      keyboardShortcuts: true,
      seekSeconds: 10,
      ambientGlow: true,
      showRail: true,
      show: { skip: true, volume: true, time: true, loop: true, speed: true, theater: true, focus: true },
    });
    setAutoplay(true);
    notify('Player settings reset to defaults');
  };

  return (
    <div className="studio-tab-body">
      <SectionHead
        eyebrow="Player behavior"
        title="Choose how your player acts."
        text="These defaults apply to every video you open. You can still change speed, loop or volume during playback, and your last choice is remembered."
      />

      <div className="settings-card">
        <ToggleRow
          title="Autoplay next video"
          hint="When a video ends, play the next item from your queue, playlist or suggestions."
          checked={library.autoplay}
          onChange={(next) => {
            setAutoplay(next);
            updatePlayer({ autoplayNext: next });
            notify(next ? 'Autoplay is on' : 'Autoplay is off');
          }}
        />
        <ToggleRow
          title="Loop by default"
          hint="Each newly opened video repeats until you turn loop off."
          checked={player.loopByDefault}
          onChange={(next) => updatePlayer({ loopByDefault: next })}
        />
        <ToggleRow
          title="Start muted"
          hint="Videos open with sound off. Press M or use the volume button to unmute."
          checked={player.startMuted}
          onChange={(next) => updatePlayer({ startMuted: next })}
        />
        <ToggleRow
          title="Show side rail on watch page"
          hint="Turn off the Up Next, queue and playlist rail for a wider player. Suggestions still show on the page when you scroll."
          checked={player.showRail}
          onChange={(next) => updatePlayer({ showRail: next })}
        />
        <ToggleRow
          title="Ambient glow behind player"
          hint="Soft colored light that follows the current video."
          checked={player.ambientGlow}
          onChange={(next) => updatePlayer({ ambientGlow: next })}
        />
        <ToggleRow
          title="Keyboard shortcuts"
          hint="Space / K play, arrows and J / L seek, M mute, F fullscreen, T theater, Z focus, N next."
          checked={player.keyboardShortcuts}
          onChange={(next) => updatePlayer({ keyboardShortcuts: next })}
        />
      </div>

      <div className="player-defaults-grid">
        <div className="default-card">
          <h3>Default playback speed</h3>
          <p>New videos start at this speed.</p>
          <div className="chip-row" role="group" aria-label="Default playback speed">
            {SPEEDS.map((speed) => (
              <button
                key={speed}
                type="button"
                className={`speed-chip${player.defaultRate === speed ? ' is-active' : ''}`}
                onClick={() => updatePlayer({ defaultRate: speed })}
                aria-pressed={player.defaultRate === speed}
              >
                {speed === 1 ? 'Normal' : `${speed}×`}
              </button>
            ))}
          </div>
        </div>
        <div className="default-card">
          <h3>Default volume</h3>
          <p>Applied when a new player loads.</p>
          <div className="volume-control-row">
            <Volume2 size={17} />
            <input
              type="range"
              className="range studio-range"
              min={0}
              max={100}
              step={1}
              value={player.defaultVolume}
              onChange={(event) => updatePlayer({ defaultVolume: Number(event.target.value) })}
              style={{ '--fill': `${player.defaultVolume}%` } as CSSProperties}
              aria-label="Default player volume"
            />
            <span className="slider-value">{player.defaultVolume}%</span>
          </div>
        </div>
        <div className="default-card">
          <h3>Skip step</h3>
          <p>How far the skip buttons and J / L keys jump.</p>
          <div className="chip-row" role="group" aria-label="Skip step in seconds">
            {SEEK_OPTIONS.map((seconds) => (
              <button
                key={seconds}
                type="button"
                className={`speed-chip${player.seekSeconds === seconds ? ' is-active' : ''}`}
                onClick={() => updatePlayer({ seekSeconds: seconds })}
                aria-pressed={player.seekSeconds === seconds}
              >
                {seconds} seconds
              </button>
            ))}
          </div>
        </div>
      </div>

      <SectionHead
        eyebrow="Player controls"
        title="Show only the buttons you need."
        text="Pick which buttons appear on the player bar. The play button, seek bar and fullscreen always stay available."
      />
      <div className="control-toggle-grid">
        <ToggleRow
          title="Skip back / forward"
          hint={`Jump ${player.seekSeconds} seconds`}
          checked={show.skip}
          onChange={(next) => updatePlayer({ show: { skip: next } })}
        />
        <ToggleRow
          title="Volume slider"
          hint="Mute button and volume bar"
          checked={show.volume}
          onChange={(next) => updatePlayer({ show: { volume: next } })}
        />
        <ToggleRow
          title="Time readout"
          hint="Current time and total length"
          checked={show.time}
          onChange={(next) => updatePlayer({ show: { time: next } })}
        />
        <ToggleRow
          title="Loop button"
          hint="Repeat the current video"
          checked={show.loop}
          onChange={(next) => updatePlayer({ show: { loop: next } })}
        />
        <ToggleRow
          title="Speed menu"
          hint="0.5× to 2× playback"
          checked={show.speed}
          onChange={(next) => updatePlayer({ show: { speed: next } })}
        />
        <ToggleRow
          title="Theater button"
          hint="Wide cinema layout"
          checked={show.theater}
          onChange={(next) => updatePlayer({ show: { theater: next } })}
        />
        <ToggleRow
          title="Focus button"
          hint="Hide everything but the video"
          checked={show.focus}
          onChange={(next) => updatePlayer({ show: { focus: next } })}
        />
        <div className="setting-row is-locked">
          <div className="setting-copy">
            <div>
              <strong>Play, seek bar & fullscreen</strong>
              <p>Always available so you never get stuck.</p>
            </div>
          </div>
          <span className="locked-pill">
            <Lock size={12} /> Always on
          </span>
        </div>
      </div>

      <div className="studio-tab-footer">
        <button type="button" className="btn btn-ghost btn-sm" onClick={resetPlayer}>
          <RotateCcw size={14} />
          Reset player settings
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Backup tab                                                          */
/* ------------------------------------------------------------------ */

function BackupTab() {
  const { settings, themes, appliedThemeId, exportTheme, exportBackup, importData, shareTheme, resetAll } =
    useCustomization();
  const { setAutoplay } = useLibrary();
  const [shareName, setShareName] = useState('My MooTube look');
  const [copied, setCopied] = useState(false);
  const [paste, setPaste] = useState('');
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const appliedName =
    appliedThemeId === null
      ? null
      : appliedThemeId.startsWith('saved:')
        ? themes.find((theme) => `saved:${theme.id}` === appliedThemeId)?.name ?? null
        : THEME_PRESETS.find((preset) => preset.id === appliedThemeId)?.name ?? null;

  const displayName = appliedName ?? (shareName.trim() || 'My MooTube look');

  const handleDownloadTheme = () => {
    downloadJson(exportTheme(shareName), `${slugify(shareName) || 'mootube'}-theme.json`);
    notify('Theme file downloaded');
  };

  const handleShare = async () => {
    const code = shareTheme(shareName);
    if (!code) {
      notify('Could not create a share code.');
      return;
    }
    const ok = await copyText(code);
    if (ok) {
      setCopied(true);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
      notify('Share code copied. Paste it into Import on another device.');
    } else {
      notify('Clipboard is blocked here. Use “Download theme” instead.');
    }
  };

  const handleDownloadBackup = () => {
    downloadJson(exportBackup(), 'mootube-backup.json');
    notify(`Backup downloaded with ${themes.length} saved ${themes.length === 1 ? 'theme' : 'themes'}`);
  };

  const runImport = (text: string) => {
    const response = importData(text);
    setResult({ ok: response.ok, message: response.message });
    if (response.ok) {
      notify(response.message);
      setPaste('');
      if (response.kind === 'backup') setAutoplay(settings.player.autoplayNext);
      if (fileRef.current) fileRef.current.value = '';
    } else {
      notify(response.message);
    }
  };

  const handleFile = (file: File | null) => {
    if (!file) return;
    if (file.size > 3_000_000) {
      setResult({ ok: false, message: 'That file is larger than 3 MB. Theme files are usually just a few KB.' });
      notify('That file is too large for a theme or backup.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => runImport(String(reader.result ?? ''));
    reader.onerror = () => {
      setResult({ ok: false, message: 'Could not read that file. Try again.' });
    };
    reader.readAsText(file);
  };

  const handlePasteImport = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!paste.trim()) {
      setResult({ ok: false, message: 'Paste a theme JSON or MOOTUBE share code first.' });
      return;
    }
    runImport(paste);
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 5000);
      return;
    }
    resetAll();
    setAutoplay(true);
    setConfirmReset(false);
    setResult({ ok: true, message: 'Everything is back to the default MooTube look.' });
    notify('MooTube reset to its default look');
  };

  return (
    <div className="studio-tab-body">
      <SectionHead
        eyebrow="Share & back up"
        title="Take your look anywhere."
        text="Download a theme file, copy a share code, or export a full backup with your saved themes. Import it on any browser or device."
      />

      <div className="backup-grid">
        <div className="backup-card">
          <span className="backup-icon">
            <Download size={18} />
          </span>
          <h3>Export current theme</h3>
          <p>One look as a small JSON file: colors, wallpaper, icons, layout, fonts and player setup. Perfect for sharing.</p>
          <label className="share-name-field">
            <span>Theme name</span>
            <input
              type="text"
              className="studio-input"
              value={shareName}
              onChange={(event) => setShareName(event.target.value)}
              placeholder="My MooTube look"
              maxLength={48}
            />
          </label>
          <div className="backup-actions">
            <button type="button" className="btn btn-lime btn-sm" onClick={handleDownloadTheme}>
              <Download size={14} />
              Download theme
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void handleShare()}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy share code'}
            </button>
          </div>
        </div>

        <div className="backup-card">
          <span className="backup-icon">
            <FileJson size={18} />
          </span>
          <h3>Full backup</h3>
          <p>
            Everything: your current settings plus all {themes.length} saved {themes.length === 1 ? 'theme' : 'themes'}.
            Restore it later on this device or a new one.
          </p>
          <ul className="backup-list">
            <li>Appearance, wallpaper & icons</li>
            <li>Layout, fonts & navigation</li>
            <li>Player controls & defaults</li>
          </ul>
          <div className="backup-actions">
            <button type="button" className="btn btn-lime btn-sm" onClick={handleDownloadBackup}>
              <Download size={14} />
              Download backup
            </button>
          </div>
        </div>

        <div className="backup-card backup-card-wide">
          <span className="backup-icon">
            <Upload size={18} />
          </span>
          <h3>Import a theme or backup</h3>
          <p>Choose a MooTube JSON file, or paste a theme file / MOOTUBE share code below. A theme replaces your current look. A backup restores your look and adds its saved themes.</p>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json,text/plain"
            className="visually-hidden-input"
            onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
          />
          <div className="import-file-row">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}>
              <FileJson size={14} />
              Choose theme file
            </button>
            <span>or paste below</span>
          </div>
          <form className="import-form" onSubmit={handlePasteImport}>
            <textarea
              className="studio-textarea"
              value={paste}
              onChange={(event) => setPaste(event.target.value)}
              placeholder='{ "format": "mootube-theme", ... }  or  MOOTUBE:eyJmb3JtYXQiOi...'
              rows={4}
              spellCheck={false}
              aria-label="Paste theme JSON or share code"
            />
            <button type="submit" className="btn btn-lime btn-sm">
              <Upload size={14} />
              Import & apply
            </button>
          </form>
          {result ? (
            <p className={`import-result${result.ok ? ' is-ok' : ' is-error'}`} role="status">
              {result.ok ? <Check size={14} /> : <Sparkles size={14} />}
              {result.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="studio-tip">
        <Sparkles size={16} />
        <p>
          <strong>Private by design:</strong> your themes, wallpaper uploads and settings are saved in this browser only.
          Nothing is sent to a server. Export a backup before clearing browser data.
        </p>
      </div>

      <div className="danger-zone">
        <div>
          <h3>Start over</h3>
          <p>
            Reset every appearance and player setting to the default MooTube look and remove all saved themes. Your
            playlists, history, subscriptions and queue are not touched.
          </p>
        </div>
        <div className="danger-actions">
          <button
            type="button"
            className={`btn btn-sm${confirmReset ? ' btn-danger-solid' : ' btn-danger'}`}
            onClick={handleReset}
          >
            <RotateCcw size={14} />
            {confirmReset ? 'Click again to reset everything' : 'Reset everything'}
          </button>
          {confirmReset ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          ) : null}
        </div>
      </div>
      <p className="studio-current-name">Current active look for exports: {displayName}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Studio page                                                         */
/* ------------------------------------------------------------------ */

export function StudioPage() {
  const { applyPreset, appliedThemeId, settings, update } = useCustomization();
  const [tab, setTab] = useState<StudioTab>('themes');

  const handleSurprise = () => {
    const pool = THEME_PRESETS.filter((preset) => preset.id !== appliedThemeId);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? THEME_PRESETS[0];
    applyPreset(pick.id);
    notify(`Surprise! “${pick.name}” is applied.`);
  };

  const handleQuickAccent = () => {
    const next = randomAccent();
    update({ accent: next });
    notify('Fresh random accent applied');
  };

  return (
    <div className="page studio-page">
      <header className="studio-hero">
        <div className="studio-hero-copy">
          <p className="page-eyebrow">
            <Sparkles size={15} />
            MooTube Studio
          </p>
          <h1 className="page-title">
            Make MooTube <em>yours</em>.
          </h1>
          <p className="page-sub">
            Your colors. Your wallpaper. Your cow. Pick a theme, mix your own, save favorites and share them with
            friends. Every choice updates the real app while you watch.
          </p>
          <div className="studio-hero-chips" aria-label="Studio highlights">
            <span>
              <Palette size={13} /> Unlimited colors
            </span>
            <span>
              <Star size={13} /> 8 icons & 8 mascots
            </span>
            <span>
              <LayoutGrid size={13} /> 3 layouts · 8 fonts
            </span>
            <span>
              <Download size={13} /> Import & export
            </span>
          </div>
        </div>
        <div className="studio-hero-actions">
          <button type="button" className="btn btn-ghost" onClick={handleSurprise}>
            <Shuffle size={16} />
            Surprise me
          </button>
          <button type="button" className="btn btn-ghost" onClick={handleQuickAccent} title="Try a random accent color">
            <Palette size={16} />
            Random accent
          </button>
          <a className="btn btn-ghost" href="#/">
            <ArrowLeft size={16} />
            Back to MooTube
          </a>
        </div>
      </header>

      <div className="studio-layout">
        <main className="studio-main">
          <div className="studio-tabs" role="tablist" aria-label="Studio sections">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`studio-tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls="studio-panel"
                className={`studio-tab${tab === item.id ? ' is-active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>

          <section
            className="studio-panel"
            id="studio-panel"
            role="tabpanel"
            aria-labelledby={`studio-tab-${tab}`}
            data-tab={tab}
          >
            {tab === 'themes' ? <ThemesTab /> : null}
            {tab === 'icons' ? <IconsTab /> : null}
            {tab === 'colors' ? <ColorsTab /> : null}
            {tab === 'layout' ? <LayoutTab /> : null}
            {tab === 'nav' ? <NavTab /> : null}
            {tab === 'player' ? <PlayerTab /> : null}
            {tab === 'backup' ? <BackupTab /> : null}
          </section>

          <p className="studio-footnote">
            Accent {settings.accent} · Layout {settings.layout} · {settings.font} font · {settings.density} density. Your
            settings save automatically in this browser.
          </p>
        </main>

        <StudioPreview />
      </div>
    </div>
  );
}
