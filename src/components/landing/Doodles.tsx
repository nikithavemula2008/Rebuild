/**
 * Hand-drawn brass doodles for the landing page (rocket, bar graph, clock, ...).
 * All are decorative: aria-hidden, hidden on small screens, still when the
 * visitor prefers reduced motion (see the landing-* classes in index.css).
 */
import type { CSSProperties, ReactNode } from 'react'

const FILL = 'rgba(212,162,78,0.16)'
const GLOW = '#FFE7A3'

/** Gradients shared by every doodle. Render once per page. */
export function BrassDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6DC98" />
          <stop offset="0.45" stopColor="#D4A24E" />
          <stop offset="1" stopColor="#9A6430" />
        </linearGradient>
        <linearGradient id="copper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0B27A" />
          <stop offset="1" stopColor="#A4572B" />
        </linearGradient>
        <radialGradient id="flame" cx="0.5" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#FFF4B0" />
          <stop offset="0.5" stopColor="#FFD54F" />
          <stop offset="1" stopColor="#E8892E" />
        </radialGradient>
      </defs>
    </svg>
  )
}

function Svg({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="url(#brass)"
      strokeWidth={2.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ overflow: 'visible', filter: 'drop-shadow(0 0 5px rgba(255,190,80,0.4))' }}
    >
      {children}
    </svg>
  )
}

const ICONS = {
  rocket: (
    <g transform="rotate(40 32 32)">
      <path d="M32 3C25 10 22 16 22 22h20c0-6-3-12-10-19z" fill="url(#copper)" stroke="url(#copper)" />
      <path d="M22 22v22h20V22" fill={FILL} />
      <path d="M22 22h20" />
      <circle cx="32" cy="31" r="4.5" fill="rgba(255,231,163,0.45)" stroke={GLOW} />
      <path d="M22 35 14 45v5l8-5M42 35l8 10v5l-8-5" fill="rgba(164,87,43,0.35)" stroke="url(#copper)" />
      <path d="M26 44h12l-2 4h-8z" fill="rgba(212,162,78,0.35)" />
      <path d="M28 49c0 5 4 11 4 11s4-6 4-11z" fill="url(#flame)" stroke="none" />
    </g>
  ),
  bars: (
    <>
      <path d="M8 56H58M8 56V8" />
      <rect x="14" y="38" width="9" height="18" fill={FILL} />
      <rect x="29" y="28" width="9" height="28" fill={FILL} />
      <rect x="44" y="16" width="9" height="40" fill="rgba(212,162,78,0.35)" />
      <path d="M12 30 26 20 36 24 56 6M48 6h8v8" stroke={GLOW} />
    </>
  ),
  clock: (
    <>
      <circle cx="32" cy="35" r="20" fill={FILL} />
      <path d="M13 16a7 7 0 0 1 11-5M51 16a7 7 0 0 0-11-5M20 53l-5 6M44 53l5 6" stroke="url(#copper)" />
      <path d="M32 35v-9" />
      <path className="landing-tick" d="M32 35v-14" stroke={GLOW} />
      <circle cx="32" cy="35" r="2.5" fill="#F6DC98" stroke="none" />
    </>
  ),
  trophy: (
    <>
      <path d="M20 8h24v14a12 12 0 0 1-24 0z" fill="rgba(212,162,78,0.3)" />
      <path d="M20 12h-7a7 7 0 0 0 8 12M44 12h7a7 7 0 0 1-8 12" stroke="url(#copper)" />
      <path d="M32 34v9M23 56h18l-3-13H26z" />
      <path
        d="M32 13l1.6 3.4 3.7.4-2.8 2.5.8 3.7L32 21.2 28.7 23l.8-3.7-2.8-2.5 3.7-.4z"
        fill={GLOW}
        stroke="none"
      />
    </>
  ),
  calendar: (
    <>
      <rect x="8" y="13" width="48" height="43" rx="6" fill={FILL} />
      <path d="M8 25h48M20 7v11M44 7v11" />
      <path d="M18 34h4M30 34h4M42 34h4M18 45h4M30 45h4" stroke="url(#copper)" />
      <path d="M40 43l4 4 8-9" stroke={GLOW} />
    </>
  ),
  handshake: (
    <>
      <path d="M3 24l9-6 6 16-8 6z" fill="rgba(164,87,43,0.35)" stroke="url(#copper)" />
      <path d="M61 24l-9-6-6 16 8 6z" fill="rgba(164,87,43,0.35)" stroke="url(#copper)" />
      <path d="M15 22l11-4c3-1 5-1 7 1l11 9c2 2 0 5-3 4l-7-4" />
      <path d="M47 22l-8-3-9 6c-2 2-1 5 2 4l5-3" />
      <path d="M18 36l7 6c2 1 4 1 5-1M24 39l6 5c2 1 4 0 4-2M31 42l4 3c2 1 4-1 3-3" />
    </>
  ),
  plane: (
    <>
      <path d="M6 30 58 8 42 54 31 37z" fill={FILL} />
      <path d="M31 37 58 8M31 37l-2 13 9-9" stroke="url(#copper)" />
      <path d="M4 52c8-1 13-5 10-10" stroke={GLOW} strokeDasharray="3 5" />
    </>
  ),
}

export type DoodleName = keyof typeof ICONS

/** A floating doodle, absolutely positioned inside a `position: relative` parent. */
export function Doodle({
  name,
  size,
  style,
  rotate = 0,
  delay = '0s',
}: {
  name: DoodleName
  size: number
  style: CSSProperties
  rotate?: number
  delay?: string
}) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute hidden md:block"
      style={{ ...style, transform: `rotate(${rotate}deg)` }}
    >
      <span className="landing-bob block" style={{ animationDelay: delay }}>
        <Svg size={size}>{ICONS[name]}</Svg>
      </span>
    </span>
  )
}

export function Sparkle({ size, style, delay = '0s', color = '#FFD54F' }: { size: number; style: CSSProperties; delay?: string; color?: string }) {
  return (
    <svg
      aria-hidden="true"
      className="landing-twinkle pointer-events-none absolute hidden md:block"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ ...style, animationDelay: delay }}
    >
      <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill={color} />
    </svg>
  )
}

/** Bulby, the light-bulb mascot. */
export function Bulby() {
  return (
    <svg className="landing-bob flex-none" width="104" height="124" viewBox="0 0 104 124" aria-hidden="true">
      <circle cx="50" cy="44" r="46" fill="#FFD54F" opacity="0.16" />
      <path
        d="M36 72 C26 64 18 54 18 42 A32 32 0 0 1 82 42 C82 54 74 64 64 72 V80 H36 Z"
        fill="#FFE082"
        stroke="#141008"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M30 28 C26 34 25 40 26 46" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
      <rect x="35" y="80" width="30" height="8" rx="3" fill="#9C8A7C" stroke="#141008" strokeWidth="3" />
      <rect x="37" y="88" width="26" height="8" rx="3" fill="#9C8A7C" stroke="#141008" strokeWidth="3" />
      <path d="M43 96 H57 L54 103 H46 Z" fill="#141008" />
      <circle cx="40" cy="42" r="4.5" fill="#141008" />
      <circle cx="60" cy="42" r="4.5" fill="#141008" />
      <circle cx="41.5" cy="40.5" r="1.5" fill="#FFFFFF" />
      <circle cx="61.5" cy="40.5" r="1.5" fill="#FFFFFF" />
      <circle cx="33" cy="52" r="4" fill="#FF9E7A" opacity="0.7" />
      <circle cx="67" cy="52" r="4" fill="#FF9E7A" opacity="0.7" />
      <path d="M43 53 Q50 61 57 53" stroke="#141008" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M21 54 Q11 60 9 70" stroke="#141008" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path className="landing-wave" d="M80 52 Q92 46 96 32" stroke="#141008" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** Hand-drawn underline for a highlighted word. */
export function Squiggle() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 18"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-2.5 left-0 h-3.5 w-full"
    >
      <path
        d="M3 12 C 40 3, 70 16, 110 8 S 190 3, 230 10 S 285 9, 297 5"
        fill="none"
        stroke="#FFD54F"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  )
}
