import bulbHanging from '@/assets/bulb-hanging.webp'
import gearBrass from '@/assets/gear-brass.webp'
import gearCopper from '@/assets/gear-copper.webp'

export type IntroStage = 'dark' | 'activating' | 'illuminating' | 'final'

interface GearLayer {
  id: string
  src: string
  left: string
  top: string
  size: string
  direction: 'cw' | 'ccw'
  durationSec: number
  phaseDeg: number
  opacity: number
}

const GEARS: GearLayer[] = [
  {
    id: 'gear-bottom-center',
    src: gearCopper,
    left: '50%',
    top: '72.50%',
    size: '16.65%',
    direction: 'ccw',
    durationSec: 15,
    phaseDeg: 0,
    opacity: 0.94,
  },
  {
    id: 'gear-lower-left',
    src: gearBrass,
    left: '32.52%',
    top: '63.97%',
    size: '26%',
    direction: 'cw',
    durationSec: 24,
    phaseDeg: 0.25,
    opacity: 0.98,
  },
  {
    id: 'gear-lower-right',
    src: gearBrass,
    left: '67.48%',
    top: '63.97%',
    size: '26%',
    direction: 'cw',
    durationSec: 24,
    phaseDeg: 22.25,
    opacity: 0.98,
  },
  {
    id: 'gear-mid-left',
    src: gearCopper,
    left: '26.19%',
    top: '45.58%',
    size: '16.65%',
    direction: 'ccw',
    durationSec: 15,
    phaseDeg: 2.25,
    opacity: 0.94,
  },
  {
    id: 'gear-mid-right',
    src: gearCopper,
    left: '73.81%',
    top: '45.58%',
    size: '16.65%',
    direction: 'ccw',
    durationSec: 15,
    phaseDeg: 33.75,
    opacity: 0.94,
  },
  {
    id: 'gear-upper-left',
    src: gearBrass,
    left: '29.90%',
    top: '26.49%',
    size: '26%',
    direction: 'cw',
    durationSec: 24,
    phaseDeg: 8.5,
    opacity: 0.96,
  },
  {
    id: 'gear-upper-right',
    src: gearBrass,
    left: '70.10%',
    top: '26.49%',
    size: '26%',
    direction: 'cw',
    durationSec: 24,
    phaseDeg: 14.0,
    opacity: 0.96,
  },
]

const DUST_PARTICLES = [
  { left: '38%', top: '34%', delay: '0s', size: 2.5 },
  { left: '62%', top: '32%', delay: '1.5s', size: 2 },
  { left: '60%', top: '54%', delay: '2.7s', size: 2.5 },
  { left: '40%', top: '56%', delay: '1.1s', size: 2 },
  { left: '53%', top: '24%', delay: '3.2s', size: 2 },
  { left: '16%', top: '30%', delay: '0.7s', size: 2 },
  { left: '84%', top: '36%', delay: '2.1s', size: 2.5 },
  { left: '20%', top: '68%', delay: '1.8s', size: 2 },
]

const TWINKLE_STARS = [
  { left: '11%', top: '20%', size: 13, dur: '2.6s', delay: '0.2s' },
  { left: '89%', top: '18%', size: 15, dur: '3.9s', delay: '1.1s' },
  { left: '86%', top: '76%', size: 11, dur: '4.6s', delay: '1.9s' },
  { left: '14%', top: '78%', size: 12, dur: '3.1s', delay: '0.8s' },
]

export function BulbGearScene({ stage }: { stage: IntroStage }) {
  const isDark = stage === 'dark'
  const isActivating = stage === 'activating'
  const isLit = stage === 'illuminating' || stage === 'final'

  const gearFilter = isDark
    ? 'brightness(0.18) contrast(1.12) saturate(0.6) drop-shadow(0 10px 22px rgba(0, 0, 0, 0.9))'
    : isActivating
      ? 'brightness(0.68) saturate(1.18) contrast(1.06) drop-shadow(0 10px 22px rgba(0, 0, 0, 0.85))'
      : 'brightness(1.22) saturate(1.38) contrast(1.06) drop-shadow(0 12px 24px rgba(0, 0, 0, 0.88)) drop-shadow(0 0 18px rgba(255, 200, 61, 0.28))'

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[360px] select-none sm:max-w-[490px] lg:max-w-[620px] lg:-translate-y-4"
      aria-hidden="true"
    >
      {/* Strong Layered Radial Glow Behind Bulb & Gears */}
      <div
        className={`pointer-events-none absolute -inset-32 transition-opacity duration-1000 ease-out ${
          isLit ? 'animate-bulb-pulse' : ''
        }`}
        style={{
          opacity: isLit ? 1 : isActivating ? 0.42 : 0,
          background:
            'radial-gradient(circle at 50% 44%, rgba(255, 241, 184, 0.48) 0%, rgba(255, 200, 61, 0.32) 18%, rgba(201, 122, 18, 0.16) 40%, rgba(201, 122, 18, 0.04) 64%, rgba(18, 12, 8, 0) 88%)',
        }}
      />

      {/* Soft Golden Light Rays Behind Bulb */}
      <div
        className="pointer-events-none absolute -inset-16 transition-opacity duration-1000 ease-out"
        style={{
          opacity: isLit ? 0.45 : isActivating ? 0.14 : 0,
          background:
            'conic-gradient(from 14deg at 50% 44%, transparent 0deg, rgba(255, 241, 184, 0.2) 14deg, transparent 32deg, transparent 74deg, rgba(255, 200, 61, 0.16) 90deg, transparent 110deg, transparent 156deg, rgba(255, 241, 184, 0.18) 174deg, transparent 196deg, transparent 236deg, rgba(255, 200, 61, 0.16) 254deg, transparent 276deg, transparent 316deg, rgba(255, 241, 184, 0.18) 334deg, transparent 360deg)',
          maskImage: 'radial-gradient(circle at 50% 44%, black 12%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 44%, black 12%, transparent 70%)',
        }}
      />

      {/* Bright Gold SVG Orbital Ring + Blurred Glow Copy + Light Points */}
      <svg
        viewBox="0 0 600 600"
        className="pointer-events-none absolute -inset-8 z-[3] h-[calc(100%+4rem)] w-[calc(100%+4rem)] transition-opacity duration-1000 ease-out"
        style={{ opacity: isLit ? 1 : isActivating ? 0.38 : 0.08 }}
      >
        <defs>
          <linearGradient id="orbitalGoldBright" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff1b8" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#ffc83d" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#c97a12" stopOpacity="0.35" />
          </linearGradient>
          <filter id="orbitBlurGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <path
            id="orbitMotionPath"
            d="M 24 295 A 276 92 0 1 0 576 295 A 276 92 0 1 0 24 295"
          />
        </defs>

        <g transform="rotate(-17 300 295)">
          {/* Blurred golden glow copy */}
          <ellipse
            cx="300"
            cy="295"
            rx="276"
            ry="92"
            fill="none"
            stroke="#ffc83d"
            strokeWidth="5"
            strokeOpacity="0.55"
            filter="url(#orbitBlurGlow)"
          />
          {/* Crisp 2.5px gradient stroke */}
          <ellipse
            cx="300"
            cy="295"
            rx="276"
            ry="92"
            fill="none"
            stroke="url(#orbitalGoldBright)"
            strokeWidth="2.5"
          />
          {/* Static bright nodes */}
          <circle cx="48" cy="258" r="3" fill="#fff1b8" filter="url(#orbitBlurGlow)" />
          <circle cx="48" cy="258" r="2" fill="#fff1b8" />
          <circle cx="534" cy="336" r="2.5" fill="#ffc83d" />
          {/* Traveling light point around the orbit ring */}
          {isLit && (
            <g>
              <circle r="5" fill="#fff1b8" filter="url(#orbitBlurGlow)">
                <animateMotion dur="14s" repeatCount="indefinite">
                  <mpath href="#orbitMotionPath" />
                </animateMotion>
              </circle>
              <circle r="2.8" fill="#ffffff">
                <animateMotion dur="14s" repeatCount="indefinite">
                  <mpath href="#orbitMotionPath" />
                </animateMotion>
              </circle>
            </g>
          )}
        </g>
      </svg>

      {/* Synchronized Interlocking Mechanical Gears */}
      {GEARS.map((gear) => (
        <div
          key={gear.id}
          className="pointer-events-none absolute z-[2] -translate-x-1/2 -translate-y-1/2"
          style={{
            left: gear.left,
            top: gear.top,
            width: gear.size,
            opacity: isDark ? gear.opacity * 0.45 : gear.opacity,
            transition: 'opacity 1s ease-out',
          }}
        >
          <div style={{ transform: `rotate(${gear.phaseDeg}deg)` }}>
            <img
              src={gear.src}
              alt=""
              draggable={false}
              className={`block h-auto w-full will-change-transform transition-[filter] duration-1000 ease-out ${
                gear.direction === 'cw' ? 'animate-gear-slow' : 'animate-gear-reverse'
              }`}
              style={{
                animationDuration: `${gear.durationSec}s`,
                transformOrigin: '50% 50%',
                filter: gearFilter,
              }}
            />
          </div>
        </div>
      ))}

      {/* Enlarged Central Stationary Hanging Bulb + Seamless Top Cord */}
      <div className="pointer-events-none absolute left-1/2 top-[-6%] z-10 w-[52%] -translate-x-1/2">
        <div className="absolute bottom-[98%] left-1/2 h-[100vh] w-[3px] -translate-x-1/2 bg-gradient-to-r from-[#0c0a09] via-[#2b231e] to-[#0c0a09]" />
        <img
          src={bulbHanging}
          alt="Glowing golden incandescent Edison bulb"
          draggable={false}
          className="block h-auto w-full transition-[filter] duration-1000 ease-out"
          style={{
            filter: isDark
              ? 'brightness(0.2) contrast(1.15) saturate(0.5)'
              : isActivating
                ? 'brightness(0.78) contrast(1.08)'
                : 'brightness(1.24) saturate(1.12) contrast(1.06) drop-shadow(0 0 26px rgba(255, 241, 184, 0.42))',
          }}
        />
      </div>

      {/* Intense Near-White Filament & Warm Amber Bulb Halo */}
      <div
        className={`pointer-events-none absolute -inset-16 z-20 mix-blend-screen transition-opacity duration-1000 ease-out ${
          isActivating ? 'animate-filament-flicker' : ''
        }`}
        style={{
          opacity: isDark ? 0 : isActivating ? 0.6 : 1,
          background:
            'radial-gradient(circle at 50% 44%, rgba(255, 252, 235, 0.92) 0%, rgba(255, 241, 184, 0.72) 10%, rgba(255, 200, 61, 0.42) 22%, rgba(201, 122, 18, 0.16) 40%, rgba(18, 12, 8, 0) 68%)',
        }}
      />

      {/* Subtle Floating Dust Motes & Twinkling Stars */}
      {isLit && (
        <div className="pointer-events-none absolute inset-0 z-20">
          {DUST_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="animate-dust-float absolute rounded-full bg-[#fff1b8]/80 shadow-[0_0_8px_rgba(255,200,61,0.7)]"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
              }}
            />
          ))}
          {TWINKLE_STARS.map((star, idx) => (
            <svg
              key={`star-${idx}`}
              viewBox="0 0 24 24"
              className="animate-star-twinkle absolute drop-shadow-[0_0_8px_rgba(255,241,184,0.85)]"
              style={{
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDuration: star.dur,
                animationDelay: star.delay,
              }}
            >
              <path
                d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6Z"
                fill="#fff1b8"
              />
            </svg>
          ))}
        </div>
      )}
    </div>
  )
}
