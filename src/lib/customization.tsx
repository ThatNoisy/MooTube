import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { appIconSvgString, type IconVariant } from '../components/MooIcons';
import { notify } from './toast';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type ThemeMode = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';
export type LayoutStyle = 'modern' | 'compact' | 'minimal';
export type Density = 'cozy' | 'compact' | 'roomy';
export type FontId = 'manrope' | 'outfit' | 'jakarta' | 'grotesk' | 'mono' | 'serif' | 'system' | 'custom';
export type NavId =
  | 'home'
  | 'discover'
  | 'trending'
  | 'subscriptions'
  | 'history'
  | 'playlists'
  | 'liked'
  | 'watch-later'
  | 'queue'
  | 'you'
  | 'shortcuts';
export type TopicId =
  | 'all'
  | 'focus'
  | 'music'
  | 'film'
  | 'learn'
  | 'talks'
  | 'nostalgia'
  | 'live'
  | 'trailers'
  | 'open'
  | 'retro';
export type WallpaperId =
  | 'none'
  | 'violet'
  | 'aurora'
  | 'nebula'
  | 'sunset'
  | 'ocean'
  | 'blossom'
  | 'forest'
  | 'ember'
  | 'retro'
  | 'candy'
  | 'paper'
  | 'sky'
  | 'midnight'
  | 'mono'
  | 'custom';

export interface PlayerShowSettings {
  skip: boolean;
  volume: boolean;
  time: boolean;
  loop: boolean;
  speed: boolean;
  theater: boolean;
  focus: boolean;
}

export interface PlayerSettings {
  autoplayNext: boolean;
  defaultVolume: number;
  startMuted: boolean;
  defaultRate: number;
  loopByDefault: boolean;
  keyboardShortcuts: boolean;
  seekSeconds: number;
  ambientGlow: boolean;
  showRail: boolean;
  show: PlayerShowSettings;
}

export interface VisualSettings {
  themeMode: ThemeMode;
  accent: string;
  wallpaper: WallpaperId;
  wallpaperBlur: number;
  wallpaperDim: number;
  layout: LayoutStyle;
  density: Density;
  thumbSize: number;
  font: FontId;
  reduceMotion: boolean;
  appIcon: IconVariant;
  mascot: IconVariant;
}

export interface CustomizationSettings extends VisualSettings {
  wallpaperImage: string;
  customFontName: string;
  customFontUrl: string;
  navOrder: NavId[];
  mobileOrder: NavId[];
  hiddenNav: NavId[];
  topicOrder: TopicId[];
  hiddenTopics: TopicId[];
  player: PlayerSettings;
}

export interface SavedTheme {
  id: string;
  name: string;
  createdAt: number;
  settings: CustomizationSettings;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  settings: VisualSettings;
}

/* ------------------------------------------------------------------ */
/* Registries                                                          */
/* ------------------------------------------------------------------ */

export const WALLPAPERS: Array<{
  id: WallpaperId;
  name: string;
  description: string;
  background: string;
  tone: 'dark' | 'light' | 'neutral';
}> = [
  {
    id: 'violet',
    name: 'Violet Haze',
    description: 'Signature MooTube glow',
    tone: 'dark',
    background:
      'radial-gradient(950px 620px at 78% -12%, rgba(167, 139, 250, 0.58), transparent 62%), radial-gradient(760px 560px at -4% 42%, rgba(109, 77, 224, 0.46), transparent 66%), radial-gradient(700px 520px at 55% 110%, rgba(244, 114, 182, 0.2), transparent 65%), linear-gradient(160deg, #181138 0%, #0b0a14 58%, #120c28 100%)',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    description: 'Northern lights over the meadow',
    tone: 'dark',
    background:
      'radial-gradient(820px 560px at 12% -4%, rgba(45, 212, 191, 0.55), transparent 62%), radial-gradient(760px 600px at 88% 16%, rgba(163, 230, 53, 0.34), transparent 62%), radial-gradient(900px 620px at 55% 110%, rgba(99, 102, 241, 0.46), transparent 64%), linear-gradient(165deg, #07131f 0%, #0a0a1c 55%, #0e1a2c 100%)',
  },
  {
    id: 'nebula',
    name: 'Nebula',
    description: 'Stars, dust and pink lightning',
    tone: 'dark',
    background:
      'radial-gradient(2px 2px at 18% 22%, rgba(255, 255, 255, 0.9), transparent 60%), radial-gradient(1.5px 1.5px at 68% 12%, rgba(255, 255, 255, 0.8), transparent 60%), radial-gradient(2px 2px at 84% 38%, rgba(255, 255, 255, 0.7), transparent 60%), radial-gradient(1.5px 1.5px at 36% 48%, rgba(255, 255, 255, 0.6), transparent 60%), radial-gradient(760px 520px at 78% 8%, rgba(244, 114, 182, 0.55), transparent 62%), radial-gradient(700px 560px at 12% 46%, rgba(124, 58, 237, 0.62), transparent 64%), linear-gradient(155deg, #120a2e 0%, #06040f 100%)',
  },
  {
    id: 'sunset',
    name: 'Golden Sunset',
    description: 'Warm dusk palette',
    tone: 'dark',
    background:
      'radial-gradient(520px 320px at 72% 22%, rgba(255, 228, 158, 0.85), transparent 65%), linear-gradient(180deg, #ff8a5c 0%, #ff4f9a 32%, #7c3aed 68%, #170a2f 100%)',
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    description: 'Cool blues and glassy light',
    tone: 'dark',
    background:
      'radial-gradient(800px 540px at 20% 0%, rgba(56, 189, 248, 0.55), transparent 62%), radial-gradient(700px 520px at 85% 55%, rgba(37, 99, 235, 0.55), transparent 64%), linear-gradient(165deg, #062235 0%, #0a3152 48%, #05111d 100%)',
  },
  {
    id: 'blossom',
    name: 'Velvet Blossom',
    description: 'Soft pink petals at night',
    tone: 'dark',
    background:
      'radial-gradient(720px 540px at 80% 8%, rgba(251, 182, 206, 0.7), transparent 62%), radial-gradient(680px 520px at 10% 60%, rgba(244, 114, 182, 0.45), transparent 64%), linear-gradient(160deg, #3a1738 0%, #1b0e22 58%, #2a1230 100%)',
  },
  {
    id: 'forest',
    name: 'Forest Mist',
    description: 'Quiet greens for focus',
    tone: 'dark',
    background:
      'radial-gradient(820px 560px at 15% 0%, rgba(52, 211, 153, 0.45), transparent 62%), radial-gradient(760px 520px at 88% 28%, rgba(22, 163, 74, 0.45), transparent 64%), linear-gradient(165deg, #08170f 0%, #0a1410 55%, #0d2018 100%)',
  },
  {
    id: 'ember',
    name: 'Ember',
    description: 'Smoky reds and amber fire',
    tone: 'dark',
    background:
      'radial-gradient(760px 520px at 75% 0%, rgba(251, 146, 60, 0.6), transparent 62%), radial-gradient(700px 520px at 10% 50%, rgba(239, 68, 68, 0.45), transparent 64%), linear-gradient(165deg, #240b0b 0%, #100608 60%, #1b0d07 100%)',
  },
  {
    id: 'retro',
    name: 'Retro Grid',
    description: 'Synthwave horizon',
    tone: 'dark',
    background:
      'radial-gradient(620px 420px at 50% 26%, rgba(255, 196, 120, 0.65), transparent 65%), repeating-linear-gradient(90deg, transparent 0 42px, rgba(244, 114, 182, 0.24) 42px 44px), repeating-linear-gradient(0deg, transparent 0 34px, rgba(56, 189, 248, 0.22) 34px 36px), linear-gradient(180deg, #2a0a4a 0%, #6d1fa0 36%, #e0458e 55%, #190a35 56%, #130824 100%)',
  },
  {
    id: 'candy',
    name: 'Cotton Candy',
    description: 'Light pink and blue daydream',
    tone: 'light',
    background:
      'radial-gradient(700px 520px at 18% 12%, rgba(255, 209, 232, 0.95) 0%, transparent 60%), radial-gradient(700px 520px at 84% 22%, rgba(199, 228, 255, 0.95) 0%, transparent 60%), radial-gradient(700px 560px at 50% 100%, rgba(226, 209, 255, 0.9) 0%, transparent 65%), linear-gradient(160deg, #ffeaf5 0%, #e8f2ff 55%, #f3ebff 100%)',
  },
  {
    id: 'paper',
    name: 'Warm Paper',
    description: 'Calm cream tones for daylight',
    tone: 'light',
    background:
      'radial-gradient(800px 560px at 20% 10%, rgba(255, 236, 208, 0.85), transparent 62%), radial-gradient(700px 520px at 85% 70%, rgba(224, 231, 255, 0.65), transparent 64%), linear-gradient(160deg, #faf4e8 0%, #f3eee6 55%, #eef1f9 100%)',
  },
  {
    id: 'sky',
    name: 'Open Sky',
    description: 'Fresh clouds and blue air',
    tone: 'light',
    background:
      'radial-gradient(520px 240px at 24% 28%, rgba(255, 255, 255, 0.85), transparent 65%), radial-gradient(600px 260px at 76% 18%, rgba(255, 255, 255, 0.7), transparent 65%), radial-gradient(700px 300px at 60% 80%, rgba(255, 255, 255, 0.55), transparent 65%), linear-gradient(180deg, #8ec9ff 0%, #c9e6ff 48%, #f4e9ff 100%)',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    description: 'Low-key indigo focus',
    tone: 'dark',
    background:
      'radial-gradient(800px 560px at 50% 0%, rgba(79, 70, 229, 0.38), transparent 62%), linear-gradient(165deg, #070b1e 0%, #050712 60%, #0b0f26 100%)',
  },
  {
    id: 'mono',
    name: 'Graphite',
    description: 'Clean monochrome studio',
    tone: 'neutral',
    background:
      'radial-gradient(800px 600px at 30% 0%, rgba(255, 255, 255, 0.14), transparent 62%), linear-gradient(160deg, #222228 0%, #0c0c0f 58%, #17171c 100%)',
  },
];

export const ACCENT_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Violet', hex: '#8b5cf6' },
  { name: 'Indigo', hex: '#6366f1' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Sky', hex: '#0ea5e9' },
  { name: 'Cyan', hex: '#06b6d4' },
  { name: 'Teal', hex: '#14b8a6' },
  { name: 'Mint', hex: '#34d399' },
  { name: 'Lime', hex: '#84cc16' },
  { name: 'Gold', hex: '#eab308' },
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Coral', hex: '#fb7185' },
  { name: 'Rose', hex: '#f43f5e' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Fuchsia', hex: '#d946ef' },
  { name: 'Lavender', hex: '#a78bfa' },
];

export const FONT_OPTIONS: Array<{
  id: FontId;
  name: string;
  blurb: string;
  stack: string;
  display?: string;
}> = [
  {
    id: 'manrope',
    name: 'Manrope',
    blurb: 'Balanced and friendly',
    stack: "'Manrope Variable', 'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  {
    id: 'outfit',
    name: 'Outfit',
    blurb: 'Rounded and modern',
    stack: "'Outfit Variable', 'Outfit', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  {
    id: 'jakarta',
    name: 'Plus Jakarta Sans',
    blurb: 'Crisp and confident',
    stack: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  {
    id: 'grotesk',
    name: 'Space Grotesk',
    blurb: 'Bold and technical',
    stack: "'Space Grotesk Variable', 'Space Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  {
    id: 'mono',
    name: 'JetBrains Mono',
    blurb: 'Coder mode',
    stack: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace",
  },
  {
    id: 'serif',
    name: 'Editorial',
    blurb: 'Serif headlines, clean body',
    stack: "'Manrope Variable', 'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif",
    display: "'Instrument Serif', Georgia, 'Times New Roman', serif",
  },
  {
    id: 'system',
    name: 'System UI',
    blurb: 'Uses your device font',
    stack: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  },
  {
    id: 'custom',
    name: 'Custom font',
    blurb: 'Bring your own font',
    stack: "'Manrope Variable', 'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
];

export const LAYOUT_OPTIONS: Array<{ id: LayoutStyle; name: string; blurb: string }> = [
  { id: 'modern', name: 'Modern', blurb: 'Soft cards, bold artwork, room to breathe.' },
  { id: 'compact', name: 'Compact', blurb: 'Tighter spacing and slimmer cards. More on screen.' },
  { id: 'minimal', name: 'Minimal', blurb: 'No card boxes or badges. Just titles and thumbnails.' },
];

export const DENSITY_OPTIONS: Array<{ id: Density; name: string; blurb: string }> = [
  { id: 'cozy', name: 'Cozy', blurb: 'Default spacing' },
  { id: 'compact', name: 'Compact', blurb: 'Tighter rows and links' },
  { id: 'roomy', name: 'Roomy', blurb: 'Airier rows and links' },
];

export const THEME_MODE_OPTIONS: Array<{ id: ThemeMode; name: string; blurb: string }> = [
  { id: 'dark', name: 'Dark', blurb: 'Easy on the eyes at night' },
  { id: 'light', name: 'Light', blurb: 'Bright, clean daylight look' },
  { id: 'system', name: 'System', blurb: 'Follows your device setting' },
];

export interface NavItemDef {
  id: NavId;
  label: string;
  group: 'main' | 'quick';
  href: string | null;
  mobile: boolean;
  locked?: boolean;
  desc: string;
}

export const NAV_ITEMS: NavItemDef[] = [
  { id: 'home', label: 'Home', group: 'main', href: '#/', mobile: true, locked: true, desc: 'Your starting page. Always visible.' },
  { id: 'discover', label: 'Explore', group: 'main', href: '#/discover', mobile: true, desc: 'Moods, collections and categories.' },
  { id: 'trending', label: 'Trending', group: 'main', href: '#/trending', mobile: true, desc: 'What is popular right now.' },
  { id: 'subscriptions', label: 'Subscriptions', group: 'main', href: '#/subscriptions', mobile: true, desc: 'Channels you follow.' },
  { id: 'history', label: 'History', group: 'main', href: '#/library?tab=history', mobile: true, desc: 'Videos you watched.' },
  { id: 'playlists', label: 'Playlists', group: 'main', href: '#/playlists', mobile: true, desc: 'Imported and saved playlists.' },
  { id: 'liked', label: 'Liked', group: 'main', href: '#/library?tab=liked', mobile: true, desc: 'Videos you liked.' },
  { id: 'watch-later', label: 'Watch Later', group: 'quick', href: '#/library?tab=watch-later', mobile: true, desc: 'Saved for later.' },
  { id: 'queue', label: 'Queue', group: 'quick', href: '#/library?tab=queue', mobile: true, desc: 'Videos lined up next.' },
  { id: 'you', label: 'Your YouTube', group: 'quick', href: '#/you', mobile: true, desc: 'Google import center.' },
  { id: 'shortcuts', label: 'Shortcuts', group: 'quick', href: null, mobile: false, desc: 'Keyboard shortcut help.' },
];

export const NAV_BY_ID = Object.fromEntries(NAV_ITEMS.map((item) => [item.id, item])) as Record<NavId, NavItemDef>;

export interface TopicDef {
  id: TopicId;
  label: string;
  kind: 'category' | 'extra';
}

export const TOPIC_ITEMS: TopicDef[] = [
  { id: 'all', label: 'All', kind: 'category' },
  { id: 'focus', label: 'Focus', kind: 'category' },
  { id: 'music', label: 'Music', kind: 'category' },
  { id: 'film', label: 'Film', kind: 'category' },
  { id: 'learn', label: 'Learn', kind: 'category' },
  { id: 'talks', label: 'Talks', kind: 'category' },
  { id: 'nostalgia', label: 'Nostalgia', kind: 'category' },
  { id: 'live', label: 'Live', kind: 'extra' },
  { id: 'trailers', label: 'Trailers', kind: 'extra' },
  { id: 'open', label: 'Open films', kind: 'extra' },
  { id: 'retro', label: 'Retro', kind: 'extra' },
];

export const TOPIC_BY_ID = Object.fromEntries(TOPIC_ITEMS.map((item) => [item.id, item])) as Record<TopicId, TopicDef>;

/* ------------------------------------------------------------------ */
/* Defaults and presets                                                */
/* ------------------------------------------------------------------ */

export const DEFAULT_NAV_ORDER: NavId[] = NAV_ITEMS.map((item) => item.id);
export const DEFAULT_MOBILE_ORDER: NavId[] = ['home', 'discover', 'playlists', 'queue', 'you'];
export const MOBILE_NAV_DEFAULTS: NavId[] = NAV_ITEMS.filter((item) => item.mobile).map((item) => item.id);
export const DEFAULT_TOPIC_ORDER: TopicId[] = TOPIC_ITEMS.map((item) => item.id);
export const DEFAULT_ACCENT = '#8b5cf6';

const DEFAULT_PLAYER: PlayerSettings = {
  autoplayNext: true,
  defaultVolume: 80,
  startMuted: false,
  defaultRate: 1,
  loopByDefault: false,
  keyboardShortcuts: true,
  seekSeconds: 10,
  ambientGlow: true,
  showRail: true,
  show: {
    skip: true,
    volume: true,
    time: true,
    loop: true,
    speed: true,
    theater: true,
    focus: true,
  },
};

const DEFAULT_VISUAL: VisualSettings = {
  themeMode: 'dark',
  accent: DEFAULT_ACCENT,
  wallpaper: 'violet',
  wallpaperBlur: 0,
  wallpaperDim: 18,
  layout: 'modern',
  density: 'cozy',
  thumbSize: 250,
  font: 'manrope',
  reduceMotion: false,
  appIcon: 'classic',
  mascot: 'classic',
};

export function defaultSettings(): CustomizationSettings {
  return {
    ...DEFAULT_VISUAL,
    wallpaperImage: '',
    customFontName: '',
    customFontUrl: '',
    navOrder: [...DEFAULT_NAV_ORDER],
    mobileOrder: [...DEFAULT_MOBILE_ORDER],
    hiddenNav: [],
    topicOrder: [...DEFAULT_TOPIC_ORDER],
    hiddenTopics: [],
    player: { ...DEFAULT_PLAYER, show: { ...DEFAULT_PLAYER.show } },
  };
}

function visual(partial: Partial<VisualSettings>): VisualSettings {
  return { ...DEFAULT_VISUAL, ...partial };
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'midnight-violet',
    name: 'Midnight Violet',
    description: 'The signature MooTube glow.',
    settings: visual({}),
  },
  {
    id: 'neon-city',
    name: 'Neon City',
    description: 'Synthwave grid, hot pink, tight cards.',
    settings: visual({
      themeMode: 'dark',
      accent: '#ec4899',
      wallpaper: 'retro',
      wallpaperDim: 20,
      layout: 'compact',
      density: 'compact',
      thumbSize: 230,
      font: 'grotesk',
      appIcon: 'cool',
      mascot: 'cool',
    }),
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    description: 'Warm sunset and golden accents.',
    settings: visual({
      themeMode: 'dark',
      accent: '#f59e0b',
      wallpaper: 'sunset',
      wallpaperDim: 10,
      thumbSize: 270,
      font: 'jakarta',
      appIcon: 'star',
      mascot: 'star',
    }),
  },
  {
    id: 'ocean-glass',
    name: 'Ocean Glass',
    description: 'Deep blue water with a minimal layout.',
    settings: visual({
      themeMode: 'dark',
      accent: '#38bdf8',
      wallpaper: 'ocean',
      wallpaperDim: 8,
      wallpaperBlur: 6,
      layout: 'minimal',
      font: 'outfit',
      thumbSize: 260,
      appIcon: 'cool',
      mascot: 'cool',
    }),
  },
  {
    id: 'cotton-candy',
    name: 'Cotton Candy',
    description: 'A light, playful pink daydream.',
    settings: visual({
      themeMode: 'light',
      accent: '#ec4899',
      wallpaper: 'candy',
      wallpaperDim: 6,
      thumbSize: 270,
      font: 'outfit',
      appIcon: 'love',
      mascot: 'love',
    }),
  },
  {
    id: 'paper-ink',
    name: 'Paper & Ink',
    description: 'Editorial serif on warm paper. Calm and clean.',
    settings: visual({
      themeMode: 'light',
      accent: '#4f46e5',
      wallpaper: 'paper',
      wallpaperDim: 0,
      layout: 'minimal',
      density: 'compact',
      thumbSize: 240,
      font: 'serif',
      appIcon: 'classic',
      mascot: 'sleepy',
    }),
  },
  {
    id: 'forest-calm',
    name: 'Forest Calm',
    description: 'Soft green and roomy spacing for focus.',
    settings: visual({
      themeMode: 'dark',
      accent: '#34d399',
      wallpaper: 'forest',
      wallpaperDim: 14,
      wallpaperBlur: 4,
      density: 'roomy',
      thumbSize: 300,
      font: 'jakarta',
      appIcon: 'sleepy',
      mascot: 'sleepy',
    }),
  },
  {
    id: 'aurora-dream',
    name: 'Aurora Dream',
    description: 'Northern lights in teal and mint.',
    settings: visual({
      themeMode: 'dark',
      accent: '#2dd4bf',
      wallpaper: 'aurora',
      wallpaperDim: 6,
      thumbSize: 260,
      font: 'outfit',
      appIcon: 'star',
      mascot: 'star',
    }),
  },
  {
    id: 'velvet-rose',
    name: 'Velvet Rose',
    description: 'A light rose theme with compact cards.',
    settings: visual({
      themeMode: 'light',
      accent: '#be123c',
      wallpaper: 'blossom',
      wallpaperDim: 12,
      wallpaperBlur: 2,
      layout: 'compact',
      thumbSize: 230,
      appIcon: 'love',
      mascot: 'love',
    }),
  },
  {
    id: 'terminal-green',
    name: 'Terminal Green',
    description: 'Pixel cow, mono font, graphite night.',
    settings: visual({
      themeMode: 'dark',
      accent: '#22c55e',
      wallpaper: 'mono',
      wallpaperDim: 40,
      layout: 'compact',
      density: 'compact',
      thumbSize: 240,
      font: 'mono',
      appIcon: 'pixel',
      mascot: 'pixel',
    }),
  },
  {
    id: 'synthwave-sunset',
    name: 'Synthwave Sunset',
    description: 'Hot pink dusk with a retro grid.',
    settings: visual({
      themeMode: 'dark',
      accent: '#f472b6',
      wallpaper: 'retro',
      wallpaperDim: 14,
      layout: 'compact',
      thumbSize: 250,
      font: 'grotesk',
      appIcon: 'cool',
      mascot: 'cool',
    }),
  },
  {
    id: 'arctic-day',
    name: 'Arctic Day',
    description: 'Airy sky blue with roomy cards.',
    settings: visual({
      themeMode: 'light',
      accent: '#0ea5e9',
      wallpaper: 'sky',
      wallpaperDim: 4,
      density: 'roomy',
      thumbSize: 290,
      font: 'outfit',
      appIcon: 'cool',
      mascot: 'cool',
    }),
  },
];

/* ------------------------------------------------------------------ */
/* Color helpers                                                       */
/* ------------------------------------------------------------------ */

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeHex(input: string): string | null {
  let raw = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    raw = raw
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) return null;
  return `#${raw.toLowerCase()}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = normalizeHex(hex) ?? DEFAULT_ACCENT;
  return [
    parseInt(clean.slice(1, 3), 16),
    parseInt(clean.slice(3, 5), 16),
    parseInt(clean.slice(5, 7), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (value: number) => Math.round(clamp(value, 0, 255)).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function mixHex(a: string, b: string, ratio: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const t = clamp(ratio, 0, 1);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface AccentPalette {
  accent: string;
  accentRgb: string;
  strong: string;
  soft: string;
  deep: string;
  ink: string;
  navInk: string;
  gradientStart: string;
  gradient: string;
  textDark: string;
  textLight: string;
  textStrongDark: string;
  textStrongLight: string;
  faviconSoft: string;
  faviconDeep: string;
}

export function buildPalette(rawAccent: string): AccentPalette {
  const accent = normalizeHex(rawAccent) ?? DEFAULT_ACCENT;
  const [r, g, b] = hexToRgb(accent);
  const strong = mixHex(accent, '#ffffff', 0.32);
  const soft = mixHex(accent, '#ffffff', 0.58);
  const deep = mixHex(accent, '#05030d', 0.34);
  const ink = contrastRatio(accent, '#ffffff') >= contrastRatio(accent, '#0b0a14') ? '#ffffff' : '#0b0a14';
  const navInk = contrastRatio(accent, '#ffffff') >= 3.1 ? '#ffffff' : '#0b0a14';
  const gradientStart = mixHex(accent, ink, 0.14);
  return {
    accent,
    accentRgb: `${r}, ${g}, ${b}`,
    strong,
    soft,
    deep,
    ink,
    navInk,
    gradientStart,
    gradient: `linear-gradient(95deg, ${gradientStart}, ${accent})`,
    textDark: mixHex(accent, '#ffffff', 0.45),
    textLight: mixHex(accent, '#000000', 0.3),
    textStrongDark: mixHex(accent, '#ffffff', 0.62),
    textStrongLight: mixHex(accent, '#000000', 0.46),
    faviconSoft: soft,
    faviconDeep: mixHex(accent, '#05030d', 0.25),
  };
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const THEME_MODES: ThemeMode[] = ['dark', 'light', 'system'];
const LAYOUTS: LayoutStyle[] = ['modern', 'compact', 'minimal'];
const DENSITIES: Density[] = ['cozy', 'compact', 'roomy'];
const FONTS: FontId[] = ['manrope', 'outfit', 'jakarta', 'grotesk', 'mono', 'serif', 'system', 'custom'];
const ICONS: IconVariant[] = ['classic', 'cool', 'royal', 'pixel', 'star', 'party', 'sleepy', 'love'];
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const WALLPAPER_IDS = WALLPAPERS.map((item) => item.id).concat('custom');
const SHARE_IMAGE_RE = /^(https?:\/\/|data:image\/)/i;

function pickEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

function pickNumber(value: unknown, fallback: number, min: number, max: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return clamp(num, min, max);
}

function pickBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function sanitizeOrder<T extends string>(value: unknown, defaults: readonly T[], locked: readonly T[] = []): T[] {
  const allowed = new Set<string>(defaults);
  const incoming = Array.isArray(value) ? value.filter((item): item is T => typeof item === 'string' && allowed.has(item)) : [];
  const unique: T[] = [];
  for (const id of incoming) if (!unique.includes(id)) unique.push(id);
  for (const id of defaults) if (!unique.includes(id)) unique.push(id);
  for (const id of locked) {
    const index = unique.indexOf(id);
    if (index > 0) {
      unique.splice(index, 1);
      unique.unshift(id);
    }
  }
  return unique;
}

function sanitizeSettings(input: unknown): CustomizationSettings {
  const base = defaultSettings();
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const playerRaw = (raw.player && typeof raw.player === 'object' ? raw.player : {}) as Record<string, unknown>;
  const showRaw = (playerRaw.show && typeof playerRaw.show === 'object' ? playerRaw.show : {}) as Record<string, unknown>;

  const rawWallpaper = String(raw.wallpaper ?? base.wallpaper);
  const wallpaper = (WALLPAPER_IDS as string[]).includes(rawWallpaper) ? (rawWallpaper as WallpaperId) : base.wallpaper;
  const wallpaperImageRaw = typeof raw.wallpaperImage === 'string' ? raw.wallpaperImage.trim() : '';
  const wallpaperImage = SHARE_IMAGE_RE.test(wallpaperImageRaw) && wallpaperImageRaw.length <= 3_600_000 ? wallpaperImageRaw : '';
  const customFontUrlRaw = typeof raw.customFontUrl === 'string' ? raw.customFontUrl.trim() : '';
  const customFontUrl = /^https:\/\//i.test(customFontUrlRaw) && customFontUrlRaw.length <= 600 ? customFontUrlRaw : '';
  const customFontName = typeof raw.customFontName === 'string' ? raw.customFontName.slice(0, 60) : '';

  const navOrder = sanitizeOrder(raw.navOrder, DEFAULT_NAV_ORDER, ['home']);
  const rawMobileOrder: NavId[] = Array.isArray(raw.mobileOrder)
    ? (raw.mobileOrder as unknown[]).filter(
        (item, index, list): item is NavId =>
          typeof item === 'string' &&
          item in NAV_BY_ID &&
          NAV_BY_ID[item as NavId].mobile &&
          list.indexOf(item) === index,
      )
    : [...DEFAULT_MOBILE_ORDER];
  const mobileOrder: NavId[] = (['home', ...rawMobileOrder.filter((id) => id !== 'home')] as NavId[]).slice(0, 5);
  const hiddenNav = Array.isArray(raw.hiddenNav)
    ? raw.hiddenNav.filter(
        (item, index, list): item is NavId =>
          typeof item === 'string' && item in NAV_BY_ID && item !== 'home' && list.indexOf(item) === index,
      )
    : [];

  const topicOrder = sanitizeOrder(raw.topicOrder, DEFAULT_TOPIC_ORDER, ['all']);
  const hiddenTopics = Array.isArray(raw.hiddenTopics)
    ? raw.hiddenTopics.filter(
        (item, index, list): item is TopicId =>
          typeof item === 'string' && item in TOPIC_BY_ID && item !== 'all' && list.indexOf(item) === index,
      )
    : [];

  const rawRate = pickNumber(playerRaw.defaultRate, base.player.defaultRate, 0.5, 2);
  const defaultRate = SPEEDS.includes(rawRate) ? rawRate : 1;
  const rawSeek = pickNumber(playerRaw.seekSeconds, base.player.seekSeconds, 5, 15);
  const seekSeconds = [5, 10, 15].includes(rawSeek) ? rawSeek : 10;

  return {
    themeMode: pickEnum(raw.themeMode, THEME_MODES, base.themeMode),
    accent: normalizeHex(String(raw.accent ?? '')) ?? base.accent,
    wallpaper,
    wallpaperImage,
    wallpaperBlur: pickNumber(raw.wallpaperBlur, base.wallpaperBlur, 0, 24),
    wallpaperDim: pickNumber(raw.wallpaperDim, base.wallpaperDim, 0, 90),
    layout: pickEnum(raw.layout, LAYOUTS, base.layout),
    density: pickEnum(raw.density, DENSITIES, base.density),
    thumbSize: Math.round(pickNumber(raw.thumbSize, base.thumbSize, 210, 380) / 10) * 10,
    font: pickEnum(raw.font, FONTS, base.font),
    customFontName,
    customFontUrl,
    reduceMotion: pickBool(raw.reduceMotion, base.reduceMotion),
    appIcon: pickEnum(raw.appIcon, ICONS, base.appIcon),
    mascot: pickEnum(raw.mascot, ICONS, base.mascot),
    navOrder,
    mobileOrder,
    hiddenNav,
    topicOrder,
    hiddenTopics,
    player: {
      autoplayNext: pickBool(playerRaw.autoplayNext, base.player.autoplayNext),
      defaultVolume: Math.round(pickNumber(playerRaw.defaultVolume, base.player.defaultVolume, 0, 100)),
      startMuted: pickBool(playerRaw.startMuted, base.player.startMuted),
      defaultRate,
      loopByDefault: pickBool(playerRaw.loopByDefault, base.player.loopByDefault),
      keyboardShortcuts: pickBool(playerRaw.keyboardShortcuts, base.player.keyboardShortcuts),
      seekSeconds,
      ambientGlow: pickBool(playerRaw.ambientGlow, base.player.ambientGlow),
      showRail: pickBool(playerRaw.showRail, base.player.showRail),
      show: {
        skip: pickBool(showRaw.skip, base.player.show.skip),
        volume: pickBool(showRaw.volume, base.player.show.volume),
        time: pickBool(showRaw.time, base.player.show.time),
        loop: pickBool(showRaw.loop, base.player.show.loop),
        speed: pickBool(showRaw.speed, base.player.show.speed),
        theater: pickBool(showRaw.theater, base.player.show.theater),
        focus: pickBool(showRaw.focus, base.player.show.focus),
      },
    },
  };
}

function sanitizeThemes(input: unknown): SavedTheme[] {
  if (!Array.isArray(input)) return [];
  const themes: SavedTheme[] = [];
  for (const entry of input.slice(0, 60)) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Record<string, unknown>;
    const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 48) : 'Saved theme';
    const id =
      typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{4,80}$/.test(raw.id)
        ? raw.id
        : `theme-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now();
    themes.push({ id, name, createdAt, settings: sanitizeSettings(raw.settings) });
  }
  return themes;
}

function makeId(): string {
  return `theme-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/* ------------------------------------------------------------------ */
/* Storage + import/export                                             */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = 'mootube.customization.v1';

interface StoreState {
  settings: CustomizationSettings;
  themes: SavedTheme[];
}

function loadState(): StoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { settings: defaultSettings(), themes: [] };
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      settings: sanitizeSettings(parsed?.settings ?? parsed),
      themes: sanitizeThemes(parsed?.themes),
    };
  } catch {
    return { settings: defaultSettings(), themes: [] };
  }
}

export interface ThemeExportFile {
  format: 'mootube-theme';
  version: 1;
  name: string;
  exportedAt: string;
  settings: CustomizationSettings;
}

export interface BackupExportFile {
  format: 'mootube-backup';
  version: 1;
  exportedAt: string;
  settings: CustomizationSettings;
  themes: SavedTheme[];
}

export interface ImportResult {
  ok: boolean;
  kind?: 'theme' | 'backup';
  message: string;
  themeName?: string;
}

function encodeShare(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return `MOOTUBE:${btoa(binary)}`;
}

function decodeShare(code: string): string | null {
  try {
    const binary = atob(code);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function prepareImport(text: string): Record<string, unknown> | null {
  let raw = text.trim();
  if (!raw) return null;
  if (raw.startsWith('MOOTUBE:')) {
    const decoded = decodeShare(raw.slice('MOOTUBE:'.length).trim());
    if (!decoded) return null;
    raw = decoded;
  } else if (!raw.startsWith('{')) {
    const decoded = decodeShare(raw);
    if (decoded && decoded.trim().startsWith('{')) raw = decoded;
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function isBackupFile(data: Record<string, unknown>): data is Record<string, unknown> & BackupExportFile {
  return data.format === 'mootube-backup' || Array.isArray(data.themes);
}

function isThemeFile(data: Record<string, unknown>): data is Record<string, unknown> & ThemeExportFile {
  return data.format === 'mootube-theme' || (data.settings !== undefined && data.themes === undefined);
}

function extractThemeName(data: Record<string, unknown>): string {
  return typeof data.name === 'string' && data.name.trim() ? data.name.trim().slice(0, 60) : 'Imported theme';
}

/* ------------------------------------------------------------------ */
/* Derived helpers                                                     */
/* ------------------------------------------------------------------ */

export function orderedNav(settings: CustomizationSettings): NavItemDef[] {
  const hidden = new Set(settings.hiddenNav);
  return settings.navOrder.map((id) => NAV_BY_ID[id]).filter((item) => !hidden.has(item.id));
}

export function orderedMobile(settings: CustomizationSettings): NavItemDef[] {
  const visible = orderedNav(settings).filter((item) => item.mobile);
  const visibleIds = new Set(visible.map((item) => item.id));
  const picked: NavItemDef[] = [];
  for (const id of settings.mobileOrder) {
    const id2 = id;
    if (visibleIds.has(id2)) {
      const item = visible.find((entry) => entry.id === id2);
      if (item && !picked.some((entry) => entry.id === id2)) picked.push(item);
    }
  }
  if (!picked.some((item) => item.id === 'home')) {
    const home = visible.find((item) => item.id === 'home');
    if (home) picked.unshift(home);
  }
  for (const item of visible) {
    if (picked.length >= 5) break;
    if (!picked.some((entry) => entry.id === item.id)) picked.push(item);
  }
  return picked.slice(0, 5);
}

export function orderedTopics(settings: CustomizationSettings): TopicDef[] {
  const hidden = new Set(settings.hiddenTopics);
  const order = settings.topicOrder.filter((id) => !hidden.has(id) && id !== 'all');
  return [TOPIC_BY_ID.all, ...order.map((id) => TOPIC_BY_ID[id])];
}

export function orderedCategories(settings: CustomizationSettings): TopicId[] {
  const hidden = new Set(settings.hiddenTopics);
  return settings.topicOrder.filter(
    (id) => id !== 'all' && TOPIC_BY_ID[id].kind === 'category' && !hidden.has(id),
  );
}

export function isCustomized(settings: CustomizationSettings): boolean {
  const base = defaultSettings();
  return (Object.keys(base) as Array<keyof CustomizationSettings>).some(
    (key) => JSON.stringify(settings[key]) !== JSON.stringify(base[key]),
  );
}

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

export type PlayerPatch = Partial<Omit<PlayerSettings, 'show'>> & { show?: Partial<PlayerShowSettings> };

interface CustomizationContextValue {
  settings: CustomizationSettings;
  resolvedTheme: ResolvedTheme;
  themes: SavedTheme[];
  appliedThemeId: string | null;
  update: (patch: Partial<CustomizationSettings>) => void;
  updatePlayer: (patch: PlayerPatch) => void;
  setAccent: (hex: string) => void;
  applyPreset: (id: string) => boolean;
  applySavedTheme: (id: string) => void;
  saveTheme: (name: string) => SavedTheme | null;
  deleteTheme: (id: string) => void;
  resetAll: () => void;
  exportTheme: (name: string) => ThemeExportFile;
  exportBackup: () => BackupExportFile;
  importData: (text: string) => ImportResult;
  shareTheme: (name: string) => string | null;
}

const CustomizationContext = createContext<CustomizationContextValue | null>(null);

function buildFontStack(settings: CustomizationSettings): { stack: string; display: string } {
  const option = FONT_OPTIONS.find((item) => item.id === settings.font) ?? FONT_OPTIONS[0];
  if (settings.font !== 'custom') {
    return { stack: option.stack, display: option.display ?? option.stack };
  }
  const url = settings.customFontUrl.trim();
  const isCss = /^https:\/\//i.test(url) && /fonts\.googleapis\.com|\.css(\?|$)/i.test(url);
  const family = isCss || !url ? settings.customFontName.trim() || 'MooTube Custom' : 'MooTubeCustom';
  const safeFamily = family.replace(/['"\\]/g, '');
  const stack = `'${safeFamily}', 'Manrope Variable', 'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif`;
  return { stack, display: stack };
}

export function CustomizationProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<StoreState>(loadState);
  const [appliedThemeId, setAppliedThemeId] = useState<string | null>(null);
  const [systemDark, setSystemDark] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const warnedRef = useRef(false);
  const { settings, themes } = store;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: ResolvedTheme =
    settings.themeMode === 'system' ? (systemDark ? 'dark' : 'light') : settings.themeMode;

  /* Persist */
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, settings, themes }));
    } catch {
      if (!warnedRef.current) {
        warnedRef.current = true;
        notify('This look is too large to save on this device. It will last until you close the tab.');
      }
    }
  }, [settings, themes]);

  /* Apply tokens, data attributes, favicon and theme-color */
  useEffect(() => {
    const root = document.documentElement;
    const pal = buildPalette(settings.accent);
    const font = buildFontStack(settings);

    root.dataset.theme = resolvedTheme;
    root.dataset.themeMode = settings.themeMode;
    root.dataset.layout = settings.layout;
    root.dataset.density = settings.density;
    root.dataset.motion = settings.reduceMotion ? 'reduced' : 'full';
    root.dataset.font = settings.font;
    root.dataset.appIcon = settings.appIcon;
    root.style.colorScheme = resolvedTheme;

    const set = (key: string, value: string) => root.style.setProperty(key, value);
    set('--accent', pal.accent);
    set('--accent-rgb', pal.accentRgb);
    set('--accent-strong', resolvedTheme === 'light' ? pal.accent : pal.strong);
    set('--accent-soft', pal.soft);
    set('--accent-deep', pal.deep);
    set('--accent-ink', pal.ink);
    set('--accent-nav-ink', pal.navInk);
    set('--accent-grad', pal.gradient);
    set('--accent-grad-solid', pal.accent);
    set('--accent-text', resolvedTheme === 'light' ? pal.textLight : pal.textDark);
    set('--accent-text-strong', resolvedTheme === 'light' ? pal.textStrongLight : pal.textStrongDark);
    set('--font-sans', font.stack);
    set('--font-display', font.display);

    const wallpaper = WALLPAPERS.find((item) => item.id === settings.wallpaper);
    const background =
      settings.wallpaper === 'custom'
        ? settings.wallpaperImage
          ? `url("${settings.wallpaperImage.replace(/"/g, '%22')}")`
          : 'none'
        : wallpaper?.background ?? 'none';
    set('--wallpaper-image', background);
    set('--wallpaper-blur', `${settings.wallpaperBlur}px`);
    const userDim = settings.wallpaperDim / 100;
    set('--wp-scrim-alpha', String(resolvedTheme === 'light' ? 0.68 + 0.32 * userDim : userDim));
    set('--wp-scrim-color', resolvedTheme === 'light' ? '246, 243, 255' : '8, 7, 15');

    set('--card-min', `${settings.thumbSize}px`);
    set('--rail-thumb-w', `${Math.round(142 + (settings.thumbSize - 250) * 0.35)}px`);

    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = resolvedTheme === 'light' ? '#f7f5ff' : '#0b0a14';

    const svg = appIconSvgString(settings.appIcon, {
      accent: pal.accent,
      accentSoft: pal.faviconSoft,
      accentDeep: pal.faviconDeep,
    });
    let icon = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
    if (!icon) {
      icon = document.createElement('link');
      icon.rel = 'icon';
      document.head.appendChild(icon);
    }
    icon.type = 'image/svg+xml';
    icon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }, [settings, resolvedTheme]);

  /* Custom font loading */
  useEffect(() => {
    if (settings.font !== 'custom') return;
    const url = settings.customFontUrl.trim();
    if (!url) return;
    const isCss = /^https:\/\//i.test(url) && /fonts\.googleapis\.com|\.css(\?|$)/i.test(url);
    if (isCss) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.dataset.mootubeFont = 'custom';
      document.head.appendChild(link);
      return () => link.remove();
    }
    let cancelled = false;
    if (typeof FontFace !== 'undefined' && url) {
      try {
        const face = new FontFace('MooTubeCustom', `url("${url}")`);
        face
          .load()
          .then((loaded) => {
            if (!cancelled) document.fonts.add(loaded);
          })
          .catch(() => {
            if (!cancelled) notify('Could not load that font file. Check the URL and try again.');
          });
      } catch {
        notify('Could not load that font file. Check the URL and try again.');
      }
    }
    return () => {
      cancelled = true;
    };
  }, [settings.font, settings.customFontUrl]);

  const update = useCallback((patch: Partial<CustomizationSettings>) => {
    setStore((prev) => ({ ...prev, settings: sanitizeSettings({ ...prev.settings, ...patch }) }));
    setAppliedThemeId(null);
  }, []);

  const updatePlayer = useCallback((patch: PlayerPatch) => {
    setStore((prev) => ({
      ...prev,
      settings: sanitizeSettings({
        ...prev.settings,
        player: {
          ...prev.settings.player,
          ...patch,
          show: { ...prev.settings.player.show, ...(patch.show ?? {}) },
        },
      }),
    }));
  }, []);

  const setAccent = useCallback((hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    update({ accent: normalized });
  }, [update]);

  const applyPreset = useCallback((id: string) => {
    const preset = THEME_PRESETS.find((item) => item.id === id);
    if (!preset) return false;
    setStore((prev) => ({
      ...prev,
      settings: sanitizeSettings({ ...prev.settings, ...preset.settings }),
    }));
    setAppliedThemeId(preset.id);
    return true;
  }, []);

  const applySavedTheme = useCallback(
    (id: string) => {
      const theme = store.themes.find((item) => item.id === id);
      if (!theme) return;
      setStore((prev) => ({ ...prev, settings: sanitizeSettings(theme.settings) }));
      setAppliedThemeId(`saved:${id}`);
    },
    [store.themes],
  );

  const saveTheme = useCallback(
    (rawName: string): SavedTheme | null => {
      const name = rawName.trim().slice(0, 48);
      if (!name) {
        notify('Give your theme a name first.');
        return null;
      }
      const saved: SavedTheme = {
        id: makeId(),
        name,
        createdAt: Date.now(),
        settings: sanitizeSettings(store.settings),
      };
      setStore((prev) => ({
        ...prev,
        themes: [saved, ...prev.themes].slice(0, 40),
      }));
      setAppliedThemeId(`saved:${saved.id}`);
      return saved;
    },
    [store.settings],
  );

  const deleteTheme = useCallback((id: string) => {
    setStore((prev) => ({ ...prev, themes: prev.themes.filter((theme) => theme.id !== id) }));
    setAppliedThemeId((current) => (current === `saved:${id}` ? null : current));
  }, []);

  const resetAll = useCallback(() => {
    setStore({ settings: defaultSettings(), themes: [] });
    setAppliedThemeId(null);
  }, []);

  const exportTheme = useCallback(
    (name: string): ThemeExportFile => ({
      format: 'mootube-theme',
      version: 1,
      name: name.trim() || 'My MooTube theme',
      exportedAt: new Date().toISOString(),
      settings: sanitizeSettings(store.settings),
    }),
    [store.settings],
  );

  const exportBackup = useCallback(
    (): BackupExportFile => ({
      format: 'mootube-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: sanitizeSettings(store.settings),
      themes: sanitizeThemes(store.themes),
    }),
    [store.settings, store.themes],
  );

  const shareTheme = useCallback(
    (name: string): string | null => {
      try {
        return encodeShare(JSON.stringify(exportTheme(name)));
      } catch {
        return null;
      }
    },
    [exportTheme],
  );

  const importData = useCallback((text: string): ImportResult => {
    const data = prepareImport(text);
    if (!data) {
      return { ok: false, message: 'That does not look like a MooTube theme or backup. Paste the full JSON or share code.' };
    }

    if (isBackupFile(data)) {
      const nextSettings = sanitizeSettings(data.settings ?? data);
      const incomingThemes = sanitizeThemes(data.themes);
      setStore((prev) => {
        const existingIds = new Set(prev.themes.map((theme) => theme.id));
        const merged = [...prev.themes];
        for (const theme of incomingThemes) {
          if (existingIds.has(theme.id)) {
            merged.unshift({ ...theme, id: makeId(), name: `${theme.name} (imported)` });
          } else {
            merged.unshift(theme);
          }
        }
        return { settings: nextSettings, themes: merged.slice(0, 60) };
      });
      setAppliedThemeId(null);
      return {
        ok: true,
        kind: 'backup',
        message: `Backup restored: your look and ${incomingThemes.length} saved ${incomingThemes.length === 1 ? 'theme' : 'themes'}.`,
      };
    }

    if (isThemeFile(data)) {
      const nextSettings = sanitizeSettings(data.settings ?? data);
      setStore((prev) => ({ ...prev, settings: nextSettings }));
      setAppliedThemeId(null);
      const name = extractThemeName(data);
      return { ok: true, kind: 'theme', themeName: name, message: `Theme “${name}” is now applied.` };
    }

    return { ok: false, message: 'Unsupported file. Use a MooTube theme JSON or backup file.' };
  }, []);

  const value = useMemo<CustomizationContextValue>(
    () => ({
      settings,
      resolvedTheme,
      themes,
      appliedThemeId,
      update,
      updatePlayer,
      setAccent,
      applyPreset,
      applySavedTheme,
      saveTheme,
      deleteTheme,
      resetAll,
      exportTheme,
      exportBackup,
      importData,
      shareTheme,
    }),
    [
      settings,
      resolvedTheme,
      themes,
      appliedThemeId,
      update,
      updatePlayer,
      setAccent,
      applyPreset,
      applySavedTheme,
      saveTheme,
      deleteTheme,
      resetAll,
      exportTheme,
      exportBackup,
      importData,
      shareTheme,
    ],
  );

  return <CustomizationContext.Provider value={value}>{children}</CustomizationContext.Provider>;
}

export function useCustomization(): CustomizationContextValue {
  const context = useContext(CustomizationContext);
  if (!context) throw new Error('useCustomization must be used inside CustomizationProvider');
  return context;
}
