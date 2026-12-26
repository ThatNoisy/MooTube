import { useId } from 'react';
import { useCustomization } from '../lib/customization';
import { navigate } from '../lib/router';
import { MooMark } from './MooIcons';

export function CowMark({ size = 38, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M19 17c-3-5-8-7-12-6 1 5 4 9 9 11"
        fill="#f4f2ff"
        stroke="#17132b"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M37 17c3-5 8-7 12-6-1 5-4 9-9 11"
        fill="#f4f2ff"
        stroke="#17132b"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <ellipse cx="9" cy="26" rx="7" ry="4.5" transform="rotate(-18 9 26)" fill="#f4f2ff" stroke="#17132b" strokeWidth="3" />
      <ellipse cx="47" cy="26" rx="7" ry="4.5" transform="rotate(18 47 26)" fill="#f4f2ff" stroke="#17132b" strokeWidth="3" />
      <path
        d="M15 25c0-9 6-14 13-14s13 5 13 14v9c0 8-6 13-13 13s-13-5-13-13v-9Z"
        fill="#f4f2ff"
        stroke="#17132b"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M36 17c4 0 7 3 7 7 0 3-2 5-5 5-2 0-4-2-5-4-1-3 0-6 3-8Z" fill="var(--accent, #7c5cf0)" opacity="0.92" />
      <path d="M15 22c2-5 6-6 9-4 2 1 2 4 0 5-2 2-6 2-9-1Z" fill="var(--accent, #7c5cf0)" opacity="0.85" />
      <circle cx="21.5" cy="29" r="2" fill="#17132b" />
      <circle cx="33.5" cy="29" r="2" fill="#17132b" />
      <rect x="19" y="34" width="17" height="10.5" rx="5.25" fill="#f0a9c8" stroke="#17132b" strokeWidth="2.6" />
      <circle cx="24.2" cy="39" r="1.3" fill="#17132b" />
      <circle cx="30.8" cy="39" r="1.3" fill="#17132b" />
      <circle cx="43" cy="43" r="11.5" fill="var(--accent, #8b5cf6)" stroke="#0b0a14" strokeWidth="3" />
      <path d="M40 37.6 47.2 43 40 48.4Z" fill="var(--accent-ink, #ffffff)" />
    </svg>
  );
}

export function Brand({ compact = false, onClick }: { compact?: boolean; onClick?: () => void }) {
  const { settings } = useCustomization();
  return (
    <a
      className={`brand${compact ? ' brand-compact' : ''}`}
      href="#/"
      aria-label="MooTube home"
      onClick={(event) => {
        event.preventDefault();
        onClick?.();
        navigate('/');
      }}
    >
      <MooMark variant={settings.appIcon} size={compact ? 34 : 46} />
      <span className="brand-word">
        <span className="brand-moo">Moo</span>
        <span className="brand-tube">Tube</span>
      </span>
    </a>
  );
}

export function Mascot({ className }: { className?: string }) {
  const clipId = `cow-head-${useId().replace(/:/g, '')}`;

  return (
    <svg
      className={className}
      viewBox="0 0 560 560"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="MooTube mascot: a cow with a play button on its head"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="134" y="118" width="292" height="284" rx="124" />
        </clipPath>
      </defs>

      <g className="mascot-cow">
        <path
          d="M186 158c-26-26-32-58-16-84 26 8 48 28 58 56"
          fill="#F4F2FF"
          stroke="#141024"
          strokeWidth="10"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d="M374 158c26-26 32-58 16-84-26 8-48 28-58 56"
          fill="#F4F2FF"
          stroke="#141024"
          strokeWidth="10"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <g transform="rotate(-16 128 232)">
          <ellipse cx="128" cy="232" rx="62" ry="38" fill="#F4F2FF" stroke="#141024" strokeWidth="10" />
          <ellipse cx="134" cy="234" rx="35" ry="17" fill="#F1A9C8" />
        </g>
        <g transform="rotate(16 432 232)">
          <ellipse cx="432" cy="232" rx="62" ry="38" fill="#F4F2FF" stroke="#141024" strokeWidth="10" />
          <ellipse cx="426" cy="234" rx="35" ry="17" fill="#F1A9C8" />
        </g>

        <path
          d="M100 560c6-108 74-180 180-180s174 72 180 180Z"
          fill="#241B4A"
          stroke="#141024"
          strokeWidth="10"
          strokeLinejoin="round"
        />

        <rect x="134" y="118" width="292" height="284" rx="124" fill="#F4F2FF" stroke="#141024" strokeWidth="10" />

        <g clipPath={`url(#${clipId})`}>
          <path
            d="M332 114c42-4 86 18 102 60 12 32 4 70-20 92-22 20-60 20-80 0-18-18-22-46-14-74 8-26-2-58 12-78Z"
            fill="#241B4A"
          />
          <path
            d="M118 152c18-30 54-38 84-24 18 8 20 30 6 42-22 18-56 20-76 8-14-8-22-12-14-26Z"
            fill="#241B4A"
          />
        </g>

        <g className="mascot-eye">
          <circle cx="208" cy="238" r="27" fill="#FFFDF7" stroke="#141024" strokeWidth="7" />
          <circle cx="212" cy="236" r="14" fill="#141024" />
          <circle cx="207" cy="230" r="4.5" fill="#FFFDF7" />
        </g>
        <g className="mascot-eye">
          <circle cx="352" cy="238" r="27" fill="#FFFDF7" stroke="#141024" strokeWidth="7" />
          <circle cx="356" cy="236" r="14" fill="#141024" />
          <circle cx="351" cy="230" r="4.5" fill="#FFFDF7" />
        </g>

        <rect x="186" y="282" width="188" height="104" rx="52" fill="#F1A9C8" stroke="#141024" strokeWidth="10" />
        <ellipse cx="236" cy="322" rx="14" ry="18" fill="#141024" />
        <ellipse cx="324" cy="322" rx="14" ry="18" fill="#141024" />
        <path d="M248 350c18 20 46 20 64 0" stroke="#141024" strokeWidth="10" strokeLinecap="round" />
      </g>
    </svg>
  );
}
