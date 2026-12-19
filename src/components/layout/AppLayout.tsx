import { useMemo, useRef, useState } from 'react'
import {
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  FolderKanban,
  GraduationCap,
  Home,
  Info,
  Lightbulb,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Search,
  User,
  X,
} from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AuthDialog } from '@/components/shared/AuthDialog'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ToastViewport } from '@/components/ui/toast-viewport'
import { useCampus } from '@/context/campus-context'
import { cn, formatRelativeDate } from '@/lib/utils'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home / Dashboard', icon: Home, end: true },
  { to: '/ideas', label: 'Ideas & Suggestions', icon: Lightbulb },
  { to: '/projects', label: 'Project Collaboration', icon: FolderKanban },
  { to: '/experiences', label: 'Event Experiences', icon: BookOpen },
  { to: '/discussions', label: 'Discussions', icon: MessageSquare },
  { to: '/clubs', label: 'Clubs & Chapters', icon: Building2 },
  { to: '/saved', label: 'Saved Posts', icon: Bookmark },
  { to: '/profile', label: 'My Profile', icon: User },
]

export function AppLayout({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    ideas,
    projects,
    experiences,
    discussions,
    clubs,
    notifications,
    globalSearch,
    setGlobalSearch,
    markNotificationRead,
    markAllNotificationsRead,
    logout,
  } = useCampus()

  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  const userNotifications = useMemo(() => {
    if (!currentUser) return []
    return notifications.filter((n) => n.userId === currentUser.id)
  }, [notifications, currentUser])

  const unreadCount = userNotifications.filter((n) => !n.isRead).length

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    if (!q) return []

    const results: Array<{ id: string; type: string; title: string; subtitle: string; to: string }> =
      []

    ideas.forEach((item) => {
      if (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        results.push({
          id: item.id,
          type: 'Idea',
          title: item.title,
          subtitle: `${item.category} · ${item.status}`,
          to: `/ideas/${item.id}`,
        })
      }
    })

    projects.forEach((item) => {
      if (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.technologies.some((t) => t.toLowerCase().includes(q))
      ) {
        results.push({
          id: item.id,
          type: 'Project',
          title: item.title,
          subtitle: `${item.domain} · ${item.recruitmentStatus}`,
          to: `/projects/${item.id}`,
        })
      }
    })

    experiences.forEach((item) => {
      if (
        item.title.toLowerCase().includes(q) ||
        item.eventName.toLowerCase().includes(q) ||
        item.organizer.toLowerCase().includes(q)
      ) {
        results.push({
          id: item.id,
          type: 'Experience',
          title: item.title,
          subtitle: `${item.eventName} · ${item.eventCategory}`,
          to: `/experiences/${item.id}`,
        })
      }
    })

    discussions.forEach((item) => {
      if (item.title.toLowerCase().includes(q) || item.body.toLowerCase().includes(q)) {
        results.push({
          id: item.id,
          type: 'Discussion',
          title: item.title,
          subtitle: item.category,
          to: `/discussions/${item.id}`,
        })
      }
    })

    clubs.forEach((item) => {
      if (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q)
      ) {
        results.push({
          id: item.id,
          type: 'Club',
          title: item.name,
          subtitle: item.category,
          to: `/clubs/${item.id}`,
        })
      }
    })

    return results.slice(0, 8)
  }, [globalSearch, ideas, projects, experiences, discussions, clubs])

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#211719]">
      <div className="border-b border-[rgba(255,213,79,0.18)] px-5 py-4">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFD54F] text-white shadow-xs">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-[#FFF8EC]">
              REBUILT
            </span>
            <span className="block text-[11px] font-medium text-[#958B83]">
              Reimagine. Reconnect. Rebuild.
            </span>
          </div>
        </Link>
      </div>

      <div className="px-4 pt-4">
        <Button
          className="w-full justify-center font-semibold"
          size="lg"
          onClick={() => {
            setMobileOpen(false)
            navigate('/create')
          }}
        >
          <Plus className="h-4 w-4" />
          Create Post
        </Button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#FFD54F]/12 text-[#FFD54F]'
                    : 'text-[#C8C0B8] hover:bg-[#2A1D1B] hover:text-[#FFF8EC]',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-[rgba(255,213,79,0.18)] p-3 space-y-2">
        <Link
          to="/login#about"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#C8C0B8] transition-colors hover:bg-[#2A1D1B] hover:text-[#FFD54F]"
        >
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>About &amp; Contact</span>
        </Link>
        {currentUser ? (
          <div className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#190B12]/80 p-2.5">
            <div className="flex items-center gap-2.5">
              <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#FFF8EC]">
                  {currentUser.fullName}
                </p>
                <p className="truncate text-[11px] text-[#958B83]">{currentUser.academicYear}</p>
              </div>
            </div>
            <div className="mt-2.5 flex gap-1.5">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs"
                onClick={() => setAuthOpen(true)}
              >
                Switch
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="px-2 text-[#958B83] hover:text-red-600"
                onClick={logout}
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="outline" className="w-full" onClick={() => setAuthOpen(true)}>
            <LogIn className="h-4 w-4" />
            Sign In / Register
          </Button>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#100D0E] text-[#FFF8EC]">
      {/* Desktop Persistent Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[rgba(255,213,79,0.18)] bg-[#211719] lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 border-r border-[rgba(255,213,79,0.18)] bg-[#211719] shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-[#958B83] hover:bg-[#2A1D1B]"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-[rgba(255,213,79,0.18)] bg-[#100D0E]/90 backdrop-blur-xs">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-[rgba(255,213,79,0.18)] p-2 text-[#E7E0D6] hover:bg-[#190B12]"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link to="/" className="flex items-center gap-2 font-bold text-[#FFF8EC]">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFD54F] text-white">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <span className="hidden sm:inline">REBUILT</span>
              </Link>
            </div>

            {/* Global Search */}
            <div ref={searchRef} className="relative flex-1 max-w-xl">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#958B83]" />
              <Input
                value={globalSearch}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)}
                onChange={(e) => {
                  setGlobalSearch(e.target.value)
                  setSearchOpen(true)
                }}
                placeholder="Search ideas, projects, event experiences, clubs..."
                className="pl-9 pr-8 bg-[#190B12]/80"
              />
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => setGlobalSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#958B83] hover:text-[#C8C0B8]"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {searchOpen && globalSearch.trim() && (
                <div className="absolute left-0 right-0 top-11 z-40 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-2 shadow-xl">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-[#958B83]">
                      No matching campus posts or clubs for "{globalSearch}".
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {searchResults.map((res) => (
                        <button
                          key={`${res.type}-${res.id}`}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault()
                            navigate(res.to)
                            setSearchOpen(false)
                          }}
                          className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#190B12]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#FFF8EC]">
                              {res.title}
                            </p>
                            <p className="truncate text-xs text-[#958B83]">{res.subtitle}</p>
                          </div>
                          <span className="shrink-0 rounded-md bg-[#FFD54F]/12 px-2 py-0.5 text-[11px] font-medium text-[#FFD54F]">
                            {res.type}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                className="hidden sm:inline-flex"
                onClick={() => navigate('/create')}
              >
                <Plus className="h-4 w-4" />
                Create Post
              </Button>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(255,213,79,0.18)] bg-[#211719] text-[#C8C0B8] hover:bg-[#190B12] hover:text-[#FFF8EC]"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FFD54F] px-1 text-[10px] font-semibold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setNotifOpen(false)}
                    />
                    <div className="absolute right-0 top-11 z-40 w-80 sm:w-96 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] shadow-xl">
                      <div className="flex items-center justify-between border-b border-[rgba(255,213,79,0.12)] px-4 py-3">
                        <span className="text-sm font-semibold text-[#FFF8EC]">
                          Notifications
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="text-xs font-medium text-[#FFD54F] hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                        {!currentUser ? (
                          <p className="p-4 text-center text-xs text-[#958B83]">
                            Sign in to view your campus notifications.
                          </p>
                        ) : userNotifications.length === 0 ? (
                          <p className="p-4 text-center text-xs text-[#958B83]">
                            You are all caught up!
                          </p>
                        ) : (
                          userNotifications.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotificationRead(n.id)
                                setNotifOpen(false)
                                navigate(n.link)
                              }}
                              className={cn(
                                'block w-full px-4 py-3 text-left transition-colors hover:bg-[#190B12]',
                                !n.isRead && 'bg-[#FFD54F]/10',
                              )}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-semibold text-[#FFF8EC]">{n.title}</p>
                                {!n.isRead && (
                                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FFD54F]" />
                                )}
                              </div>
                              <p className="mt-0.5 text-xs text-[#C8C0B8]">{n.message}</p>
                              <p className="mt-1 text-[11px] text-[#958B83]">
                                {formatRelativeDate(n.createdAt)}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {currentUser ? (
                <Link
                  to="/profile"
                  className="hidden sm:flex items-center gap-2 rounded-lg border border-[rgba(255,213,79,0.18)] bg-[#211719] px-2.5 py-1 hover:bg-[#190B12]"
                >
                  <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="xs" />
                  <span className="text-xs font-medium text-[#FFF8EC]">
                    {currentUser.fullName.split(' ')[0]}
                  </span>
                </Link>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setAuthOpen(true)}>
                  Sign In
                </Button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-20 sm:px-6 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Quick Bottom Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-[rgba(255,213,79,0.18)] bg-[#211719] py-1.5 lg:hidden"
        aria-label="Mobile quick navigation"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium',
              isActive ? 'text-[#FFD54F]' : 'text-[#958B83]',
            )
          }
        >
          <Home className="h-4 w-4" />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/ideas"
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium',
              isActive ? 'text-[#FFD54F]' : 'text-[#958B83]',
            )
          }
        >
          <Lightbulb className="h-4 w-4" />
          <span>Ideas</span>
        </NavLink>
        <Link
          to="/create"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFD54F] text-white shadow-sm"
          aria-label="Create Post"
        >
          <Plus className="h-5 w-5" />
        </Link>
        <NavLink
          to="/projects"
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium',
              isActive ? 'text-[#FFD54F]' : 'text-[#958B83]',
            )
          }
        >
          <FolderKanban className="h-4 w-4" />
          <span>Projects</span>
        </NavLink>
        <NavLink
          to="/experiences"
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium',
              isActive ? 'text-[#FFD54F]' : 'text-[#958B83]',
            )
          }
        >
          <BookOpen className="h-4 w-4" />
          <span>Experiences</span>
        </NavLink>
      </nav>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      <ToastViewport />
    </div>
  )
}

