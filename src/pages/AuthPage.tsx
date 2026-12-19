import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  EyeOff,
  FolderKanban,
  GraduationCap,
  Lightbulb,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Artificial Intelligence & Data Science',
  'Electronics & Communication',
  'Information Technology',
  'Mechanical Engineering',
  'Civil Engineering',
  'Biotechnology',
]

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate']

const HIGHLIGHTS = [
  {
    title: 'Ideas & Suggestions',
    desc: 'Pitch club and campus improvements, gather student votes, and track them to implementation.',
    icon: Lightbulb,
    color: 'bg-[#FFD54F]/12 text-[#FFD54F]',
  },
  {
    title: 'Project Collaboration',
    desc: 'Find teammates across departments by tech stack, timeline, and open roles.',
    icon: FolderKanban,
    color: 'bg-emerald-50 text-[#059669]',
  },
  {
    title: 'Event Experiences',
    desc: 'Learn from peer hackathon playbooks, prep tips, and honest post-event takeaways.',
    icon: BookOpen,
    color: 'bg-[#FFD54F]/12 text-[#FFD54F]',
  },
  {
    title: 'Clubs & Discussions',
    desc: 'Explore active campus chapters, RSVP to upcoming sessions, and ask questions.',
    icon: MessageSquare,
    color: 'bg-emerald-50 text-[#059669]',
  },
]

const ABOUT_PILLARS = [
  {
    title: 'Built for Students & Builders',
    desc: 'Stop losing hackathon teammates, notes, and project ideas in scattered group chats. Discover peers ready to build across every branch and year.',
    icon: Users,
  },
  {
    title: 'Connected Campus Chapters',
    desc: 'Every technical, cultural, and entrepreneurship club shares announcements, events, and open initiatives in one transparent directory.',
    icon: Building2,
  },
  {
    title: 'Peer-Verified Knowledge',
    desc: 'Read real preparation tips, competition recaps, and campus guides contributed directly by seniors and club leads.',
    icon: ShieldCheck,
  },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Sign in with your college ID',
    desc: 'Use your @campus.edu email to log in, register a new profile, or jump straight in using a demo student profile.',
  },
  {
    step: '02',
    title: 'Explore or share on campus',
    desc: 'Browse open projects, upvote campus ideas, read event playbooks, or publish your own post in seconds.',
  },
  {
    step: '03',
    title: 'Collaborate & build together',
    desc: 'Apply to join project squads, connect with club coordinators, and bookmark resources for later.',
  },
]

const CONTACT_ITEMS = [
  {
    label: 'Student Support Email',
    value: 'support@campus.edu',
    helper: 'Account help, feedback, and general questions',
    href: 'mailto:support@campus.edu',
    icon: Mail,
  },
  {
    label: 'Clubs & Partnerships',
    value: 'clubs@campus.edu',
    helper: 'Register a new campus chapter or club lead account',
    href: 'mailto:clubs@campus.edu',
    icon: Building2,
  },
  {
    label: 'Campus Helpdesk',
    value: '+91 80 4123 7890',
    helper: 'Direct student coordinator desk line',
    href: 'tel:+918041237890',
    icon: Phone,
  },
  {
    label: 'Campus Office',
    value: 'Student Innovation Center, Room 204',
    helper: 'Main Academic Block, 2nd Floor',
    icon: MapPin,
  },
  {
    label: 'Support Hours',
    value: 'Mon – Fri · 9:00 AM – 6:00 PM',
    helper: 'Typical email response within 1 business day',
    icon: Clock,
  },
]

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Contact', href: '#contact' },
]

export function AuthPage() {
  const {
    users,
    currentUser,
    ideas,
    projects,
    experiences,
    clubs,
    loginDemoUser,
    loginWithEmail,
    registerAccount,
    logout,
    showToast,
    isSupabaseReady,
  } = useCampus()

  const navigate = useNavigate()
  const location = useLocation()
  const emailInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!location.hash) return
    const target = document.getElementById(location.hash.slice(1))
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location.hash])

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [department, setDepartment] = useState(DEPARTMENTS[0])
  const [academicYear, setAcademicYear] = useState('2nd Year')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Contact form state
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactTopic, setContactTopic] = useState('General Inquiry')
  const [contactMessage, setContactMessage] = useState('')
  const [contactSent, setContactSent] = useState(false)

  const scrollToLogin = (targetMode: 'login' | 'register' = 'login') => {
    setMode(targetMode)
    setError(null)
    setMobileMenuOpen(false)
    document.getElementById('login-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => emailInputRef.current?.focus(), 350)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)
    try {
      const result =
        mode === 'login'
          ? await loginWithEmail(email, password)
          : await registerAccount({
              fullName,
              email,
              password,
              department,
              academicYear,
            })

      if (!result.ok) {
        setError(result.error ?? 'Authentication failed.')
        return
      }
      if (result.notice) {
        setNotice(result.notice)
        setMode('login')
        setPassword('')
        return
      }
      navigate('/')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoLogin = (userId: string) => {
    loginDemoUser(userId)
    navigate('/')
  }

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return
    setContactSent(true)
    showToast(
      'Message received!',
      `Thanks ${contactName.trim()}, our campus team will reply to ${contactEmail.trim()} soon.`,
      'success',
    )
    setContactName('')
    setContactEmail('')
    setContactTopic('General Inquiry')
    setContactMessage('')
  }

  const campusStats = [
    { label: 'Active Ideas', value: ideas.length },
    { label: 'Open Projects', value: projects.length },
    { label: 'Event Notes', value: experiences.length },
    { label: 'Campus Clubs', value: clubs.length },
  ]

  return (
    <div className="min-h-screen bg-[#100D0E] text-[#FFF8EC]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[rgba(255,213,79,0.18)] bg-[#100D0E]/90 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFD54F] text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-[#FFF8EC]">
                REBUILT
              </span>
              <span className="hidden text-[11px] font-medium text-[#958B83] sm:block">
                Reimagine. Reconnect. Rebuild.
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Landing navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#C8C0B8] transition-colors hover:text-[#FFD54F]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {currentUser ? (
              <>
                <Button variant="outline" size="sm" onClick={() => void logout()}>
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </Button>
                <Button asChild size="sm">
                  <Link to="/">
                    Go to Dashboard
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => scrollToLogin('register')}>
                  Register
                </Button>
                <Button size="sm" onClick={() => scrollToLogin('login')}>
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-lg border border-[rgba(255,213,79,0.18)] p-2 text-[#E7E0D6] hover:bg-[#190B12] md:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-[rgba(255,213,79,0.18)] bg-[#211719] px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#E7E0D6] hover:bg-[#190B12] hover:text-[#FFD54F]"
                >
                  {link.label}
                </a>
              ))}
              <div className="flex gap-2 pt-2">
                {currentUser ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setMobileMenuOpen(false)
                        void logout()
                      }}
                    >
                      Sign Out
                    </Button>
                    <Button asChild size="sm" className="flex-1">
                      <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                        Dashboard
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => scrollToLogin('register')}
                    >
                      Register
                    </Button>
                    <Button size="sm" className="flex-1" onClick={() => scrollToLogin('login')}>
                      Sign In
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero + Login Section */}
      <section id="top" className="border-b border-[rgba(255,213,79,0.18)] bg-gradient-to-b from-white to-[#F8FAFC]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Left Welcome & Campus Snapshot */}
            <div className="space-y-6 lg:col-span-7 lg:pt-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD54F]/30 bg-[#FFD54F]/12/80 px-3 py-1 text-xs font-semibold text-[#FFD54F]">
                <Sparkles className="h-3.5 w-3.5" />
                Student Innovation & Campus Collaboration Portal
              </div>

              <div className="space-y-4">
                <h1 className="text-3xl font-bold tracking-tight text-[#FFF8EC] sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
                  Ideas. Collaboration. Experiences.{' '}
                  <span className="text-[#FFD54F]">One Campus.</span>
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-[#C8C0B8]">
                  REBUILT is your centralized campus hub where students pitch improvement
                  ideas, recruit cross-department teammates for projects, share honest hackathon &
                  event playbooks, and connect with campus clubs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {currentUser ? (
                  <Button asChild size="lg">
                    <Link to="/">
                      Continue as {currentUser.fullName.split(' ')[0]}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button size="lg" onClick={() => scrollToLogin('login')}>
                    <LogIn className="h-4 w-4" />
                    Sign In to REBUILT
                  </Button>
                )}
                <Button asChild variant="outline" size="lg">
                  <a href="#about">
                    <Compass className="h-4 w-4" />
                    About the Platform
                  </a>
                </Button>
                <Button asChild variant="ghost" size="lg">
                  <a href="#contact">Contact Support</a>
                </Button>
              </div>

              {/* Live Campus Metrics */}
              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {campusStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                  >
                    <p className="text-2xl font-bold text-[#FFF8EC]">{stat.value}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#958B83]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Login / Register Card */}
            <div id="login-card" className="lg:col-span-5">
              <Card className="mx-auto max-w-md border-[rgba(255,213,79,0.18)] shadow-sm">
                <CardContent className="p-6 sm:p-7">
                  {currentUser && (
                    <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar
                          name={currentUser.fullName}
                          src={currentUser.avatarUrl}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-emerald-950">
                            Signed in as {currentUser.fullName}
                          </p>
                          <p className="truncate text-[11px] text-emerald-700">
                            {currentUser.email}
                          </p>
                        </div>
                      </div>
                      <Button asChild size="sm" variant="secondary" className="shrink-0 text-xs">
                        <Link to="/">Open App</Link>
                      </Button>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-[#FFF8EC]">
                        {mode === 'login' ? 'Student Sign In' : 'Create Student Account'}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#958B83]">
                        {isSupabaseReady
                          ? 'Authenticated via Supabase'
                          : 'Demo mode with localStorage persistence'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 rounded-lg bg-[#2A1D1B] p-1 text-sm font-medium">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login')
                        setError(null)
                      }}
                      className={`rounded-md py-1.5 transition-colors ${
                        mode === 'login' ? 'bg-[#211719] text-[#FFF8EC] shadow-xs' : 'text-[#C8C0B8]'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('register')
                        setError(null)
                      }}
                      className={`rounded-md py-1.5 transition-colors ${
                        mode === 'register' ? 'bg-[#211719] text-[#FFF8EC] shadow-xs' : 'text-[#C8C0B8]'
                      }`}
                    >
                      Register
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                    {mode === 'register' && (
                      <>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                            Full Name
                          </label>
                          <Input
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Priya Deshmukh"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                              Department
                            </label>
                            <Select
                              value={department}
                              onChange={(e) => setDepartment(e.target.value)}
                            >
                              {DEPARTMENTS.map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </Select>
                          </div>
                          <div>
                            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                              Academic Year
                            </label>
                            <Select
                              value={academicYear}
                              onChange={(e) => setAcademicYear(e.target.value)}
                            >
                              {YEARS.map((y) => (
                                <option key={y} value={y}>
                                  {y}
                                </option>
                              ))}
                            </Select>
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                        College Email
                      </label>
                      <Input
                        ref={emailInputRef}
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aarav.mehta@campus.edu"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                        Password
                      </label>
                      <div className="relative">
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pr-9"
                          placeholder={
                            mode === 'register'
                              ? 'Minimum 8 characters'
                              : 'Enter your password'
                          }
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#958B83] hover:text-[#C8C0B8]"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {notice && (
                      <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                        {notice}
                      </p>
                    )}
                    {error && (
                      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                      {mode === 'login' ? (
                        <>
                          <LogIn className="h-4 w-4" />
                          {submitting ? 'Signing in...' : 'Sign In to REBUILT'}
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-4 w-4" />
                          {submitting ? 'Creating account...' : 'Create Student Account'}
                        </>
                      )}
                    </Button>
                  </form>

                  {!isSupabaseReady && (
                    <div className="mt-6 border-t border-[rgba(255,213,79,0.18)] pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                        Instant Demo Student Login
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#958B83]">
                        Click any profile below to enter immediately or sign in above with their
                        email (e.g. aarav.mehta@campus.edu).
                      </p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {users.slice(0, 4).map((user) => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => handleDemoLogin(user.id)}
                            className="flex items-center gap-2.5 rounded-lg border border-[rgba(255,213,79,0.18)] bg-[#190B12]/80 p-2 text-left transition-colors hover:border-[#4F46E5] hover:bg-[#FFD54F]/10"
                          >
                            <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#FFF8EC]">
                                {user.fullName}
                              </p>
                              <p className="truncate text-[11px] text-[#958B83]">
                                {user.academicYear}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* About the Website Section */}
      <section id="about" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#FFD54F]">
            About REBUILT
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-[#FFF8EC] sm:text-3xl">
            Why we built one home for campus life and innovation
          </h2>
          <p className="text-sm leading-relaxed text-[#C8C0B8] sm:text-base">
            Campus initiatives often live across disconnected chat threads, spreadsheets, and
            notice boards. REBUILT brings students, club leads, and project teams onto a
            single verified platform so great ideas turn into real collaborations.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {ABOUT_PILLARS.map((pillar) => {
            const Icon = pillar.icon
            return (
              <Card key={pillar.title}>
                <CardContent className="p-6">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFD54F]/12 text-[#FFD54F]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#FFF8EC]">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C8C0B8]">{pillar.desc}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Core Features Section */}
      <section id="features" className="border-y border-[rgba(255,213,79,0.18)] bg-[#211719]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
                Platform Capabilities
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-[#FFF8EC] sm:text-3xl">
                Everything students need after signing in
              </h2>
            </div>
            {!currentUser && (
              <Button variant="soft" onClick={() => scrollToLogin('login')}>
                Sign In to Explore
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#100D0E] p-5 transition-colors hover:border-[#FFD54F]/30 hover:bg-[#211719]"
                >
                  <div
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${item.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-semibold text-[#FFF8EC]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C8C0B8]">{item.desc}</p>
                </div>
              )
            })}
          </div>

          {/* How It Works */}
          <div id="how-it-works" className="mt-12 rounded-2xl border border-[rgba(255,213,79,0.18)] bg-[#100D0E] p-6 sm:p-8">
            <h3 className="text-lg font-bold text-[#FFF8EC]">How REBUILT Works</h3>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS.map((item) => (
                <div key={item.step} className="flex gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFD54F] text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-[#FFF8EC]">{item.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#C8C0B8]">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Details & Inquiry Form Section */}
      <section id="contact" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-5 lg:col-span-5">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#FFD54F]">
                Contact & Support
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-[#FFF8EC] sm:text-3xl">
                Get in touch with the REBUILT team
              </h2>
              <p className="text-sm leading-relaxed text-[#C8C0B8]">
                Have questions about student accounts, onboarding your campus club, or reporting an
                issue? Reach out directly using any channel below.
              </p>
            </div>

            <div className="space-y-3">
              {CONTACT_ITEMS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3.5 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFD54F]/12 text-[#FFD54F]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#958B83]">{item.label}</p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="mt-0.5 block text-sm font-semibold text-[#FFF8EC] hover:text-[#FFD54F]"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="mt-0.5 text-sm font-semibold text-[#FFF8EC]">{item.value}</p>
                      )}
                      <p className="mt-0.5 text-xs text-[#958B83]">{item.helper}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div className="lg:col-span-7">
            <Card>
              <CardContent className="p-6 sm:p-8">
                <h3 className="text-lg font-bold text-[#FFF8EC]">Send a Message</h3>
                <p className="mt-1 text-xs text-[#958B83]">
                  Questions about login access, club listings, or collaboration features? Drop a
                  note for our student coordinators.
                </p>

                {contactSent && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                    <div>
                      <p className="font-semibold">Your message has been sent!</p>
                      <p className="mt-0.5 text-emerald-700">
                        Our REBUILT student team will review it and follow up via email.
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                        Your Name
                      </label>
                      <Input
                        required
                        value={contactName}
                        onChange={(e) => {
                          setContactName(e.target.value)
                          setContactSent(false)
                        }}
                        placeholder="e.g. Ananya Sharma"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                        Email Address
                      </label>
                      <Input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => {
                          setContactEmail(e.target.value)
                          setContactSent(false)
                        }}
                        placeholder="you@campus.edu"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Topic</label>
                    <Select
                      value={contactTopic}
                      onChange={(e) => setContactTopic(e.target.value)}
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Login & Account Help">Login & Account Help</option>
                      <option value="Club Onboarding">Club & Chapter Onboarding</option>
                      <option value="Feedback & Suggestions">Feedback & Suggestions</option>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                      Message
                    </label>
                    <Textarea
                      required
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => {
                        setContactMessage(e.target.value)
                        setContactSent(false)
                      }}
                      placeholder="Write your question, club onboarding request, or feedback..."
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#958B83]">
                      Or email directly at{' '}
                      <a
                        href="mailto:support@campus.edu"
                        className="font-medium text-[#FFD54F] hover:underline"
                      >
                        support@campus.edu
                      </a>
                    </span>
                    <Button type="submit" size="lg">
                      <Send className="h-4 w-4" />
                      Send Message
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[rgba(255,213,79,0.18)] bg-[#211719]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-[#958B83] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFD54F] text-white">
              <GraduationCap className="h-4 w-4" />
            </span>
            <div>
              <span className="font-semibold text-[#FFF8EC]">REBUILT</span>
              <span className="ml-2 text-[#958B83]">
                Reimagine. Reconnect. Rebuild.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-[#FFD54F]">
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => scrollToLogin('login')}
              className="font-medium text-[#FFD54F] hover:underline"
            >
              Student Login
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
