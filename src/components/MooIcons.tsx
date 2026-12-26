import { useId } from 'react';

export type IconVariant = 'classic' | 'cool' | 'royal' | 'pixel' | 'star' | 'party' | 'sleepy' | 'love';

export interface IconVariantMeta {
  id: IconVariant;
  label: string;
  blurb: string;
}

export const ICON_VARIANTS: IconVariantMeta[] = [
  { id: 'classic', label: 'Classic Moo', blurb: 'The original happy cow' },
  { id: 'cool', label: 'Cool Shades', blurb: 'Too cool for the pasture' },
  { id: 'royal', label: 'Royal Crown', blurb: 'King of the meadow' },
  { id: 'pixel', label: 'Pixel Moo', blurb: '8-bit arcade flavor' },
  { id: 'star', label: 'Starstruck', blurb: 'Sparkle-eyed dreamer' },
  { id: 'party', label: 'Party Moo', blurb: 'Always ready to celebrate' },
  { id: 'sleepy', label: 'Sleepy Moo', blurb: 'Cozy late-night vibes' },
  { id: 'love', label: 'Love Moo', blurb: 'Heart eyes for good videos' },
];

export const MASCOT_VARIANTS: IconVariantMeta[] = ICON_VARIANTS.map((variant) => ({
  ...variant,
  blurb: `${variant.label} takes over the welcome card and Studio previews.`,
}));

const INK = '#141024';
const CREAM = '#f4f2ff';
const PINK = '#f1a9c8';
const SPOT = '#241b4a';
const GOLD = '#ffd166';

function HeartEye({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(.82)`}>
      <path
        d="M3.1 5.7C1.3 4.2 0 3.1 0 1.8 0 .8.8 0 1.8 0c.6 0 1 .3 1.3.8C3.4.3 3.9 0 4.5 0 5.5 0 6.2.8 6.2 1.8c0 1.3-1.3 2.4-3.1 3.9Z"
        fill="#f472b6"
        stroke={INK}
        strokeWidth="1.3"
      />
    </g>
  );
}

/**
 * Cow head drawn in a 64x64 box for app icons and mascot scenes.
 * Returns null for the pixel variant, which uses <PixelCow />.
 */
function CowHead({ variant }: { variant: IconVariant }) {
  const uid = useId().replace(/:/g, '');
  const clip = `moo-head-${uid}`;
  if (variant === 'pixel') return null;

  const hideEyes = variant === 'cool' || variant === 'star' || variant === 'sleepy' || variant === 'love';

  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <rect x="16" y="20" width="32" height="31" rx="14" />
        </clipPath>
      </defs>

      {/* horns */}
      <g fill={CREAM} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M21 20c-2.4-4.2-6.4-6.2-10-5.2 1 4.2 3.6 7.6 7.8 9.2" />
        <path d="M43 20c2.4-4.2 6.4-6.2 10-5.2-1 4.2-3.6 7.6-7.8 9.2" />
      </g>

      {/* ears */}
      <g stroke={INK} strokeWidth="2.4">
        <g transform="rotate(-18 10 27)">
          <ellipse cx="10" cy="27" rx="6.6" ry="4.4" fill={CREAM} />
          <ellipse cx="10.6" cy="27.2" rx="3.2" ry="1.9" fill={PINK} strokeWidth="1.2" />
        </g>
        <g transform="rotate(18 54 27)">
          <ellipse cx="54" cy="27" rx="6.6" ry="4.4" fill={CREAM} />
          <ellipse cx="53.4" cy="27.2" rx="3.2" ry="1.9" fill={PINK} strokeWidth="1.2" />
        </g>
      </g>

      {/* head */}
      <rect x="16" y="20" width="32" height="31" rx="14" fill={CREAM} stroke={INK} strokeWidth="2.6" />
      <g clipPath={`url(#${clip})`}>
        <path d="M37 18c5.5 2 8.6 7.4 7.4 13.6-4.4 1-8.6-1-10.6-4.4-2.2-4-1.2-8 3.2-9.2Z" fill={SPOT} />
        <path d="M15 23c3.2-3.2 8.4-3.2 11.4-1 1 3.2-1 6.4-4.2 7.4-3.2 1-6.4 0-8.4-2Z" fill={SPOT} />
      </g>

      {/* eyes */}
      {!hideEyes ? (
        <>
          <circle cx="26" cy="31.8" r="3.1" fill="#fffdf7" stroke={INK} strokeWidth="1.2" />
          <circle cx="38" cy="31.8" r="3.1" fill="#fffdf7" stroke={INK} strokeWidth="1.2" />
          <circle cx="26.5" cy="32" r="1.6" fill={INK} />
          <circle cx="38.5" cy="32" r="1.6" fill={INK} />
          <circle cx="25.9" cy="31.3" r="0.55" fill="#fff" />
          <circle cx="37.9" cy="31.3" r="0.55" fill="#fff" />
        </>
      ) : null}

      {variant === 'cool' ? (
        <g>
          <rect x="20" y="27.4" width="11.2" height="7.8" rx="2.4" fill={INK} />
          <rect x="32.8" y="27.4" width="11.2" height="7.8" rx="2.4" fill={INK} />
          <path d="M31.2 30.2h1.6M20.2 29.4l-4-1.2M43.8 29.4l4-1.2" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22.6 29.8l2.4-0.2M35.4 29.8l2.4-0.2" stroke="#fff" strokeOpacity=".55" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      ) : null}

      {variant === 'star' ? (
        <g fill={GOLD} stroke={INK} strokeWidth="1.15" strokeLinejoin="round">
          <g transform="translate(26 32)">
            <path d="M0-3.4.95-.95 3.4 0 .95.95 0 3.4-.95.95-3.4 0-.95-.95Z" />
          </g>
          <g transform="translate(38 32)">
            <path d="M0-3.4.95-.95 3.4 0 .95.95 0 3.4-.95.95-3.4 0-.95-.95Z" />
          </g>
          <g transform="translate(53 12) scale(.65)">
            <path d="M0-4 1.1-1.1 4 0 1.1 1.1 0 4-1.1 1.1-4 0-1.1-1.1Z" />
          </g>
        </g>
      ) : null}

      {variant === 'sleepy' ? (
        <g fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round">
          <path d="M23.2 32.4c1.8 2 4 2 5.8 0" />
          <path d="M35 32.4c1.8 2 4 2 5.8 0" />
          <text x="45" y="14.5" fontSize="8.5" fontWeight="800" fill={INK} stroke="none" fontFamily="Manrope, system-ui, sans-serif">
            z
          </text>
          <text x="51.5" y="10" fontSize="6.2" fontWeight="800" fill={INK} stroke="none" fontFamily="Manrope, system-ui, sans-serif">
            z
          </text>
        </g>
      ) : null}

      {variant === 'love' ? (
        <g>
          <HeartEye x={22.8} y={28.8} />
          <HeartEye x={34.9} y={28.8} />
          <circle cx="20.8" cy="37" r="2.4" fill="#f472b6" opacity=".55" />
          <circle cx="43.2" cy="37" r="2.4" fill="#f472b6" opacity=".55" />
          <g transform="translate(49 8) scale(.9)">
            <path
              d="M3.1 5.7C1.3 4.2 0 3.1 0 1.8 0 .8.8 0 1.8 0c.6 0 1 .3 1.3.8C3.4.3 3.9 0 4.5 0 5.5 0 6.2.8 6.2 1.8c0 1.3-1.3 2.4-3.1 3.9Z"
              fill="#f472b6"
              stroke={INK}
              strokeWidth="1.2"
            />
          </g>
        </g>
      ) : null}

      {/* snout */}
      <rect x="22" y="36.8" width="20" height="11.4" rx="5.7" fill={PINK} stroke={INK} strokeWidth="2.2" />
      <ellipse cx="27.8" cy="42" rx="1.4" ry="1.8" fill={INK} />
      <ellipse cx="36.2" cy="42" rx="1.4" ry="1.8" fill={INK} />
      <path d="M29.6 44.9c1.4 1.5 3.4 1.5 4.8 0" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />

      {variant === 'royal' ? (
        <g stroke={INK} strokeWidth="2.1" strokeLinejoin="round">
          <path d="M20.5 16.8 19.8 5.6 26 9.8 32 2.8 38 9.8 44.2 5.6 43.5 16.8Z" fill={GOLD} />
          <circle cx="32" cy="12" r="1.5" fill="#f472b6" strokeWidth="1" />
          <circle cx="24.4" cy="13.4" r="1.1" fill="#7dd3fc" strokeWidth=".8" />
          <circle cx="39.6" cy="13.4" r="1.1" fill="#7dd3fc" strokeWidth=".8" />
        </g>
      ) : null}

      {variant === 'party' ? (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <path d="M32 1.6 23.4 18.2h17.2Z" fill={GOLD} />
          <path d="M27.2 10.6 36.8 12.8" stroke="#f472b6" strokeWidth="2.2" />
          <path d="M25 15.4 37.4 16.1" stroke="#7dd3fc" strokeWidth="2" />
          <circle cx="32" cy="2" r="2.5" fill="#f472b6" />
          <g fill={GOLD} strokeWidth="1.2">
            <circle cx="13" cy="12" r="1.5" />
            <circle cx="51" cy="15" r="1.5" />
            <circle cx="48" cy="5" r="1.1" fill="#f472b6" />
            <circle cx="16" cy="4" r="1.1" fill="#7dd3fc" />
          </g>
        </g>
      ) : null}
    </g>
  );
}

function PixelCow() {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="miter">
      <rect x="17" y="9" width="6" height="9" fill={CREAM} />
      <rect x="41" y="9" width="6" height="9" fill={CREAM} />
      <rect x="5" y="24" width="11" height="9" fill={CREAM} />
      <rect x="48" y="24" width="11" height="9" fill={CREAM} />
      <rect x="8" y="26.5" width="5" height="4" fill={PINK} strokeWidth="1" />
      <rect x="51" y="26.5" width="5" height="4" fill={PINK} strokeWidth="1" />
      <rect x="14" y="17" width="36" height="33" fill={CREAM} />
      <rect x="14" y="17" width="10" height="9" fill={SPOT} />
      <rect x="42" y="30" width="8" height="11" fill={SPOT} />
      <rect x="24" y="17" width="7" height="4" fill={SPOT} />
      <rect x="22" y="27" width="5" height="6" fill={INK} strokeWidth="0" />
      <rect x="37" y="27" width="5" height="6" fill={INK} strokeWidth="0" />
      <rect x="23" y="38" width="18" height="11" fill={PINK} strokeWidth="1.8" />
      <rect x="27" y="42" width="2.4" height="3.4" fill={INK} strokeWidth="0" />
      <rect x="34.6" y="42" width="2.4" height="3.4" fill={INK} strokeWidth="0" />
      <path d="M29 46.8h6" stroke={INK} strokeWidth="1.4" />
    </g>
  );
}

export function MooMark({
  variant = 'classic',
  size = 40,
  className,
}: {
  variant?: IconVariant;
  size?: number;
  className?: string;
}) {
  const gid = `moo-tile-${useId().replace(/:/g, '')}`;
  const meta = ICON_VARIANTS.find((item) => item.id === variant) ?? ICON_VARIANTS[0];

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`MooTube app icon: ${meta.label}`}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent-soft, #c4b5fd)" />
          <stop offset=".55" stopColor="var(--accent, #8b5cf6)" />
          <stop offset="1" stopColor="var(--accent-deep, #6d4de0)" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="17" fill={`url(#${gid})`} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      <ellipse cx="23" cy="13" rx="21" ry="10" fill="#ffffff" opacity=".16" />
      <g transform="translate(32 32.4) scale(.92) translate(-32 -33)">
        {variant === 'pixel' ? <PixelCow /> : <CowHead variant={variant} />}
      </g>
    </svg>
  );
}

export function MascotArt({
  variant = 'classic',
  className,
}: {
  variant?: IconVariant;
  className?: string;
}) {
  const meta = ICON_VARIANTS.find((item) => item.id === variant) ?? ICON_VARIANTS[0];

  return (
    <svg
      className={className}
      viewBox="0 0 240 142"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`MooTube mascot: ${meta.label}`}
    >
      <g fill="var(--accent-soft, #c4b5fd)" opacity="0.75">
        <circle cx="28" cy="26" r="1.6" />
        <circle cx="62" cy="16" r="1.2" />
        <circle cx="198" cy="22" r="1.5" />
        <circle cx="222" cy="46" r="1.2" />
        <circle cx="154" cy="14" r="1.1" />
      </g>
      <path d="M199 34l1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4-3.4-1.6 3.4-1.6Z" fill="var(--accent-soft, #c4b5fd)" opacity="0.85" />
      <g fill="var(--accent-deep, #6d4de0)" opacity="0.55">
        <ellipse cx="40" cy="38" rx="20" ry="8" />
        <ellipse cx="56" cy="34" rx="14" ry="7" />
        <ellipse cx="198" cy="42" rx="22" ry="8" />
        <ellipse cx="214" cy="38" rx="14" ry="6" />
      </g>
      <path d="M0 112c34-22 74-20 108-4 34 16 78 14 132-10v44H0Z" fill="var(--accent-deep, #6d4de0)" opacity="0.4" />
      <path d="M0 126c42-14 86-10 122 2 40 12 84 6 118-10v24H0Z" fill="var(--accent, #8b5cf6)" opacity="0.32" />

      {/* torso and hooves */}
      <rect x="93" y="74" width="54" height="44" rx="20" fill={CREAM} stroke={INK} strokeWidth="4.6" />
      <ellipse cx="84" cy="112" rx="8" ry="6" fill={CREAM} stroke={INK} strokeWidth="4" />
      <ellipse cx="156" cy="112" rx="8" ry="6" fill={CREAM} stroke={INK} strokeWidth="4" />

      <g transform="translate(120 62) scale(1.42) translate(-32 -33)">
        {variant === 'pixel' ? <PixelCow /> : <CowHead variant={variant} />}
      </g>

      {/* laptop with a play button */}
      <rect x="70" y="105" width="100" height="30" rx="9" fill="var(--accent, #8b5cf6)" stroke={INK} strokeWidth="4" />
      <rect x="77" y="111" width="86" height="18" rx="5" fill="var(--accent-deep, #6d4de0)" opacity="0.75" />
      <circle cx="120" cy="120" r="10.5" fill="var(--accent-soft, #c4b5fd)" stroke={INK} strokeWidth="2.6" />
      <path d="M116.6 114.4 126.4 120l-9.8 5.6Z" fill={INK} />
      <rect x="56" y="135" width="128" height="6" rx="3" fill="var(--accent-soft, #c4b5fd)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Favicon / home-screen SVG string                                    */
/* ------------------------------------------------------------------ */

export interface IconPalette {
  accent: string;
  accentSoft: string;
  accentDeep: string;
}

function headMarkup(variant: IconVariant): string {
  if (variant === 'pixel') {
    return `<g stroke="#141024" stroke-width="2" stroke-linejoin="miter">
      <rect x="17" y="9" width="6" height="9" fill="#f4f2ff"/><rect x="41" y="9" width="6" height="9" fill="#f4f2ff"/>
      <rect x="5" y="24" width="11" height="9" fill="#f4f2ff"/><rect x="48" y="24" width="11" height="9" fill="#f4f2ff"/>
      <rect x="8" y="26.5" width="5" height="4" fill="#f1a9c8" stroke-width="1"/><rect x="51" y="26.5" width="5" height="4" fill="#f1a9c8" stroke-width="1"/>
      <rect x="14" y="17" width="36" height="33" fill="#f4f2ff"/>
      <rect x="14" y="17" width="10" height="9" fill="#241b4a"/><rect x="42" y="30" width="8" height="11" fill="#241b4a"/><rect x="24" y="17" width="7" height="4" fill="#241b4a"/>
      <rect x="22" y="27" width="5" height="6" fill="#141024" stroke="none"/><rect x="37" y="27" width="5" height="6" fill="#141024" stroke="none"/>
      <rect x="23" y="38" width="18" height="11" fill="#f1a9c8" stroke-width="1.8"/>
      <rect x="27" y="42" width="2.4" height="3.4" fill="#141024" stroke="none"/><rect x="34.6" y="42" width="2.4" height="3.4" fill="#141024" stroke="none"/>
    </g>`;
  }

  const eyes =
    variant === 'cool'
      ? `<rect x="20" y="27.4" width="11.2" height="7.8" rx="2.4" fill="#141024"/><rect x="32.8" y="27.4" width="11.2" height="7.8" rx="2.4" fill="#141024"/><path d="M31.2 30.2h1.6M20.2 29.4l-4-1.2M43.8 29.4l4-1.2" stroke="#141024" stroke-width="1.8" stroke-linecap="round"/>`
      : variant === 'sleepy'
        ? `<g fill="none" stroke="#141024" stroke-width="2.1" stroke-linecap="round"><path d="M23.2 32.4c1.8 2 4 2 5.8 0"/><path d="M35 32.4c1.8 2 4 2 5.8 0"/></g>`
        : variant === 'star'
          ? `<g fill="#ffd166" stroke="#141024" stroke-width="1.15" stroke-linejoin="round"><path d="M26 28.6l.9 2.5 2.5.9-2.5.9-.9 2.5-.9-2.5-2.5-.9 2.5-.9Z"/><path d="M38 28.6l.9 2.5 2.5.9-2.5.9-.9 2.5-.9-2.5-2.5-.9 2.5-.9Z"/></g>`
          : variant === 'love'
            ? `<path d="M25.4 29.6c-1.6 1.4-3 2.4-3 3.6 0 .9.7 1.5 1.5 1.5.5 0 .9-.2 1.1-.6.2.4.6.6 1.1.6.8 0 1.5-.6 1.5-1.5 0-1.2-1.4-2.2-2.2-3.6Z" fill="#f472b6" stroke="#141024" stroke-width="1.1"/><path d="M37.4 29.6c-1.6 1.4-3 2.4-3 3.6 0 .9.7 1.5 1.5 1.5.5 0 .9-.2 1.1-.6.2.4.6.6 1.1.6.8 0 1.5-.6 1.5-1.5 0-1.2-1.4-2.2-2.2-3.6Z" fill="#f472b6" stroke="#141024" stroke-width="1.1"/>`
            : `<circle cx="26" cy="31.8" r="3.1" fill="#fffdf7" stroke="#141024" stroke-width="1.2"/><circle cx="38" cy="31.8" r="3.1" fill="#fffdf7" stroke="#141024" stroke-width="1.2"/><circle cx="26.5" cy="32" r="1.6" fill="#141024"/><circle cx="38.5" cy="32" r="1.6" fill="#141024"/>`;

  const extra =
    variant === 'royal'
      ? `<path d="M20.5 16.8 19.8 5.6 26 9.8 32 2.8 38 9.8 44.2 5.6 43.5 16.8Z" fill="#ffd166" stroke="#141024" stroke-width="2.1" stroke-linejoin="round"/><circle cx="32" cy="12" r="1.5" fill="#f472b6"/>`
      : variant === 'party'
        ? `<path d="M32 1.6 23.4 18.2h17.2Z" fill="#ffd166" stroke="#141024" stroke-width="2" stroke-linejoin="round"/><path d="M27.2 10.6 36.8 12.8" stroke="#f472b6" stroke-width="2.2"/><circle cx="32" cy="2" r="2.5" fill="#f472b6"/>`
        : variant === 'sleepy'
          ? `<text x="45" y="14.5" font-size="8.5" font-weight="800" fill="#141024" font-family="sans-serif">z</text>`
          : variant === 'love'
            ? `<path d="M52 8.4c-1.5 1.3-2.8 2.2-2.8 3.4 0 .8.6 1.4 1.4 1.4.5 0 .9-.2 1-.6.2.4.6.6 1 .6.8 0 1.4-.6 1.4-1.4 0-1.2-1.3-2.1-2-3.4Z" fill="#f472b6" stroke="#141024" stroke-width="1"/>`
            : variant === 'star'
              ? `<path d="M53 7l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1Z" fill="#ffd166" stroke="#141024" stroke-width="1"/>`
              : '';

  return `<g stroke="#141024" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <g fill="#f4f2ff"><path d="M21 20c-2.4-4.2-6.4-6.2-10-5.2 1 4.2 3.6 7.6 7.8 9.2"/><path d="M43 20c2.4-4.2 6.4-6.2 10-5.2-1 4.2-3.6 7.6-7.8 9.2"/></g>
    <ellipse cx="10" cy="27" rx="6.6" ry="4.4" fill="#f4f2ff" transform="rotate(-18 10 27)"/>
    <ellipse cx="54" cy="27" rx="6.6" ry="4.4" fill="#f4f2ff" transform="rotate(18 54 27)"/>
    <rect x="16" y="20" width="32" height="31" rx="14" fill="#f4f2ff" stroke-width="2.6"/>
    <path d="M37 18c5.5 2 8.6 7.4 7.4 13.6-4.4 1-8.6-1-10.6-4.4-2.2-4-1.2-8 3.2-9.2Z" fill="#241b4a" stroke="none"/>
    <path d="M15 23c3.2-3.2 8.4-3.2 11.4-1 1 3.2-1 6.4-4.2 7.4-3.2 1-6.4 0-8.4-2Z" fill="#241b4a" stroke="none"/>
    ${eyes}
    <rect x="22" y="36.8" width="20" height="11.4" rx="5.7" fill="#f1a9c8" stroke-width="2.2"/>
    <ellipse cx="27.8" cy="42" rx="1.4" ry="1.8" fill="#141024" stroke="none"/>
    <ellipse cx="36.2" cy="42" rx="1.4" ry="1.8" fill="#141024" stroke="none"/>
    ${extra}
  </g>`;
}

export function appIconSvgString(variant: IconVariant, palette: IconPalette): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${palette.accentSoft}"/><stop offset=".55" stop-color="${palette.accent}"/><stop offset="1" stop-color="${palette.accentDeep}"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="17" fill="url(#g)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><ellipse cx="23" cy="13" rx="21" ry="10" fill="#fff" opacity=".16"/><g transform="translate(32 32.4) scale(.92) translate(-32 -33)">${headMarkup(variant)}</g></svg>`;
}
