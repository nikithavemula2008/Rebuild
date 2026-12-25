import { Bell, BookOpen, Building2, Lightbulb, MessageSquare, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardPreview } from '@/components/landing/DashboardPreview'
import { Doodle, Sparkle } from '@/components/landing/Doodles'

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

const card = 'rounded-2xl border border-[#FFD54F]/16 bg-[#1A1214]'
const h2 = 'm-0 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[40px]'

export function FeaturesSection() {
  return (
    <>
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
    </>
  )
}
