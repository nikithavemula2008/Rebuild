import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { BulbGearScene, type IntroStage } from '@/components/landing/BulbGearScene'
import { Doodle, Sparkle } from '@/components/landing/Doodles'
import { ClosingBanner } from '@/components/landing/LandingShell'

const INTRO_STORAGE_KEY = 'rebuilt_intro_played'

const HASH_REDIRECTS: Record<string, string> = {
  '#features': '/about/features',
  '#how': '/about/how-it-works',
  '#clubs': '/about/clubs',
  '#faq': '/about/faq',
}

function getInitialStage(): IntroStage {
  if (typeof window === 'undefined') return 'final'
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || sessionStorage.getItem(INTRO_STORAGE_KEY) === 'true') {
    return 'final'
  }
  return 'dark'
}

const HERO_TAGS = ['Ideas & voting', 'Project teams', 'Event experiences', 'Discussions', 'Club recruitment']

export function LandingPage() {
  const { hash } = useLocation()
  const [stage, setStage] = useState<IntroStage>(getInitialStage)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = 'REBUILT — Reimagine. Reconnect. Rebuild.'
  }, [])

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

  const redirectTarget = HASH_REDIRECTS[hash]
  if (redirectTarget) {
    return <Navigate to={redirectTarget} replace />
  }

  const isDark = stage === 'dark'
  const isLit = stage === 'illuminating' || stage === 'final'

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: nx * 12, y: ny * 10 })
  }

  return (
    <>
      {/* ───────── Hero ───────── */}
      <section
        className="relative"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 85% at 72% 40%, rgba(46,18,28,0.6) 0%, rgba(28,13,19,0.8) 38%, #100D0E 80%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-out"
          style={{
            opacity: isLit ? 0.7 : isDark ? 0 : 0.2,
            background:
              'radial-gradient(circle at 72% 42%, rgba(255,213,79,0.18) 0%, rgba(255,181,46,0.07) 24%, transparent 52%)',
          }}
        />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-24 lg:pt-16">
          <div className="relative order-2 flex flex-col items-center gap-5 text-center lg:order-1 lg:col-span-6 lg:items-start lg:text-left">
            <Sparkle size={22} style={{ right: 40, top: 6 }} />
            <Sparkle size={12} style={{ right: 6, top: 60 }} delay=".9s" color="#FFE082" />
            <Sparkle size={14} style={{ left: -34, top: 150 }} delay="1.7s" />
            <Doodle name="rocket" size={60} style={{ right: -12, bottom: 118 }} delay="0.6s" />

            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD54F]/35 bg-[#FFD54F]/8 px-3.5 py-1.5 text-[13px] font-medium text-[#FFE082]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#FFD54F] shadow-[0_0_10px_#FFD54F]" />
              Reimagine. Reconnect. Rebuild.
            </span>
            <h1
              className="m-0 text-4xl font-extrabold leading-[1.04] tracking-tight text-[#FFF8EC] transition-opacity duration-1000 sm:text-5xl lg:text-[60px]"
              style={{ opacity: isDark ? 0.6 : 1 }}
            >
              Where campus ideas become{' '}
              <span className="whitespace-nowrap text-[#FFD54F]">
                real projects
              </span>
              .
            </h1>
            <p className="m-0 max-w-[540px] text-base leading-relaxed text-[#E7E0D6] sm:text-lg">
              REBUILT is one place for your college to propose improvements, find teammates, share what you learned at
              events, and join the clubs that make it happen.
            </p>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Link
                to="/create?type=idea"
                className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#FFD54F] px-6 text-[15px] font-bold text-[#141008] shadow-[0_0_30px_rgba(255,213,79,0.3)] transition hover:-translate-y-0.5 hover:bg-[#FFE082]"
              >
                Share your first idea
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/20 bg-black/35 px-6 text-[15px] font-semibold transition hover:-translate-y-0.5 hover:border-[#FFD54F]/55"
              >
                Explore the community
              </Link>
            </div>
            <ul aria-label="What is inside" className="m-0 mt-2 flex list-none flex-wrap justify-center gap-2 p-0 lg:justify-start">
              {HERO_TAGS.map((t) => (
                <li key={t} className="rounded-lg border border-white/8 bg-white/5 px-3 py-1.5 text-[13px] text-[#C8C0B8]">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="relative order-1 flex items-center justify-center transition-transform duration-300 ease-out lg:order-2 lg:col-span-6"
            style={{ transform: `translate3d(${parallax.x.toFixed(1)}px, ${parallax.y.toFixed(1)}px, 0)` }}
          >
            <BulbGearScene stage={stage} />
          </div>
        </div>
      </section>

      <ClosingBanner />
    </>
  )
}
