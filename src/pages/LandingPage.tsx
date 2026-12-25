import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { BulbGearScene, type IntroStage } from '@/components/landing/BulbGearScene'
import { Sparkle } from '@/components/landing/Doodles'
import { HeroDecorations } from '@/components/landing/HeroDecorations'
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
        className="relative overflow-hidden"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-out"
          style={{
            opacity: isLit ? 0.82 : isDark ? 0 : 0.24,
            background:
              'radial-gradient(circle at 72% 42%, rgba(255, 200, 61, 0.24) 0%, rgba(201, 122, 18, 0.11) 26%, transparent 56%)',
          }}
        />

        <HeroDecorations />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-28 pt-8 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-32 lg:pt-12">
          <div className="relative order-2 flex flex-col items-center gap-5 text-center lg:order-1 lg:col-span-6 lg:items-start lg:text-left">
            <Sparkle size={22} style={{ right: 32, top: 4 }} color="#fff1b8" />
            <Sparkle size={14} style={{ right: 0, top: 56 }} delay=".9s" color="#ffc83d" />
            <Sparkle size={15} style={{ left: -30, top: 150 }} delay="1.7s" color="#fff1b8" />

            <span className="animate-hero-up inline-flex items-center gap-2 rounded-full border border-[#ffc83d]/45 bg-[#211713]/90 px-3.5 py-1.5 text-[13px] font-medium text-[#fff1b8] shadow-[0_0_18px_rgba(255,200,61,0.14)]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#ffc83d] shadow-[0_0_10px_#ffc83d]" />
              Reimagine. Reconnect. Rebuild.
            </span>
            <h1
              className="animate-hero-up m-0 text-4xl font-extrabold leading-[1.04] tracking-tight text-[#FFF8EC] transition-opacity duration-1000 [animation-delay:80ms] sm:text-5xl lg:text-[60px]"
              style={{ opacity: isDark ? 0.6 : 1 }}
            >
              Where campus ideas become{' '}
              <span
                className="headline-shimmer whitespace-nowrap"
                style={{ filter: 'drop-shadow(0 0 24px rgba(255, 200, 61, 0.34))' }}
              >
                real projects
              </span>
              .
            </h1>
            <div className="animate-hero-up flex items-center gap-2 [animation-delay:140ms]" aria-hidden="true">
              <span className="h-[2.5px] w-16 rounded-full bg-gradient-to-r from-[#fff1b8] via-[#ffc83d] to-[#c97a12] shadow-[0_0_12px_rgba(255,200,61,0.6)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#fff1b8] shadow-[0_0_8px_#ffc83d]" />
            </div>
            <p className="animate-hero-up m-0 max-w-[540px] text-base leading-relaxed text-[#C8BFB4] [animation-delay:180ms] sm:text-lg">
              REBUILT is one place for your college to propose improvements, find teammates, share what you learned at
              events, and join the clubs that make it happen.
            </p>
            <div className="animate-hero-up flex flex-col gap-3 pt-1 [animation-delay:240ms] sm:flex-row">
              <Link
                to="/create?type=idea"
                className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#ffc83d] px-6 text-[15px] font-bold text-[#141008] shadow-[0_0_32px_rgba(255,200,61,0.42)] transition hover:-translate-y-0.5 hover:bg-[#fff1b8] hover:shadow-[0_0_40px_rgba(255,200,61,0.6)]"
              >
                Share your first idea
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-[#c97a12]/50 bg-[#1b120d]/75 px-6 text-[15px] font-semibold text-[#FFF8EC] backdrop-blur-xs transition hover:-translate-y-0.5 hover:border-[#ffc83d]/70 hover:bg-[#211713]"
              >
                Explore the community
              </Link>
            </div>
            <ul aria-label="What is inside" className="animate-hero-up m-0 mt-2 flex list-none flex-wrap justify-center gap-2 p-0 [animation-delay:300ms] lg:justify-start">
              {HERO_TAGS.map((t) => (
                <li
                  key={t}
                  className="rounded-lg border border-[#FFD54F]/25 bg-[#1b120d]/85 px-3 py-1.5 text-[13px] text-[#C8BFB4] shadow-[0_0_12px_rgba(255,213,79,0.08)]"
                >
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
