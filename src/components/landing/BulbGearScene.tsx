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

/**
 * Compact, interlocking circular gear train surrounding the enlarged central bulb.
 * Exact pitch-circle meshing:
 * - Brass (16 teeth): diameter 26.0%, period 24.0s (15 deg/s)
 * - Copper (10 teeth): diameter 16.65%, period 15.0s (24 deg/s)
 * - Speed ratio: 16 * 15 deg/s === 10 * 24 deg/s (zero slip, opposite directions)
 * - Center-to-center distance between every meshing pair = 19.45%
 */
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
    opacity: 0.9,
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
    opacity: 0.94,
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
    opacity: 0.94,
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
    opacity: 0.9,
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
    opacity: 0.9,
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
    opacity: 0.92,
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
    opacity: 0.92,
  },
]

const DUST_PARTICLES = [
  { left: '38%', top: '34%', delay: '0s', size: 2.5 },
  { left: '62%', top: '32%', delay: '1.5s', size: 2 },
  { left: '60%', top: '54%', delay: '2.7s', size: 2.5 },
  { left: '40%', top: '56%', delay: '1.1s', size: 2 },
  { left: '53%', top: '24%', delay: '3.2s', size: 2 },
]

export function BulbGearScene({ stage }: { stage: IntroStage }) {
  const isDark = stage === 'dark'
  const isActivating = stage === 'activating'
  const isLit = stage === 'illuminating' || stage === 'final'

  const gearFilter = isDark
    ? 'brightness(0.18) contrast(1.12) saturate(0.6) drop-shadow(0 10px 22px rgba(0, 0, 0, 0.9))'
    : isActivating
      ? 'brightness(0.55) contrast(1.06) drop-shadow(0 10px 22px rgba(0, 0, 0, 0.85))'
      : 'brightness(1.04) contrast(1.05) saturate(1.08) drop-shadow(0 12px 24px rgba(0, 0, 0, 0.85))'

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[340px] -translate-y-4 select-none sm:max-w-[460px] sm:-translate-y-8 lg:max-w-[580px] lg:-translate-y-12"
      aria-hidden="true"
    >
      {/* Smooth, Wide Golden-Yellow Ambient Halo */}
      <div
        className="pointer-events-none absolute -inset-32 transition-opacity duration-1000 ease-out"
        style={{
          opacity: isLit ? 0.92 : isActivating ? 0.35 : 0,
          background:
            'radial-gradient(circle at 50% 44%, rgba(255, 244, 176, 0.34) 0%, rgba(255, 213, 79, 0.22) 18%, rgba(255, 181, 46, 0.1) 38%, rgba(255, 181, 46, 0.03) 62%, rgba(255, 181, 46, 0) 88%)',
        }}
      />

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
          {/* Static phase offset wrapper so teeth mesh cleanly into valleys */}
          <div style={{ transform: `rotate(${gear.phaseDeg}deg)` }}>
            <img
              src={gear.src}
              alt=""
              draggable={false}
              className={`block h-auto w-full will-change-transform transition-[filter] duration-1000 ease-out ${gear.direction === 'cw' ? 'animate-gear-slow' : 'animate-gear-reverse'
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
                ? 'brightness(0.68) contrast(1.06)'
                : 'brightness(1.14) contrast(1.04)',
          }}
        />
      </div>

      {/* Smooth Golden-Yellow Illumination Around the Enlarged Bulb Glass */}
      <div
        className={`pointer-events-none absolute -inset-16 z-20 mix-blend-screen transition-opacity duration-1000 ease-out ${isActivating ? 'animate-filament-flicker' : ''
          }`}
        style={{
          opacity: isDark ? 0 : isActivating ? 0.55 : 0.92,
          background:
            'radial-gradient(circle at 50% 44%, rgba(255, 244, 176, 0.72) 0%, rgba(255, 213, 79, 0.42) 16%, rgba(255, 181, 46, 0.16) 34%, rgba(255, 181, 46, 0.04) 54%, rgba(255, 181, 46, 0) 78%)',
        }}
      />

      {/* Subtle Floating Dust Motes in Warm Light */}
      {isLit && (
        <div className="pointer-events-none absolute inset-0 z-20">
          {DUST_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="animate-dust-float absolute rounded-full bg-[#FFF4B0]/60"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
