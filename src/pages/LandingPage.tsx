import { useEffect, useState } from 'react'
import { ArrowRight, GraduationCap, Lightbulb, LogIn } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BulbGearScene, type IntroStage } from '@/components/landing/BulbGearScene'

const INTRO_STORAGE_KEY = 'rebuilt_intro_played'

function getInitialStage(): IntroStage {
  if (typeof window === 'undefined') return 'final'
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || sessionStorage.getItem(INTRO_STORAGE_KEY) === 'true') {
    return 'final'
  }
  return 'dark'
}

export function LandingPage() {
  const [stage, setStage] = useState<IntroStage>(getInitialStage)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (stage === 'final') {
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true')
      return
    }

    const t1 = window.setTimeout(() => setStage('activating'), 1100)
    const t2 = window.setTimeout(() => setStage('illuminating'), 2500)
    const t3 = window.setTimeout(() => {
      setStage('final')
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true')
    }, 4100)

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [stage])

  const isDark = stage === 'dark'
  const isLit = stage === 'illuminating' || stage === 'final'
  const isFinal = stage === 'final'

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: nx * 12, y: ny * 10 })
  }

  return (
    <div
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative min-h-screen overflow-x-hidden bg-[#100D0E] text-[#FAF7F2]"
    >
      {/* Continuous Full-Viewport Dark Maroon & Charcoal Background */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 85% at 72% 40%, rgba(46, 18, 28, 0.55) 0%, rgba(28, 13, 19, 0.75) 35%, rgba(18, 12, 14, 0.92) 68%, #100D0E 100%)',
        }}
      />

      {/* Gradual Golden Light Diffusion Toward Screen Edges */}
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-1000 ease-out"
        style={{
          opacity: isLit ? 0.55 : isDark ? 0 : 0.18,
          background:
            'radial-gradient(circle at 72% 40%, rgba(255, 213, 79, 0.15) 0%, rgba(255, 181, 46, 0.08) 22%, rgba(255, 181, 46, 0.025) 45%, rgba(16, 13, 14, 0) 72%)',
        }}
      />

      {/* Top Minimal Navigation */}
      <header className="relative z-20 mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#FFD54F]/30 bg-[#FFD54F]/10 text-[#FFD54F]">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="text-base font-bold tracking-[0.12em] text-[#FAF7F2]">REBUILT</span>
        </Link>

        <Link
          to="/login"
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#FAF7F2] transition-colors hover:border-[#FFD54F]/45 hover:bg-white/10 sm:text-sm"
        >
          <LogIn className="h-4 w-4 text-[#FFD54F]" />
          Sign In
        </Link>
      </header>

      {/* Split-Screen 100vh Hero Section */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT SIDE: REBUILT Branding, Tagline, Description & Buttons */}
          <div className="order-2 space-y-6 text-center lg:order-1 lg:col-span-6 lg:text-left">
            <div className="space-y-3">
              <h1
                className="text-5xl font-bold tracking-[0.08em] text-[#FAF7F2] transition-opacity duration-1000 sm:text-6xl lg:text-7xl"
                style={{
                  opacity: isDark ? 0.58 : 1,
                  textShadow: '0 4px 26px rgba(0, 0, 0, 0.8)',
                }}
              >
                REBUILT
              </h1>

              <p
                className="text-lg font-medium tracking-wide text-[#FFE082] transition-opacity duration-1000 sm:text-xl"
                style={{
                  opacity: isDark ? 0.45 : 1,
                  textShadow: '0 2px 14px rgba(0, 0, 0, 0.7)',
                }}
              >
                Reimagine. Reconnect. Rebuild.
              </p>
            </div>

            <p
              className="mx-auto max-w-xl text-sm leading-relaxed text-[#E7E0D6]/90 transition-opacity duration-1000 sm:text-base lg:mx-0"
              style={{
                opacity: isDark ? 0.4 : 1,
                textShadow: '0 1px 10px rgba(0, 0, 0, 0.6)',
              }}
            >
              A space where ideas take shape, students collaborate, experiences inspire, and
              possibilities become reality.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div
              className="flex flex-col items-center justify-center gap-3.5 pt-2 transition-all duration-700 sm:flex-row lg:justify-start"
              style={{
                opacity: isFinal ? 1 : isDark ? 0.25 : 0.72,
                transform: isFinal ? 'translateY(0)' : 'translateY(6px)',
              }}
            >
              <Link
                to="/dashboard"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD54F] px-6 py-3 text-sm font-semibold text-[#141008] shadow-[0_0_26px_rgba(255,213,79,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FFE082] hover:shadow-[0_0_34px_rgba(255,213,79,0.45)] active:scale-[0.98] sm:w-auto"
              >
                Explore Community
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/discover"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-black/35 px-6 py-3 text-sm font-semibold text-[#FAF7F2] backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFD54F]/55 hover:bg-white/10 active:scale-[0.98] sm:w-auto"
              >
                <Lightbulb className="h-4 w-4 text-[#FFD54F] transition-transform duration-200 group-hover:scale-110" />
                Discover Website
              </Link>
            </div>
          </div>

          {/* RIGHT SIDE: Photorealistic Hanging Bulb & Mechanical Gears */}
          <div
            className="order-1 flex items-center justify-center transition-transform duration-300 ease-out lg:order-2 lg:col-span-6"
            style={{
              transform: `translate3d(${parallax.x.toFixed(1)}px, ${parallax.y.toFixed(1)}px, 0)`,
            }}
          >
            <BulbGearScene stage={stage} />
          </div>
        </div>
      </main>
    </div>
  )
}
