import gearBrass from '@/assets/gear-brass.webp'

const STAR_DOTS = [
  { left: '8%', top: '14%', size: 2, dur: '2.4s', delay: '0.1s', mobile: true },
  { left: '16%', top: '28%', size: 1.5, dur: '3.6s', delay: '1.2s', mobile: true },
  { left: '24%', top: '12%', size: 2, dur: '4.1s', delay: '0.5s', mobile: true },
  { left: '33%', top: '22%', size: 1.5, dur: '2.9s', delay: '1.8s', mobile: true },
  { left: '42%', top: '9%', size: 2.5, dur: '3.3s', delay: '0.9s', mobile: true },
  { left: '54%', top: '15%', size: 1.5, dur: '4.5s', delay: '2.1s', mobile: true },
  { left: '66%', top: '11%', size: 2, dur: '2.7s', delay: '0.4s', mobile: true },
  { left: '78%', top: '18%', size: 2, dur: '3.8s', delay: '1.5s', mobile: true },
  { left: '89%', top: '26%', size: 1.5, dur: '3.1s', delay: '2.4s', mobile: true },
  { left: '93%', top: '42%', size: 2, dur: '4.4s', delay: '0.7s', mobile: true },
  { left: '12%', top: '58%', size: 1.5, dur: '3.5s', delay: '1.9s', mobile: true },
  { left: '21%', top: '76%', size: 2, dur: '2.6s', delay: '0.3s', mobile: true },
  { left: '48%', top: '82%', size: 1.5, dur: '4.2s', delay: '1.6s', mobile: true },
  { left: '74%', top: '84%', size: 2, dur: '3.0s', delay: '2.2s', mobile: true },
  { left: '87%', top: '72%', size: 2, dur: '3.9s', delay: '1.0s', mobile: true },
  // Desktop-only extra stars
  { left: '6%', top: '42%', size: 1.5, dur: '4.6s', delay: '0.8s', mobile: false },
  { left: '19%', top: '44%', size: 2, dur: '2.3s', delay: '1.4s', mobile: false },
  { left: '29%', top: '64%', size: 1.5, dur: '3.7s', delay: '2.5s', mobile: false },
  { left: '38%', top: '48%', size: 2, dur: '4.8s', delay: '0.6s', mobile: false },
  { left: '45%', top: '33%', size: 1.5, dur: '2.5s', delay: '1.7s', mobile: false },
  { left: '58%', top: '29%', size: 2, dur: '3.4s', delay: '2.0s', mobile: false },
  { left: '62%', top: '66%', size: 1.5, dur: '4.0s', delay: '0.2s', mobile: false },
  { left: '71%', top: '40%', size: 2, dur: '2.8s', delay: '1.1s', mobile: false },
  { left: '82%', top: '54%', size: 1.5, dur: '4.3s', delay: '2.6s', mobile: false },
  { left: '94%', top: '61%', size: 2, dur: '3.2s', delay: '0.9s', mobile: false },
  { left: '51%', top: '62%', size: 1.5, dur: '3.9s', delay: '1.3s', mobile: false },
  { left: '36%', top: '89%', size: 2, dur: '2.6s', delay: '2.3s', mobile: false },
  { left: '64%', top: '91%', size: 1.5, dur: '4.7s', delay: '0.5s', mobile: false },
  { left: '14%', top: '88%', size: 2, dur: '3.3s', delay: '1.8s', mobile: false },
  { left: '84%', top: '10%', size: 1.5, dur: '2.9s', delay: '2.7s', mobile: false },
]

/**
 * Shared atmospheric decoration layer rendered inside the page (above background,
 * behind content) across /, /about/*, and /login.
 */
export function LandingBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Warm Dark Maroon & Amber Ambient Background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 80% at 72% 38%, rgba(56, 28, 14, 0.55) 0%, rgba(27, 16, 13, 0.85) 45%, #100D0E 85%)',
        }}
      />

      {/* Twinkling Background Star Dots */}
      {STAR_DOTS.map((dot, idx) => (
        <span
          key={idx}
          className={`animate-dot-twinkle absolute rounded-full bg-[#fff1b8] shadow-[0_0_6px_rgba(255,200,61,0.75)] ${
            dot.mobile ? '' : 'hidden md:block'
          }`}
          style={{
            left: dot.left,
            top: dot.top,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            animationDuration: dot.dur,
            animationDelay: dot.delay,
          }}
        />
      ))}

      {/* Centered Max-Width Decoration Frame so Elements Stay Inside Every Section */}
      <div className="relative mx-auto h-full w-full max-w-[1440px]">
        {/* Top-Left Curved Gold Streak + Swaying Hanging Star */}
        <svg viewBox="0 0 260 160" className="absolute left-0 top-0 hidden h-40 w-64 sm:block">
          <defs>
            <linearGradient id="backdropTopLeftStreak" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff1b8" stopOpacity="0" />
              <stop offset="45%" stopColor="#ffc83d" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#c97a12" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M -10 120 Q 64 68 138 -10"
            fill="none"
            stroke="url(#backdropTopLeftStreak)"
            strokeWidth="3"
            style={{ filter: 'drop-shadow(0 0 8px rgba(255, 200, 61, 0.55))' }}
          />
        </svg>

        <div className="animate-hanging-sway absolute left-4 top-14 hidden h-56 w-14 sm:block">
          <svg viewBox="0 0 56 224" className="h-full w-full">
            <defs>
              <filter id="hangStarGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <line x1="20" y1="0" x2="20" y2="174" stroke="#ffc83d" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx="20" cy="48" r="2" fill="#fff1b8" />
            <circle cx="20" cy="112" r="1.5" fill="#ffc83d" />
            <path
              d="M20 172 L23 182 L33 185 L23 188 L20 198 L17 188 L7 185 L17 182 Z"
              fill="#fff1b8"
              filter="url(#hangStarGlow)"
              className="animate-star-twinkle"
              style={{ transformOrigin: '20px 185px', animationDuration: '3.6s', animationDelay: '0.4s' }}
            />
          </svg>
        </div>

        {/* Top-Right Engineering Grid & Twinkling Star */}
        <svg viewBox="0 0 220 190" className="absolute right-0 top-12 hidden h-48 w-56 opacity-60 md:block">
          <defs>
            <pattern id="backdropCircuitGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#c97a12" strokeOpacity="0.48" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="220" height="190" fill="url(#backdropCircuitGrid)" />
          <path
            d="M170 42 L173 52 L183 55 L173 58 L170 68 L167 58 L157 55 L167 52 Z"
            fill="#fff1b8"
            className="animate-star-twinkle"
            style={{
              transformOrigin: '170px 55px',
              animationDuration: '4.1s',
              animationDelay: '1.2s',
              filter: 'drop-shadow(0 0 6px rgba(255,200,61,0.9))',
            }}
          />
        </svg>

        {/* Bottom-Left Corner Gear */}
        <img
          src={gearBrass}
          alt=""
          className="animate-gear-slow absolute -bottom-10 -left-10 hidden h-40 w-40 opacity-45 [animation-duration:44s] md:block"
          style={{
            filter: 'brightness(0.9) saturate(1.25) drop-shadow(0 0 18px rgba(201, 122, 18, 0.38))',
          }}
        />

        {/* Bottom Sweeping Gold Streak & Diagonal Hatch Marks */}
        <svg
          viewBox="0 0 1200 140"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 hidden h-28 w-full lg:block"
        >
          <defs>
            <linearGradient id="backdropBottomSweep" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c97a12" stopOpacity="0" />
              <stop offset="35%" stopColor="#ffc83d" stopOpacity="0.55" />
              <stop offset="75%" stopColor="#fff1b8" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ffc83d" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M 140 138 Q 760 112 1200 16"
            fill="none"
            stroke="url(#backdropBottomSweep)"
            strokeWidth="3.2"
            style={{ filter: 'drop-shadow(0 0 10px rgba(255, 200, 61, 0.45))' }}
          />
          <g stroke="#ffc83d" strokeOpacity="0.8" strokeWidth="2.8" strokeLinecap="round">
            <line x1="1076" y1="126" x2="1084" y2="112" />
            <line x1="1090" y1="126" x2="1098" y2="112" />
            <line x1="1104" y1="126" x2="1112" y2="112" />
            <line x1="1118" y1="126" x2="1126" y2="112" />
            <line x1="1132" y1="126" x2="1140" y2="112" />
          </g>
        </svg>
      </div>
    </div>
  )
}
