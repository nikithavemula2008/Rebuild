import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  FolderKanban,
  GraduationCap,
  HeartHandshake,
  Layers,
  Lightbulb,
  LogIn,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '@/components/ui/reveal'

const DIFFERENTIATORS = [
  {
    title: 'Student-Powered Innovation',
    desc: 'Every student has the ability to identify problems and suggest improvements. REBUILT encourages students to think beyond conventional approaches and contribute creative solutions.',
    icon: Sparkles,
  },
  {
    title: 'One Platform, Multiple Opportunities',
    desc: "Students don't need different platforms for sharing ideas, finding teammates, and learning from previous events. Everything is available in one community.",
    icon: Layers,
  },
  {
    title: 'From Ideas to Implementation',
    desc: 'Ideas should not simply remain as posts. Students should be able to discuss suggestions, receive feedback, connect with interested people, and work towards implementation.',
    icon: Rocket,
  },
  {
    title: 'Learning Through Experiences',
    desc: 'Students can share what they learned from workshops, hackathons, technical events, cultural festivals, and other college activities so that future participants can benefit.',
    icon: BookOpen,
  },
]

const IDEA_CATEGORIES = [
  {
    code: 'A',
    title: 'Club and Chapter Improvements',
    icon: Users,
    items: [
      'Suggestions to improve club activities',
      'New workshop and competition concepts',
      'Better ways to engage members',
      'Ideas for increasing participation',
      'Innovative ways to organize events',
    ],
  },
  {
    code: 'B',
    title: 'Campus Improvements',
    icon: Compass,
    items: [
      'Solutions to everyday student problems',
      'Better campus facilities and services',
      'Digital solutions for student convenience',
      'Sustainability and environmental initiatives',
    ],
  },
  {
    code: 'C',
    title: 'Technology and Innovation',
    icon: Cpu,
    items: [
      'AI-based applications',
      'Automation solutions',
      'Smart campus systems',
      'New software and hardware concepts',
      'Research-oriented innovations',
    ],
  },
  {
    code: 'D',
    title: 'Community and Social Impact',
    icon: HeartHandshake,
    items: [
      'Student mentorship initiatives',
      'Peer-learning communities',
      'Social awareness campaigns',
      'Collaborative volunteering initiatives',
    ],
  },
]

const MAIN_SECTIONS = [
  {
    badge: 'IDEA HUB',
    title: 'Share Your Ideas',
    to: '/ideas',
    cta: 'Open Idea Hub',
    icon: Lightbulb,
    desc: 'Have an idea to improve a club, chapter, event, or any aspect of college life? Share it with the student community. Describe the problem, propose your solution, and let others explore and contribute to your idea.',
    points: [
      'Submit new ideas',
      'Select relevant domains',
      'Explain the problem they identified',
      'Describe their proposed solution',
      'Receive feedback and suggestions',
      'Explore ideas shared by others',
    ],
  },
  {
    badge: 'PROJECT COLLABORATION',
    title: 'Build Together',
    to: '/projects',
    cta: 'Explore Projects',
    icon: FolderKanban,
    desc: 'Great projects are built through collaboration. Share your project concepts, discover students with similar interests, find teammates, and turn your ideas into working projects.',
    points: [
      'Share project concepts',
      'Describe project objectives',
      'Mention required skills',
      'Find interested collaborators',
      'Connect with students',
      'Share project progress and outcomes',
    ],
  },
  {
    badge: 'EVENT EXPERIENCES',
    title: 'Learn From Experiences',
    to: '/experiences',
    cta: 'Read Experiences',
    icon: BookOpen,
    desc: 'Every college event creates an opportunity to learn. Share your experiences, preparation strategies, useful tips, and lessons learned so that other students can make the most of future events.',
    points: [
      'Share event experiences',
      'Provide preparation tips',
      'Share hackathon and competition strategies',
      'Recommend useful resources',
      'Discuss what worked and what could be improved',
      'Help juniors and future participants',
    ],
  },
]

const WORKFLOW_STEPS = [
  {
    step: '01',
    label: 'DISCOVER',
    desc: 'Explore ideas, projects, suggestions, and experiences shared by other students.',
  },
  {
    step: '02',
    label: 'CONTRIBUTE',
    desc: 'Choose the appropriate section and share your own idea, project, or event experience.',
  },
  {
    step: '03',
    label: 'CONNECT',
    desc: 'Interact with students who have similar interests and provide constructive feedback.',
  },
  {
    step: '04',
    label: 'COLLABORATE',
    desc: 'Find teammates, discuss solutions, and work together on promising ideas and projects.',
  },
  {
    step: '05',
    label: 'CREATE IMPACT',
    desc: 'Develop ideas into meaningful projects, improvements, and initiatives that benefit the college community.',
  },
]

const GOOD_IDEA_PILLARS = [
  {
    num: '1',
    title: 'PROBLEM',
    desc: 'What issue or opportunity have you identified?',
  },
  {
    num: '2',
    title: 'CREATIVITY',
    desc: 'What makes your approach different?',
  },
  {
    num: '3',
    title: 'FEASIBILITY',
    desc: 'Can your idea realistically be implemented?',
  },
  {
    num: '4',
    title: 'IMPACT',
    desc: 'Who will benefit from your idea?',
  },
  {
    num: '5',
    title: 'EXECUTION',
    desc: 'How could the idea be developed or implemented?',
  },
]

const GUIDELINES = [
  'Share original ideas or properly acknowledge existing sources.',
  'Keep suggestions constructive and respectful.',
  'Provide clear and meaningful descriptions.',
  'Avoid spam and unrelated content.',
  "Respect other students' contributions.",
  'Support collaboration rather than competition.',
  'Share genuine experiences and useful information.',
]

export function DiscoverPage() {
  return (
    <div className="min-h-screen bg-[#100D0E] text-[#FAF7F2]">
      {/* Sticky Header Preserving REBUILT Branding */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#100D0E]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#FFD54F]/30 bg-[#FFD54F]/10 text-[#FFD54F]">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-base font-bold tracking-[0.12em] text-[#FAF7F2]">REBUILT</span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#FAF7F2] transition-colors hover:border-[#FFD54F]/45 hover:bg-white/10 sm:text-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#FFD54F]" />
              Back to Home
            </Link>
            <Link
              to="/dashboard"
              className="hidden items-center gap-1.5 rounded-lg bg-[#FFD54F] px-3.5 py-1.5 text-xs font-semibold text-[#141008] transition-colors hover:bg-[#FFE082] sm:inline-flex sm:text-sm"
            >
              Explore Community
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#FAF7F2] transition-colors hover:border-[#FFD54F]/45 hover:bg-white/10 sm:text-sm"
            >
              <LogIn className="h-3.5 w-3.5 text-[#FFD54F]" />
              <span className="hidden sm:inline">Sign In</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 1. Hero / Introduction */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#190B12] via-[#140B0F] to-[#100D0E]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 15%, rgba(255, 213, 79, 0.14) 0%, rgba(255, 181, 46, 0.04) 38%, transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD54F]/30 bg-[#FFD54F]/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#FFE082]">
            <Sparkles className="h-3.5 w-3.5" />
            Student Innovation &amp; Collaboration Ecosystem
          </div>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#FAF7F2] sm:text-5xl lg:text-6xl">
            Discover <span className="text-[#FFD54F]">REBUILT</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-lg font-medium text-[#FFE082] sm:text-xl">
            &ldquo;Every great change begins with an idea. Every great idea deserves a place to
            grow.&rdquo;
          </p>

          <div className="mx-auto mt-7 max-w-3xl space-y-4 text-sm leading-relaxed text-[#E7E0D6]/85 sm:text-base">
            <p>
              REBUILT is a student-driven innovation and collaboration platform designed to
              transform the way students contribute to their college communities.
            </p>
            <p>
              It provides a common space where students can share innovative ideas, suggest
              improvements for clubs and chapters, find project collaborators, and exchange
              valuable experiences from college events.
            </p>
            <p>
              Instead of keeping ideas limited to conversations, REBUILT gives students an
              opportunity to express, develop, share, and turn their thoughts into meaningful
              contributions.
            </p>
          </div>
        </div>
      </section>

      {/* 2. What Makes REBUILT Different? */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#FFD54F]">
            Core Purpose
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAF7F2] sm:text-3xl">
            What Makes REBUILT Different?
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {DIFFERENTIATORS.map((item, idx) => {
            const Icon = item.icon
            return (
              <Reveal key={item.title} delayMs={idx * 80}>
                <div className="group h-full rounded-2xl border border-white/10 bg-[#171214] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFD54F]/40 hover:bg-[#1D1518]">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFD54F]/25 bg-[#FFD54F]/10 text-[#FFD54F] transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#FAF7F2]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#E7E0D6]/80">{item.desc}</p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* 3. Think Beyond the Ordinary */}
      <section className="border-y border-white/10 bg-[#150E12]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#FFD54F]">
              How Innovative Should Your Ideas Be?
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAF7F2] sm:text-3xl">
              Think Beyond the Ordinary
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E7E0D6]/85 sm:text-base">
              REBUILT encourages ideas that are creative, practical, meaningful, and capable of
              improving the student community.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {IDEA_CATEGORIES.map((cat, idx) => {
              const Icon = cat.icon
              return (
                <Reveal key={cat.code} delayMs={idx * 80}>
                  <div className="h-full rounded-2xl border border-white/10 bg-[#1B1217] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFD54F]/35">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#FFD54F]/30 bg-[#FFD54F]/10 text-xs font-bold text-[#FFD54F]">
                        {cat.code}
                      </span>
                      <Icon className="h-4 w-4 text-[#FFE082]" />
                      <h3 className="text-base font-semibold text-[#FAF7F2]">{cat.title}</h3>
                    </div>
                    <ul className="mt-4 space-y-2 text-sm text-[#E7E0D6]/80">
                      {cat.items.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFD54F]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-[#FFD54F]/25 bg-[#FFD54F]/[0.06] px-6 py-4 text-center">
            <p className="text-sm font-medium text-[#FFE082] sm:text-base">
              Ideas do not need to be completely revolutionary. Even a small improvement that solves
              a genuine problem can be innovative.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Explore the Three Main Sections of REBUILT */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#FFD54F]">
            Platform Pillars
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAF7F2] sm:text-3xl">
            Explore the Three Main Sections of REBUILT
          </h2>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {MAIN_SECTIONS.map((sec, idx) => {
            const Icon = sec.icon
            return (
              <Reveal key={sec.badge} delayMs={idx * 90}>
                <div className="group flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#171214] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#FFD54F]/45">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full border border-[#FFD54F]/30 bg-[#FFD54F]/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-[#FFD54F]">
                        {sec.badge}
                      </span>
                      <Icon className="h-5 w-5 text-[#FFD54F] transition-transform duration-200 group-hover:scale-110" />
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-[#FAF7F2]">{sec.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#E7E0D6]/80">{sec.desc}</p>

                    <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-[#E7E0D6]/85">
                      {sec.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FFD54F]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={sec.to}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border border-[#FFD54F]/35 bg-[#FFD54F]/10 px-4 py-2.5 text-xs font-semibold text-[#FFE082] transition-all duration-200 hover:bg-[#FFD54F] hover:text-[#141008] active:scale-[0.98]"
                  >
                    {sec.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* 5. How Does REBUILT Work? */}
      <section className="border-y border-white/10 bg-[#140D11]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#FFD54F]">
              Step-by-Step Process
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAF7F2] sm:text-3xl">
              How Does REBUILT Work?
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((item, idx) => (
              <Reveal key={item.step} delayMs={idx * 85}>
                <div className="h-full rounded-2xl border border-white/10 bg-[#1A1216] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFD54F]/40">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFD54F] text-xs font-bold text-[#141008]">
                    {item.step}
                  </span>
                  <p className="mt-3 text-xs font-bold tracking-wider text-[#FFE082]">
                    STEP {item.step} &ndash; {item.label}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#E7E0D6]/80">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. What Makes a Good Idea? */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#FFD54F]">
            What Makes a Good Idea?
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAF7F2] sm:text-3xl">
            An Idea Worth Sharing Has Five Things
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {GOOD_IDEA_PILLARS.map((pillar, idx) => (
            <Reveal key={pillar.num} delayMs={idx * 75}>
              <div className="h-full rounded-2xl border border-white/10 bg-[#171214] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFD54F]/35">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-[#FFD54F]" />
                  <span className="text-xs font-bold tracking-wider text-[#FFD54F]">
                    {pillar.num}. {pillar.title}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#E7E0D6]/85">{pillar.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center text-base font-semibold text-[#FFE082] sm:text-lg">
          &ldquo;Don&apos;t wait for a perfect idea. Start with a problem worth solving.&rdquo;
        </p>
      </section>

      {/* 7. Community Guidelines */}
      <section className="border-t border-white/10 bg-[#150E12]">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#FFD54F]" />
            <h2 className="text-xl font-bold text-[#FAF7F2] sm:text-2xl">Community Guidelines</h2>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {GUIDELINES.map((rule) => (
              <li
                key={rule}
                className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#1B1217] px-4 py-3 text-sm text-[#E7E0D6]/85"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD54F]" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. Final Call-to-Action Section */}
      <section className="relative overflow-hidden border-t border-white/10 bg-gradient-to-b from-[#190B12] to-[#100D0E]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(255, 213, 79, 0.12) 0%, transparent 65%)',
          }}
        />
        <div className="relative mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-[#FAF7F2] sm:text-4xl">
            Your Ideas Can Rebuild the Future.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#E7E0D6]/85 sm:text-base">
            Whether it&apos;s a small suggestion, a creative project, or an experience worth
            sharing, your contribution can make a difference. Join the community and become a part
            of something bigger.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              to="/dashboard"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD54F] px-6 py-3 text-sm font-semibold text-[#141008] shadow-[0_0_26px_rgba(255,213,79,0.28)] transition-all hover:bg-[#FFE082] sm:w-auto"
            >
              Explore Community
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/create"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-black/35 px-6 py-3 text-sm font-semibold text-[#FAF7F2] transition-colors hover:border-[#FFD54F]/50 hover:bg-white/10 sm:w-auto"
            >
              <Lightbulb className="h-4 w-4 text-[#FFD54F]" />
              Share Your First Idea
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
