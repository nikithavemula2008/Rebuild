import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  GraduationCap,
  Heart,
  Lightbulb,
  MessageSquare,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { BulbGearScene, type IntroStage } from '@/components/landing/BulbGearScene'
import { DashboardPreview } from '@/components/landing/DashboardPreview'
import { BrassDefs, Bulby, Doodle, Sparkle, Squiggle } from '@/components/landing/Doodles'
import { useCampus } from '@/context/campus-context'
import gearBrass from '@/assets/gear-brass.webp'
import gearCopper from '@/assets/gear-copper.webp'
import '@fontsource/caveat/700.css'

const INTRO_STORAGE_KEY = 'rebuilt_intro_played'

function getInitialStage(): IntroStage {
  if (typeof window === 'undefined') return 'final'
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion || sessionStorage.getItem(INTRO_STORAGE_KEY) === 'true') {
    return 'final'
  }
  return 'dark'
}

const FEATURES = [
  {
    title: 'Ideas & Suggestions',
    text: 'Propose changes for clubs, academics and campus life. Classmates upvote and comment, and club leads move the best ones forward.',
    cta: 'Browse ideas',
    to: '/ideas',
    Icon: Lightbulb,
  },
  {
    title: 'Project Collaboration',
    text: 'Post a project with open roles and the skills you need. Review join requests and build an interdisciplinary team.',
    cta: 'Find a team',
    to: '/projects',
    Icon: Users,
  },
  {
    title: 'Event Experiences',
    text: 'Write up what you learned at a hackathon, workshop or fest, with tips for whoever goes next year.',
    cta: 'Read experiences',
    to: '/experiences',
    Icon: BookOpen,
  },
  {
    title: 'Discussions',
    text: 'Ask about exams, internships or club activities and mark the reply that solved it.',
    cta: 'Join a discussion',
    to: '/discussions',
    Icon: MessageSquare,
  },
  {
    title: 'Clubs & Chapters',
    text: 'Discover every club, RSVP to its events, and apply for membership without chasing forms.',
    cta: 'Explore clubs',
    to: '/clubs',
    Icon: Building2,
  },
  {
    title: 'Saved & Notifications',
    text: 'Bookmark posts to come back to, and get notified when someone replies, votes or reviews your request.',
    cta: 'Get started',
    to: '/login',
    Icon: Bell,
  },
]

const STEPS = [
  { status: 'Proposed', title: 'Post your idea', text: 'Describe the problem, the fix and the impact you expect.', dot: '#E7E0D6', pillBg: 'rgba(200,192,184,0.14)', pillFg: '#E7E0D6' },
  { status: 'Under Discussion', title: 'Classmates weigh in', text: 'Upvotes and comments show which ideas matter most.', dot: '#93C5FD', pillBg: '#E8F0FF', pillFg: '#1D4ED8' },
  { status: 'Under Review', title: 'Club leads review', text: 'The club or chapter checks what it would take.', dot: '#FCD34D', pillBg: '#FFF7E0', pillFg: '#92400E' },
  { status: 'Approved', title: 'Green light', text: 'The club commits to making it happen.', dot: '#FFD54F', pillBg: 'rgba(255,213,79,0.16)', pillFg: '#FFE082' },
  { status: 'Implemented', title: 'It happens', text: 'Everyone who supported it can see it done.', dot: '#6EE7B7', pillBg: '#E7F8EF', pillFg: '#047857' },
]

const ROLES = [
  { who: 'Students', title: 'Have a say and build your portfolio', points: ['Propose and upvote campus ideas', 'Join project teams that need your skills', 'Track club applications in one place'] },
  { who: 'Club leads', title: 'Run your club without spreadsheets', points: ['Shortlist, interview and select applicants', 'Move ideas from review to approved', 'See who has RSVPd to your events'] },
  { who: 'Project owners', title: 'Find the right teammates fast', points: ['List open roles and required skills', 'Accept or decline join requests', 'Mark the team full when you are ready'] },
]

const FAQS = [
  { q: 'Who can join REBUILT?', a: 'Any student with a college email can register. Club leads get extra tools for the clubs they run.' },
  { q: 'Do I need to be in a club to post an idea?', a: 'No. Anyone signed in can post an idea, comment and vote. Linking it to a club just sends it to the right people.' },
  { q: 'Who decides when an idea is approved?', a: 'Club leads and the club’s core team change an idea’s status. Authors can edit their idea but not approve it themselves.' },
  { q: 'Who can see my posts?', a: 'Ideas, projects, experiences and discussions are visible to the community. Your bookmarks, applications and notifications are private to you.' },
]

const HERO_TAGS = ['Ideas & voting', 'Project teams', 'Event experiences', 'Discussions', 'Club recruitment']

const card = 'rounded-2xl border border-[#FFD54F]/16 bg-[#1A1214]'
const h2 = 'm-0 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[40px]'

export function LandingPage() {
  const { clubs } = useCampus()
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

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: nx * 12, y: ny * 10 })
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#100D0E] text-[#FAF7F2]">
      <BrassDefs />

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

        <header className="relative z-20 mx-auto flex h-16 max-w-6xl items-center gap-7 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#FFD54F] text-[#141008]">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-base font-bold tracking-[0.12em]">REBUILT</span>
          </Link>
          <nav aria-label="Sections" className="hidden gap-6 text-sm font-medium text-[#C8C0B8] md:flex">
            <a href="#features" className="hover:text-[#FFE082]">Features</a>
            <a href="#how" className="hover:text-[#FFE082]">How it works</a>
            <a href="#clubs" className="hover:text-[#FFE082]">Clubs</a>
            <a href="#faq" className="hover:text-[#FFE082]">FAQ</a>
          </nav>
          <span className="flex-1" />
          <Link to="/login" className="hidden min-h-11 items-center px-3 text-sm font-medium text-[#E7E0D6] hover:text-[#FFE082] sm:inline-flex">
            Sign in
          </Link>
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center rounded-[10px] bg-[#FFD54F] px-4 text-sm font-semibold text-[#141008] hover:bg-[#FFE082]"
          >
            Join your campus
          </Link>
        </header>

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-24 lg:pt-16">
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
              <span className="relative whitespace-nowrap text-[#FFD54F]">
                real projects
                <Squiggle />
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

      {/* ───────── Features ───────── */}
      <section id="features" className="relative mx-auto flex max-w-6xl flex-col gap-9 px-4 pb-10 pt-20 sm:px-6 lg:px-8 lg:pt-24">
        <Doodle name="bars" size={70} style={{ right: 64, top: 104 }} rotate={6} delay="0.3s" />
        <div className="flex max-w-[680px] flex-col gap-3">
          <h2 className={`relative ${h2}`}>
            Everything your campus talks about, in one place
            <Sparkle size={20} style={{ right: -8, top: -14 }} delay="0.4s" />
          </h2>
          <p className="m-0 text-[17px] leading-relaxed text-[#C8C0B8]">
            No more ideas lost in group chats. Every suggestion, project and event note stays searchable, so the next batch
            can build on it.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ title, text, cta, to, Icon }) => (
            <Link key={title} to={to} className={`flex flex-col gap-3.5 p-6 text-[#FFF8EC] transition hover:border-[#FFD54F]/40 hover:bg-[#211719] ${card}`}>
              <span className="landing-icon flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFD54F]/12 text-[#FFD54F]">
                <Icon className="h-6 w-6" />
              </span>
              <span className="text-xl font-bold">{title}</span>
              <span className="text-[15px] leading-relaxed text-[#C8C0B8]">{text}</span>
              <span className="mt-auto text-sm font-semibold text-[#FFD54F]">{cta} →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section id="how" className="relative mx-auto flex max-w-6xl flex-col gap-9 px-4 py-16 sm:px-6 lg:px-8 lg:py-[72px]">
        <Doodle name="clock" size={64} style={{ right: 64, top: 64 }} rotate={-6} delay="1.1s" />
        <div className="flex max-w-[680px] flex-col gap-3">
          <h2 className={h2}>
            From idea to impact{' '}
            <span className="landing-hand ml-2 hidden rotate-[-4deg] text-[28px] md:inline-block">in 5 steps</span>
          </h2>
          <p className="m-0 text-[17px] leading-relaxed text-[#C8C0B8]">
            Every idea moves through clear stages, so you always know where it stands and who decides next.
          </p>
        </div>
        <div className="flex flex-col gap-3.5">
          <div aria-hidden="true" className="relative hidden h-6 grid-cols-5 items-center gap-4 lg:grid">
            <div
              className="absolute top-[11px] h-0.5 rounded"
              style={{
                left: 38,
                right: 'calc((100% - 64px) / 5 - 38px)',
                background: 'linear-gradient(90deg, #E7E0D6, #93C5FD, #FCD34D, #FFD54F, #6EE7B7)',
                boxShadow: '0 0 12px rgba(255,213,79,0.55)',
              }}
            >
              <span className="landing-spark absolute -top-[5px] left-full -ml-1.5 h-3 w-3 rounded-full bg-[#FFF4B0] shadow-[0_0_14px_5px_rgba(255,213,79,0.85)]" />
            </div>
            {STEPS.map((s) => (
              <span
                key={s.status}
                className="relative ml-[30px] h-4 w-4 rounded-full border-[3px] bg-[#100D0E]"
                style={{ borderColor: s.dot, boxShadow: `0 0 10px ${s.dot}` }}
              />
            ))}
          </div>
          <ol className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((s, i) => (
              <li key={s.status} className={`flex flex-col gap-2.5 rounded-[14px] p-[22px] ${card}`}>
                <span className="flex flex-wrap items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 flex-none items-center justify-center rounded-full text-sm font-extrabold text-[#141008]"
                    style={{ background: s.dot }}
                  >
                    {i + 1}
                  </span>
                  <span className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: s.pillBg, color: s.pillFg }}>
                    {s.status}
                  </span>
                </span>
                <span className="text-[17px] font-bold">{s.title}</span>
                <span className="text-sm leading-relaxed text-[#C8C0B8]">{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── See it in action ───────── */}
      <section className="relative mx-auto flex max-w-6xl flex-col items-center gap-10 px-4 pb-[88px] pt-6 sm:px-6 lg:px-8">
        <div className="flex max-w-[680px] flex-col items-center gap-3 text-center">
          <h2 className={h2}>See it in action</h2>
          <p className="m-0 text-[17px] leading-relaxed text-[#C8C0B8]">
            Your dashboard shows trending ideas, teams that need you and what is happening on campus this week.
          </p>
          <Doodle name="trophy" size={64} style={{ right: 90, top: 40 }} rotate={8} delay="0.8s" />
        </div>
        <div aria-hidden="true" className="relative hidden h-0 w-full max-w-[980px] md:block">
          <span className="landing-hand absolute -left-5 -top-10 rotate-[-7deg] text-[26px]">your dashboard!</span>
          <svg width="70" height="56" viewBox="0 0 70 56" className="absolute -top-3 left-[60px]" fill="none" stroke="#E8C27A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4 C 10 30, 30 44, 60 46" />
            <path d="M50 38 60 46 49 52" />
          </svg>
        </div>
        <DashboardPreview />
        <p className="m-0 text-[13px] text-[#958B83]">Sample content from the demo.</p>
      </section>

      {/* ───────── Clubs ───────── */}
      <section id="clubs" className="border-y border-[#FFD54F]/10 bg-[#140F11]">
        <div className="relative mx-auto flex max-w-6xl flex-col gap-7 px-4 py-16 sm:px-6 lg:px-8">
          <Doodle name="calendar" size={56} style={{ right: 250, top: 46 }} rotate={-8} delay="0.2s" />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex max-w-[640px] flex-col gap-2.5">
              <h2 className="m-0 text-3xl font-extrabold leading-tight sm:text-4xl">Every club, one front door</h2>
              <p className="m-0 text-base leading-relaxed text-[#C8C0B8]">
                Apply once, then follow your application from shortlist to interview to result. Club leads run the whole
                recruitment round here.
              </p>
            </div>
            <Link
              to="/clubs"
              className="inline-flex min-h-11 items-center rounded-[10px] border border-[#FFD54F]/30 px-4 text-sm font-semibold text-[#FFE082] hover:bg-[#FFD54F]/10"
            >
              Browse all clubs →
            </Link>
          </div>
          <div
            className="landing-strip overflow-hidden"
            style={{
              maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
              WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
            }}
          >
            <div className="landing-track flex w-max gap-3 pr-3">
              {[false, true].map((dup) =>
                clubs.map((club) => (
                  <Link
                    key={`${dup ? 'dup-' : ''}${club.id}`}
                    to={`/clubs/${club.id}`}
                    aria-hidden={dup || undefined}
                    tabIndex={dup ? -1 : undefined}
                    className={`flex w-[300px] flex-none items-center gap-3 rounded-xl border border-[#FFD54F]/16 bg-[#1A1214] p-3.5 hover:border-[#FFD54F]/40 ${dup ? 'landing-dup' : ''}`}
                  >
                    <span
                      className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px] text-[13px] font-bold text-white"
                      style={{ background: club.accentColor }}
                    >
                      {club.logoCode}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-semibold">{club.name}</span>
                      <span className="truncate text-xs text-[#958B83]">{club.category}</span>
                    </span>
                  </Link>
                )),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Roles ───────── */}
      <section className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 pb-10 pt-20 sm:px-6 lg:px-8 lg:pt-[88px]">
        <Doodle name="handshake" size={76} style={{ right: 60, top: 66 }} delay="1.4s" />
        <h2 className={h2}>Made for everyone on campus</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {ROLES.map((r) => (
            <div key={r.who} className={`flex flex-col gap-3.5 p-6 ${card}`}>
              <span className="text-[13px] font-semibold text-[#FFD54F]">{r.who}</span>
              <span className="text-xl font-bold leading-snug">{r.title}</span>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {r.points.map((pt) => (
                  <li key={pt} className="flex gap-2.5 text-sm leading-normal text-[#E7E0D6]">
                    <Check className="mt-0.5 h-[18px] w-[18px] flex-none text-[#FFD54F]" strokeWidth={2.4} />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section id="faq" className="relative mx-auto flex max-w-[860px] flex-col gap-6 px-4 py-16 sm:px-6 lg:py-[72px]">
        <Doodle name="rocket" size={50} style={{ left: -64, top: 140 }} rotate={-20} delay="2s" />
        <h2 className="m-0 flex items-center justify-center gap-3 text-center text-3xl font-extrabold leading-tight sm:text-4xl">
          <svg className="landing-bob" aria-hidden="true" width="40" height="36" viewBox="0 0 40 36">
            <path d="M6 2 H34 A4 4 0 0 1 38 6 V22 A4 4 0 0 1 34 26 H16 L8 33 V26 H6 A4 4 0 0 1 2 22 V6 A4 4 0 0 1 6 2Z" fill="#FFD54F" />
            <text x="20" y="21" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="17" fontWeight="800" fill="#141008">
              ?
            </text>
          </svg>
          Questions students ask
        </h2>
        <div className="flex flex-col gap-2.5">
          {FAQS.map((f) => (
            <details key={f.q} className={`landing-faq rounded-xl border border-[#FFD54F]/16 bg-[#1A1214]`}>
              <summary className="flex min-h-14 items-center justify-between gap-4 px-5 text-base font-semibold">
                {f.q}
                <ChevronDown className="landing-chev h-[18px] w-[18px] flex-none text-[#FFD54F] transition-transform" />
              </summary>
              <p className="m-0 px-5 pb-[18px] text-[15px] leading-relaxed text-[#C8C0B8]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ───────── Closing banner ───────── */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div
          className="relative flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#FFD54F]/30 p-8 sm:p-12"
          style={{ background: 'radial-gradient(circle at 85% 50%, rgba(255,213,79,0.22) 0%, transparent 45%), #211719' }}
        >
          <Doodle name="plane" size={60} style={{ right: 36, top: -34 }} rotate={-10} delay="0.5s" />
          <Bulby />
          <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-2.5">
            <h2 className="m-0 text-3xl font-extrabold leading-tight sm:text-4xl">Got an idea for your campus?</h2>
            <p className="m-0 text-base leading-relaxed text-[#E7E0D6]">
              Post it in under a minute. Your classmates can upvote it and club leads take it forward.
            </p>
            <span className="landing-hand text-[22px]">Bulby is waiting for your first idea</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/login" className="inline-flex min-h-[52px] items-center rounded-xl bg-[#FFD54F] px-6 text-[15px] font-bold text-[#141008] hover:bg-[#FFE082]">
              Create your account
            </Link>
            <Link to="/ideas" className="inline-flex min-h-[52px] items-center rounded-xl border border-white/20 px-5 text-[15px] font-semibold hover:border-[#FFD54F]/55">
              See ideas first
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── Footer ───────── */}
      <footer className="border-t border-[#FFD54F]/12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-[13px] text-[#958B83] sm:px-6 lg:px-8">
          <span className="flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-flex">
              <img src={gearBrass} alt="" className="animate-gear-slow h-[22px] w-[22px] [animation-duration:24s]" />
              <img src={gearCopper} alt="" className="animate-gear-reverse -ml-[3px] mt-2 h-4 w-4 [animation-duration:15s]" />
            </span>
            <span className="font-bold tracking-[0.12em] text-[#FFF8EC]">REBUILT</span>
            Reimagine. Reconnect. Rebuild.
          </span>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <Link to="/ideas" className="text-[#C8C0B8] hover:text-[#FFE082]">Ideas</Link>
            <Link to="/projects" className="text-[#C8C0B8] hover:text-[#FFE082]">Projects</Link>
            <Link to="/clubs" className="text-[#C8C0B8] hover:text-[#FFE082]">Clubs</Link>
            <Link to="/discover" className="text-[#C8C0B8] hover:text-[#FFE082]">Discover</Link>
            <Link to="/login" className="text-[#C8C0B8] hover:text-[#FFE082]">Sign in</Link>
          </nav>
          <span className="inline-flex items-center gap-1.5">
            Made on campus with <Heart className="h-3 w-3 fill-[#FFD54F] text-[#FFD54F]" aria-label="love" /> · © 2026 REBUILT
          </span>
        </div>
      </footer>
    </div>
  )
}
