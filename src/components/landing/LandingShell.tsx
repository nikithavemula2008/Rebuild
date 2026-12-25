import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Heart, Menu, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { BrassDefs, Bulby, Doodle } from '@/components/landing/Doodles'
import { LandingBackdrop } from '@/components/landing/LandingBackdrop'
import { BrandLogo } from '@/components/shared/BrandLogo'
import gearBrass from '@/assets/gear-brass.webp'
import gearCopper from '@/assets/gear-copper.webp'
import '@fontsource/caveat/700.css'

const NAV_ITEMS = [
  { label: 'Features', to: '/about/features' },
  { label: 'How it works', to: '/about/how-it-works' },
  { label: 'Clubs', to: '/about/clubs' },
  { label: 'FAQ', to: '/about/faq' },
] as const

export function LandingHeader({ rightActions }: { rightActions?: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#B98248]/20 bg-[#100C0B]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandLogo className="h-9 w-9" />
          <span className="text-base font-bold tracking-[0.12em]">REBUILT</span>
        </Link>

        <nav aria-label="Sections" className="hidden gap-6 text-sm font-medium text-[#C8BFB4] md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive
                  ? 'border-b-2 border-[#FFD34E] pb-0.5 text-[#FFD34E] transition-colors'
                  : 'pb-0.5 transition-colors hover:text-[#FFE6A0]'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <span className="flex-1" />

        {rightActions ?? (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="hidden min-h-11 items-center px-3 text-sm font-medium text-[#FFF8EC] hover:text-[#FFE6A0] sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              to="/login"
              className="group inline-flex min-h-11 items-center gap-1.5 rounded-[10px] bg-[#FFD34E] px-3.5 text-xs font-semibold text-[#141008] shadow-[0_0_20px_rgba(255,211,78,0.2)] transition hover:bg-[#FFE6A0] sm:px-4 sm:text-sm"
            >
              Join your campus
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#FFD54F]/20 bg-[#1A1214] text-[#FAF7F2] hover:border-[#FFD54F]/45 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mx-auto w-full max-w-6xl px-4 pb-3 sm:px-6 lg:px-8 md:hidden">
          <nav
            aria-label="Mobile sections"
            className="flex flex-col gap-1 rounded-xl border border-[#FFD54F]/20 bg-[#1A1214] p-3"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FFD54F]/12 text-[#FFD54F]'
                      : 'text-[#C8C0B8] hover:bg-white/5 hover:text-[#FFE082]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="mt-1 rounded-lg border-t border-white/10 px-3 pt-2.5 pb-1.5 text-sm font-medium text-[#E7E0D6] hover:text-[#FFE082] sm:hidden"
            >
              Sign in
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}

export function ClosingBanner() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
      <div
        className="relative flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#B98248]/40 p-8 shadow-[0_16px_44px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-[#FFD34E]/50 sm:p-12"
        style={{ background: 'radial-gradient(circle at 85% 50%, rgba(255,211,78,0.2) 0%, transparent 48%), #211713' }}
      >
        <Doodle name="plane" size={60} style={{ right: 36, top: -34 }} rotate={-10} delay="0.5s" />
        <Bulby />
        <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-2.5">
          <h2 className="m-0 text-3xl font-extrabold leading-tight text-[#FFF8EC] sm:text-4xl">Got an idea for your campus?</h2>
          <p className="m-0 text-base leading-relaxed text-[#C8BFB4]">
            Post it in under a minute. Your classmates can upvote it and club leads take it forward.
          </p>
          <span className="landing-hand text-[22px]">Bulby is waiting for your first idea</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/login"
            className="inline-flex min-h-[52px] items-center rounded-xl bg-[#FFD34E] px-6 text-[15px] font-bold text-[#141008] shadow-[0_0_24px_rgba(255,211,78,0.24)] transition hover:-translate-y-0.5 hover:bg-[#FFE6A0]"
          >
            Create your account
          </Link>
          <Link
            to="/ideas"
            className="inline-flex min-h-[52px] items-center rounded-xl border border-[#B98248]/45 bg-[#1B100D]/60 px-5 text-[15px] font-semibold text-[#FFF8EC] transition hover:-translate-y-0.5 hover:border-[#FFD34E]/60"
          >
            See ideas first
          </Link>
        </div>
      </div>
    </section>
  )
}

export function LandingFooter() {
  return (
    <footer className="relative z-10 border-t border-[#B98248]/25 bg-gradient-to-b from-[#1B100D]/80 to-[#100C0B]/90 backdrop-blur-xs">
      <div
        aria-hidden="true"
        className="pointer-events-none h-px w-full bg-gradient-to-r from-transparent via-[#FFD34E]/45 to-transparent"
      />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-[13px] text-[#C8BFB4] sm:px-6 lg:px-8">
        <span className="flex items-center gap-2.5">
          <span aria-hidden="true" className="inline-flex">
            <img src={gearBrass} alt="" className="animate-gear-slow h-[22px] w-[22px] [animation-duration:24s]" />
            <img src={gearCopper} alt="" className="animate-gear-reverse -ml-[3px] mt-2 h-4 w-4 [animation-duration:15s]" />
          </span>
          <span className="font-bold tracking-[0.12em] text-[#FFF8EC]">REBUILT</span>
          <span className="text-[#C8BFB4]">Reimagine. Reconnect. Rebuild.</span>
        </span>
        <nav aria-label="Footer" className="flex flex-wrap gap-5">
          <Link to="/ideas" className="text-[#C8BFB4] transition-colors hover:text-[#FFE6A0]">Ideas</Link>
          <Link to="/projects" className="text-[#C8BFB4] transition-colors hover:text-[#FFE6A0]">Projects</Link>
          <Link to="/clubs" className="text-[#C8BFB4] transition-colors hover:text-[#FFE6A0]">Clubs</Link>
          <Link to="/discover" className="text-[#C8BFB4] transition-colors hover:text-[#FFE6A0]">Discover</Link>
          <Link to="/login" className="text-[#C8BFB4] transition-colors hover:text-[#FFE6A0]">Sign in</Link>
        </nav>
        <span className="inline-flex items-center gap-1.5 text-[#C8BFB4]">
          Made on campus with <Heart className="h-3 w-3 fill-[#FFD34E] text-[#FFD34E]" aria-label="love" /> · © 2026 REBUILT
        </span>
      </div>
    </footer>
  )
}

interface LandingSubpageLayoutProps {
  title: string
  pageTitle: string
  children: ReactNode
}

export function LandingLayout() {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#100C0B] text-[#FFF8EC]">
      <BrassDefs />
      <LandingBackdrop />
      <LandingHeader />
      <main className="relative z-10 w-full">
        <Outlet />
      </main>
      <LandingFooter />
    </div>
  )
}

export function LandingSubpageLayout({ title, pageTitle, children }: LandingSubpageLayoutProps) {
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = pageTitle
  }, [pageTitle])

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8C0B8] transition-colors hover:text-[#FFD54F]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#FFF8EC] sm:text-4xl">
          {title}
        </h1>
      </div>

      {children}
      <ClosingBanner />
    </>
  )
}
