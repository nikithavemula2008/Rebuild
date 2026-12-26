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
  Lightbulb,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LandingBackdrop } from '@/components/landing/LandingBackdrop'
import { LandingFooter, LandingHeader } from '@/components/landing/LandingShell'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/CampusContext'
import { DEMO_ADMIN_CREDENTIALS } from '@/data/mockData'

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
    color: 'bg-emerald-500/15 text-emerald-300',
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
    color: 'bg-emerald-500/15 text-emerald-300',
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
    loginAsAdmin,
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

  const [loginType, setLoginType] = useState<'student' | 'admin'>('student')
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [department, setDepartment] = useState(DEPARTMENTS[0])
  const [academicYear, setAcademicYear] = useState('2nd Year')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Contact form state
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactTopic, setContactTopic] = useState('General Inquiry')
  const [contactMessage, setContactMessage] = useState('')
  const [contactSent, setContactSent] = useState(false)

  const scrollToLogin = (targetMode: 'login' | 'register' = 'login') => {
    setMode(targetMode)
    setError(null)
    document.getElementById('login-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => emailInputRef.current?.focus(), 350)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      if (loginType === 'admin') {
        const result = await loginAsAdmin(email, password)
        if (!result.ok) {
          setError(result.error ?? "You don't have admin access")
          return
        }
        navigate('/admin')
        return
      }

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
    <div className="relative min-h-screen overflow-x-hidden bg-[#100C0B] text-[#FFF8EC]">
      <LandingBackdrop />
      <div className="relative z-10">
        <LandingHeader
        rightActions={
          currentUser ? (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => void logout()}>
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </Button>
              <Button asChild size="sm">
                <Link to="/dashboard">
                  Go to Dashboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          ) : undefined
        }
      />

      {/* Hero + Login Section */}
      <section id="top" className="relative overflow-hidden border-b border-[rgba(255,213,79,0.18)]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 85% at 72% 40%, rgba(46,18,28,0.6) 0%, rgba(28,13,19,0.8) 38%, #100D0E 80%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 72% 42%, rgba(255,213,79,0.16) 0%, rgba(255,181,46,0.06) 24%, transparent 52%)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Left Welcome & Campus Snapshot */}
            <div className="space-y-6 lg:col-span-7 lg:pt-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD54F]/35 bg-[#FFD54F]/8 px-3.5 py-1.5 text-[13px] font-medium text-[#FFE082]">
                <Sparkles className="h-3.5 w-3.5" />
                Student Innovation & Campus Collaboration Portal
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#FFF8EC] sm:text-5xl lg:text-[52px]">
                  Ideas. Collaboration. Experiences.{' '}
                  <span className="text-[#FFD54F]">One Campus.</span>
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-[#E7E0D6] sm:text-lg">
                  REBUILT is your centralized campus hub where students pitch improvement
                  ideas, recruit cross-department teammates for projects, share honest hackathon &
                  event playbooks, and connect with campus clubs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {currentUser ? (
                  <Button asChild size="lg" className="rounded-xl">
                    <Link to="/dashboard">
                      Continue as {currentUser.fullName.split(' ')[0]}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button size="lg" className="rounded-xl" onClick={() => scrollToLogin('login')}>
                    <LogIn className="h-4 w-4" />
                    Sign In to REBUILT
                  </Button>
                )}
                <Button asChild variant="outline" size="lg" className="rounded-xl">
                  <a href="#about">
                    <Compass className="h-4 w-4 text-[#FFD54F]" />
                    About the Platform
                  </a>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="lg"
                  className="rounded-xl text-[#E7E0D6] hover:text-[#FFE082]"
                >
                  <a href="#contact">Contact Support</a>
                </Button>
              </div>

              {/* Live Campus Metrics */}
              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {campusStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-3.5"
                  >
                    <p className="text-2xl font-bold text-[#FFF8EC]">{stat.value}</p>
                    <p className="mt-0.5 text-xs font-medium text-[#C8C0B8]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Login / Register Card */}
            <div id="login-card" className="lg:col-span-5">
              <Card className="mx-auto max-w-md border-[rgba(255,213,79,0.18)] shadow-sm">
                <CardContent className="p-6 sm:p-7">
                  {currentUser && (
                    <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-950/40 p-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar
                          name={currentUser.fullName}
                          src={currentUser.avatarUrl}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-emerald-200">
                            Signed in as {currentUser.fullName}
                          </p>
                          <p className="truncate text-[11px] text-emerald-300/90">
                            {currentUser.email}
                          </p>
                        </div>
                      </div>
                      <Button asChild size="sm" variant="secondary" className="shrink-0 text-xs">
                        <Link to="/dashboard">Open App</Link>
                      </Button>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-[#FFF8EC]">
                        {loginType === 'admin'
                          ? 'Admin Sign In'
                          : mode === 'login'
                            ? 'Student Sign In'
                            : 'Create Student Account'}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#958B83]">
                        {loginType === 'admin'
                          ? 'Restricted to authorized REBUILT administrators'
                          : isSupabaseReady
                            ? 'Authenticated via Supabase'
                            : 'Demo mode with localStorage persistence'}
                      </p>
                    </div>
                  </div>

                  {/* Student / Admin Toggle */}
                  <div className="mt-4 grid grid-cols-2 rounded-lg border border-[rgba(255,213,79,0.18)] bg-[#140F11] p-1 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginType('student')
                        setError(null)
                      }}
                      className={`rounded-md py-1.5 transition-colors ${
                        loginType === 'student'
                          ? 'bg-[#FFD54F] text-[#141008]'
                          : 'text-[#C8C0B8] hover:text-[#FFF8EC]'
                      }`}
                    >
                      Student Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginType('admin')
                        setMode('login')
                        setError(null)
                      }}
                      className={`rounded-md py-1.5 transition-colors ${
                        loginType === 'admin'
                          ? 'bg-[#FFD54F] text-[#141008]'
                          : 'text-[#C8C0B8] hover:text-[#FFF8EC]'
                      }`}
                    >
                      Admin Login
                    </button>
                  </div>

                  {loginType === 'student' && (
                    <div className="mt-3 grid grid-cols-2 rounded-lg bg-[#2A1D1B] p-1 text-sm font-medium">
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
                  )}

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
                              ? 'Minimum 6 characters'
                              : 'Enter any password in demo'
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

                    {error && (
                      <p className="rounded-lg border border-red-400/30 bg-red-950/50 px-3 py-2 text-xs text-red-200">
                        {error}
                      </p>
                    )}

                    <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                      {loginType === 'admin' ? (
                        <>
                          <ShieldCheck className="h-4 w-4" />
                          {submitting ? 'Verifying admin...' : 'Sign In as Admin'}
                        </>
                      ) : mode === 'login' ? (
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

                  {!isSupabaseReady && loginType === 'student' && (
                    <div className="mt-6 border-t border-[rgba(255,213,79,0.18)] pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                        Instant Demo Student Login
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#958B83]">
                        Click any profile below to enter immediately or sign in above with their
                        email (e.g. aarav.mehta@campus.edu).
                      </p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {users
                          .filter((u) => u.role !== 'admin')
                          .slice(0, 4)
                          .map((user) => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => handleDemoLogin(user.id)}
                            className="flex items-center gap-2.5 rounded-lg border border-[rgba(255,213,79,0.18)] bg-[#190B12]/80 p-2 text-left transition-colors hover:border-[#FFD54F]/50 hover:bg-[#FFD54F]/10"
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

                  {!isSupabaseReady && loginType === 'admin' && (
                    <div className="mt-5 rounded-xl border border-[rgba(255,213,79,0.28)] bg-[#190B12]/90 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD54F]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FFD54F]">
                            Demo Login · Local Mode
                          </span>
                          <p className="mt-1 text-xs font-semibold text-[#FFF8EC]">
                            Demo Admin Account (Vikram Rao)
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEmail(DEMO_ADMIN_CREDENTIALS.email)
                            setPassword(DEMO_ADMIN_CREDENTIALS.password)
                            setError(null)
                          }}
                        >
                          Use demo admin
                        </Button>
                      </div>
                      <div className="mt-2.5 space-y-1 rounded-lg border border-[rgba(255,213,79,0.14)] bg-[#100D0E]/70 px-3 py-2 text-xs text-[#C8C0B8]">
                        <p>
                          Email:{' '}
                          <code className="font-mono text-[#FFF8EC]">
                            {DEMO_ADMIN_CREDENTIALS.email}
                          </code>
                        </p>
                        <p>
                          Password:{' '}
                          <code className="font-mono text-[#FFF8EC]">
                            {DEMO_ADMIN_CREDENTIALS.password}
                          </code>
                        </p>
                      </div>
                      <p className="mt-2 text-[11px] text-[#958B83]">
                        Separate from student Aarav Mehta. This demo login is for local review and
                        will use real Supabase auth once configured.
                      </p>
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
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFD54F] text-xs font-bold text-[#100D0E]">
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
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-400/30 bg-emerald-950/40 p-3.5 text-xs text-emerald-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <div>
                      <p className="font-semibold">Your message has been sent!</p>
                      <p className="mt-0.5 text-emerald-300/90">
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

      <LandingFooter />
      </div>
    </div>
  )
}
