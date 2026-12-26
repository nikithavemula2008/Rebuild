import { useMemo, useState } from 'react'
import {
  Ban,
  BookOpen,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  FolderKanban,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/CampusContext'
import { formatRelativeDate, formatShortDate } from '@/lib/utils'
import { CLUB_CATEGORIES, type Club, type PostType, type UserProfile } from '@/types/campus'

type AdminTab = 'overview' | 'users' | 'content' | 'clubs' | 'reports' | 'announcements'

const NAV_TABS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'content', label: 'Content', icon: Lightbulb },
  { id: 'clubs', label: 'Clubs', icon: Building2 },
  { id: 'reports', label: 'Reports', icon: Flag },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
]

export function AdminPage() {
  const {
    currentUser,
    isAdmin,
    users,
    ideas,
    projects,
    experiences,
    discussions,
    comments,
    clubs,
    reports,
    announcements,
    getUserById,
    logout,
    toggleUserBlocked,
    toggleContentHidden,
    deleteIdea,
    deleteProject,
    deleteExperience,
    deleteDiscussion,
    deleteComment,
    createClub,
    updateClub,
    deleteClub,
    resolveReport,
    createAnnouncement,
    toggleAnnouncementActive,
    deleteAnnouncement,
    resetDemoData,
    isSupabaseReady,
  } = useCampus()

  const navigate = useNavigate()
  const [tab, setTab] = useState<AdminTab>('overview')
  const [mobileOpen, setMobileOpen] = useState(false)

  // Users search & profile modal
  const [userSearch, setUserSearch] = useState('')
  const [inspectUser, setInspectUser] = useState<UserProfile | null>(null)

  // Content filter
  const [contentFilter, setContentFilter] = useState<PostType | 'comment'>('idea')

  // Clubs form modal
  const [clubModalOpen, setClubModalOpen] = useState(false)
  const [editingClub, setEditingClub] = useState<Club | null>(null)
  const [clubName, setClubName] = useState('')
  const [clubTagline, setClubTagline] = useState('')
  const [clubCategory, setClubCategory] = useState<Club['category']>(CLUB_CATEGORIES[0])
  const [clubDomain, setClubDomain] = useState('')
  const [clubDescription, setClubDescription] = useState('')
  const [clubLogoCode, setClubLogoCode] = useState('')
  const [clubAccent, setClubAccent] = useState('#FFD54F')
  const [clubSchedule, setClubSchedule] = useState('')
  const [clubEmail, setClubEmail] = useState('')

  // Announcements form
  const [annTitle, setAnnTitle] = useState('')
  const [annBody, setAnnBody] = useState('')

  // Confirmation dialog state
  const [confirmState, setConfirmState] = useState<{
    title: string
    description: string
    confirmLabel: string
    destructive?: boolean
    run: () => void | Promise<void>
  } | null>(null)

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q),
    )
  }, [users, userSearch])

  const recentActivity = useMemo(() => {
    const items: Array<{ id: string; type: string; title: string; author: string; createdAt: string }> = []
    ideas.slice(0, 4).forEach((i) =>
      items.push({
        id: i.id,
        type: 'Idea',
        title: i.title,
        author: getUserById(i.authorId)?.fullName ?? 'Student',
        createdAt: i.createdAt,
      }),
    )
    projects.slice(0, 4).forEach((p) =>
      items.push({
        id: p.id,
        type: 'Project',
        title: p.title,
        author: getUserById(p.ownerId)?.fullName ?? 'Student',
        createdAt: p.createdAt,
      }),
    )
    experiences.slice(0, 4).forEach((e) =>
      items.push({
        id: e.id,
        type: 'Experience',
        title: e.title,
        author: getUserById(e.authorId)?.fullName ?? 'Student',
        createdAt: e.createdAt,
      }),
    )
    discussions.slice(0, 4).forEach((d) =>
      items.push({
        id: d.id,
        type: 'Discussion',
        title: d.title,
        author: getUserById(d.authorId)?.fullName ?? 'Student',
        createdAt: d.createdAt,
      }),
    )
    return items
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8)
  }, [ideas, projects, experiences, discussions, getUserById])

  // Strict route guard: only authenticated admins may access /admin
  if (!currentUser || !isAdmin) {
    return <Navigate to="/login" replace />
  }

  const pendingReportsCount = reports.filter((r) => r.status === 'Pending').length

  const openCreateClub = () => {
    setEditingClub(null)
    setClubName('')
    setClubTagline('')
    setClubCategory(CLUB_CATEGORIES[0])
    setClubDomain('')
    setClubDescription('')
    setClubLogoCode('')
    setClubAccent('#FFD54F')
    setClubSchedule('')
    setClubEmail('')
    setClubModalOpen(true)
  }

  const openEditClub = (club: Club) => {
    setEditingClub(club)
    setClubName(club.name)
    setClubTagline(club.tagline)
    setClubCategory(club.category)
    setClubDomain(club.domain)
    setClubDescription(club.description)
    setClubLogoCode(club.logoCode)
    setClubAccent(club.accentColor)
    setClubSchedule(club.meetingSchedule)
    setClubEmail(club.contactEmail)
    setClubModalOpen(true)
  }

  const handleSaveClub = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!clubName.trim() || !clubTagline.trim()) return
    if (editingClub) {
      await updateClub(editingClub.id, {
        name: clubName.trim(),
        tagline: clubTagline.trim(),
        category: clubCategory,
        domain: clubDomain.trim(),
        description: clubDescription.trim(),
        meetingSchedule: clubSchedule.trim(),
        contactEmail: clubEmail.trim(),
      })
    } else {
      await createClub({
        name: clubName,
        tagline: clubTagline,
        category: clubCategory,
        domain: clubDomain || clubCategory,
        description: clubDescription || clubTagline,
        logoCode: clubLogoCode || clubName.slice(0, 2),
        accentColor: clubAccent,
        meetingSchedule: clubSchedule || 'Fridays, 5:00 PM',
        contactEmail: clubEmail || 'clubs@campus.edu',
      })
    }
    setClubModalOpen(false)
  }

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!annTitle.trim() || !annBody.trim()) return
    await createAnnouncement(annTitle, annBody)
    setAnnTitle('')
    setAnnBody('')
  }

  const contentRows = useMemo(() => {
    if (contentFilter === 'idea') {
      return ideas.map((i) => ({
        id: i.id,
        title: i.title,
        subtitle: `${i.category} · ${i.status}`,
        author: getUserById(i.authorId)?.fullName ?? 'Student',
        isHidden: Boolean(i.isHidden),
        createdAt: i.createdAt,
        onDelete: () => deleteIdea(i.id),
      }))
    }
    if (contentFilter === 'project') {
      return projects.map((p) => ({
        id: p.id,
        title: p.title,
        subtitle: `${p.domain} · ${p.recruitmentStatus}`,
        author: getUserById(p.ownerId)?.fullName ?? 'Student',
        isHidden: Boolean(p.isHidden),
        createdAt: p.createdAt,
        onDelete: () => deleteProject(p.id),
      }))
    }
    if (contentFilter === 'experience') {
      return experiences.map((e) => ({
        id: e.id,
        title: e.title,
        subtitle: `${e.eventName} · ${e.eventCategory}`,
        author: getUserById(e.authorId)?.fullName ?? 'Student',
        isHidden: Boolean(e.isHidden),
        createdAt: e.createdAt,
        onDelete: () => deleteExperience(e.id),
      }))
    }
    if (contentFilter === 'discussion') {
      return discussions.map((d) => ({
        id: d.id,
        title: d.title,
        subtitle: d.category,
        author: getUserById(d.authorId)?.fullName ?? 'Student',
        isHidden: Boolean(d.isHidden),
        createdAt: d.createdAt,
        onDelete: () => deleteDiscussion(d.id),
      }))
    }
    return comments.map((c) => ({
      id: c.id,
      title: c.body,
      subtitle: `Comment on ${c.targetType}`,
      author: getUserById(c.authorId)?.fullName ?? 'Student',
      isHidden: Boolean(c.isHidden),
      createdAt: c.createdAt,
      onDelete: () => deleteComment(c.id),
    }))
  }, [
    contentFilter,
    ideas,
    projects,
    experiences,
    discussions,
    comments,
    getUserById,
    deleteIdea,
    deleteProject,
    deleteExperience,
    deleteDiscussion,
    deleteComment,
  ])

  const SidebarBody = (
    <div className="flex h-full flex-col bg-[#161012]">
      <div className="border-b border-[rgba(255,213,79,0.18)] px-5 py-4">
        <Link to="/admin" className="flex items-center gap-2.5">
          <BrandLogo className="h-9 w-9" />
          <div>
            <span className="block text-base font-bold tracking-tight text-[#FFF8EC]">REBUILT</span>
            <span className="block text-[11px] font-medium text-[#FFD54F]">Admin Console</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        {NAV_TABS.map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id)
                setMobileOpen(false)
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#FFD54F]/15 text-[#FFD54F]'
                  : 'text-[#C8C0B8] hover:bg-[#2A1D1B] hover:text-[#FFF8EC]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.id === 'reports' && pendingReportsCount > 0 && (
                <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[11px] font-bold text-red-300">
                  {pendingReportsCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="space-y-2 border-t border-[rgba(255,213,79,0.18)] p-3">
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link to="/dashboard">Student View</Link>
        </Button>
        <div className="flex items-center justify-between rounded-xl border border-[rgba(255,213,79,0.14)] bg-[#211719] p-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#FFF8EC]">{currentUser.fullName}</p>
              <p className="truncate text-[11px] text-[#FFD54F]">Admin</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="px-2 text-[#958B83] hover:text-red-400"
            onClick={() => {
              void logout()
              navigate('/login')
            }}
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#100D0E] text-[#FFF8EC]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[rgba(255,213,79,0.18)] lg:block">
        {SidebarBody}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 border-r border-[rgba(255,213,79,0.18)] bg-[#161012]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-[#C8C0B8] hover:bg-[#2A1D1B]"
              aria-label="Close admin menu"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarBody}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[rgba(255,213,79,0.18)] bg-[#100D0E]/90 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-[rgba(255,213,79,0.18)] p-2 text-[#FFF8EC] lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold capitalize text-[#FFF8EC]">
              Admin · {tab}
            </h1>
            <Badge variant="amber">Admin</Badge>
          </div>
          <div className="flex items-center gap-2">
            {!isSupabaseReady && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setConfirmState({
                    title: 'Reset demo data?',
                    description:
                      'This restores all sample users, ideas, projects, experiences, discussions, clubs, reports, and announcements to their initial state.',
                    confirmLabel: 'Reset demo data',
                    destructive: false,
                    run: () => resetDemoData(),
                  })
                }
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset demo data</span>
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-[#C8C0B8] hover:text-red-300"
              onClick={() => {
                void logout()
                navigate('/login')
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
          <Badge variant="default">
            <ShieldAlert className="h-3 w-3" />
            Protected Admin Console
          </Badge>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6">
          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: 'Total Users', value: users.length, icon: Users },
                  { label: 'Ideas', value: ideas.length, icon: Lightbulb },
                  { label: 'Projects', value: projects.length, icon: FolderKanban },
                  { label: 'Experiences', value: experiences.length, icon: BookOpen },
                  { label: 'Discussions', value: discussions.length, icon: MessageSquare },
                  { label: 'Clubs', value: clubs.length, icon: Building2 },
                ].map((stat) => {
                  const Icon = stat.icon
                  return (
                    <Card key={stat.label}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-[#FFF8EC]">{stat.value}</span>
                          <Icon className="h-4 w-4 text-[#FFD54F]" />
                        </div>
                        <p className="mt-1 text-xs text-[#958B83]">{stat.label}</p>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Campus Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {recentActivity.length === 0 ? (
                    <p className="text-sm text-[#958B83]">No recent activity recorded yet.</p>
                  ) : (
                    recentActivity.map((item) => (
                      <div
                        key={`${item.type}-${item.id}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(255,213,79,0.12)] bg-[#190B12]/70 px-3.5 py-2.5 text-sm"
                      >
                        <div className="min-w-0">
                          <Badge variant="outline" className="mr-2">
                            {item.type}
                          </Badge>
                          <span className="font-medium text-[#FFF8EC]">{item.title}</span>
                          <span className="ml-2 text-xs text-[#958B83]">by {item.author}</span>
                        </div>
                        <span className="text-xs text-[#958B83]">
                          {formatRelativeDate(item.createdAt)}
                        </span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* USERS TAB */}
          {tab === 'users' && (
            <div className="space-y-4">
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#958B83]" />
                <Input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search users by name, email, or department..."
                  className="pl-9"
                />
              </div>

              {filteredUsers.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No matching users"
                  description="Try clearing your search query."
                />
              ) : (
                <Card>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[rgba(255,213,79,0.16)] bg-[#190B12]/70 text-xs uppercase tracking-wider text-[#958B83]">
                          <th className="px-4 py-3">User</th>
                          <th className="px-4 py-3">Department</th>
                          <th className="px-4 py-3">Role</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(255,213,79,0.1)]">
                        {filteredUsers.map((u) => (
                          <tr key={u.id} className="hover:bg-[#2A1D1B]/40">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <Avatar name={u.fullName} src={u.avatarUrl} size="sm" />
                                <div>
                                  <p className="font-medium text-[#FFF8EC]">{u.fullName}</p>
                                  <p className="text-xs text-[#958B83]">{u.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs text-[#C8C0B8]">
                              {u.department} · {u.academicYear}
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant={u.role === 'admin' ? 'default' : 'outline'}>
                                {u.role}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              {u.isBlocked ? (
                                <Badge variant="red">Blocked</Badge>
                              ) : (
                                <Badge variant="emerald">Active</Badge>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setInspectUser(u)}
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  Profile
                                </Button>
                                {u.id !== currentUser.id && (
                                  <Button
                                    size="sm"
                                    variant={u.isBlocked ? 'secondary' : 'destructive'}
                                    onClick={() =>
                                      setConfirmState({
                                        title: u.isBlocked
                                          ? `Unblock ${u.fullName}?`
                                          : `Block ${u.fullName}?`,
                                        description: u.isBlocked
                                          ? 'This user will be able to post and comment again.'
                                          : 'Blocked users cannot create posts or comments.',
                                        confirmLabel: u.isBlocked ? 'Unblock' : 'Block User',
                                        destructive: !u.isBlocked,
                                        run: () => toggleUserBlocked(u.id),
                                      })
                                    }
                                  >
                                    <Ban className="h-3.5 w-3.5" />
                                    {u.isBlocked ? 'Unblock' : 'Block'}
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* CONTENT TAB */}
          {tab === 'content' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'idea', label: `Ideas (${ideas.length})` },
                    { id: 'project', label: `Projects (${projects.length})` },
                    { id: 'experience', label: `Experiences (${experiences.length})` },
                    { id: 'discussion', label: `Discussions (${discussions.length})` },
                    { id: 'comment', label: `Comments (${comments.length})` },
                  ] as const
                ).map((item) => (
                  <Button
                    key={item.id}
                    size="sm"
                    variant={contentFilter === item.id ? 'default' : 'outline'}
                    onClick={() => setContentFilter(item.id)}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>

              {contentRows.length === 0 ? (
                <EmptyState
                  icon={Lightbulb}
                  title="No items in this category"
                  description="Posts and comments will appear here for moderation."
                />
              ) : (
                <div className="space-y-2.5">
                  {contentRows.map((row) => (
                    <Card key={row.id}>
                      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold text-[#FFF8EC]">
                              {row.title}
                            </p>
                            {row.isHidden && <Badge variant="amber">Hidden</Badge>}
                          </div>
                          <p className="mt-0.5 text-xs text-[#958B83]">
                            {row.subtitle} · by {row.author} · {formatShortDate(row.createdAt)}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void toggleContentHidden(contentFilter, row.id)}
                          >
                            {row.isHidden ? (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                Restore
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                Hide
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              setConfirmState({
                                title: 'Permanently delete this content?',
                                description: 'This action cannot be undone.',
                                confirmLabel: 'Delete',
                                destructive: true,
                                run: row.onDelete,
                              })
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CLUBS TAB */}
          {tab === 'clubs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#C8C0B8]">Manage campus clubs and chapters.</p>
                <Button onClick={openCreateClub}>
                  <Plus className="h-4 w-4" />
                  Add Club
                </Button>
              </div>

              {clubs.length === 0 ? (
                <EmptyState
                  icon={Building2}
                  title="No clubs yet"
                  description="Create the first campus club or chapter."
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {clubs.map((club) => (
                    <Card key={club.id}>
                      <CardContent className="space-y-3 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-white"
                              style={{ backgroundColor: club.accentColor }}
                            >
                              {club.logoCode}
                            </span>
                            <div>
                              <p className="font-semibold text-[#FFF8EC]">{club.name}</p>
                              <p className="text-xs text-[#958B83]">{club.category}</p>
                            </div>
                          </div>
                          <div className="flex gap-1.5">
                            <Button size="sm" variant="outline" onClick={() => openEditClub(club)}>
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                setConfirmState({
                                  title: `Remove ${club.name}?`,
                                  description:
                                    'This permanently removes the club from the directory.',
                                  confirmLabel: 'Remove Club',
                                  destructive: true,
                                  run: () => deleteClub(club.id),
                                })
                              }
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-[#C8C0B8]">{club.tagline}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* REPORTS TAB */}
          {tab === 'reports' && (
            <div className="space-y-4">
              {reports.length === 0 ? (
                <EmptyState
                  icon={Flag}
                  title="No reports to review"
                  description="Student-submitted content reports will appear here."
                />
              ) : (
                <div className="space-y-3">
                  {reports.map((rep) => {
                    const reporter = getUserById(rep.reporterId)
                    return (
                      <Card key={rep.id}>
                        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="outline">{rep.targetType}</Badge>
                              <Badge
                                variant={
                                  rep.status === 'Pending'
                                    ? 'amber'
                                    : rep.status === 'Removed'
                                      ? 'red'
                                      : 'emerald'
                                }
                              >
                                {rep.status}
                              </Badge>
                              <span className="text-xs text-[#958B83]">
                                Reported by {reporter?.fullName ?? 'Student'} ·{' '}
                                {formatRelativeDate(rep.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm text-[#FFF8EC]">{rep.reason}</p>
                          </div>

                          {rep.status === 'Pending' && (
                            <div className="flex shrink-0 gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => void resolveReport(rep.id, 'Dismissed')}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Dismiss
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  setConfirmState({
                                    title: 'Remove reported content?',
                                    description:
                                      'This hides the reported post from students and marks the report as Removed.',
                                    confirmLabel: 'Remove Content',
                                    destructive: true,
                                    run: () => resolveReport(rep.id, 'Removed'),
                                  })
                                }
                              >
                                Remove Content
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ANNOUNCEMENTS TAB */}
          {tab === 'announcements' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle>Post Campus Announcement</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddAnnouncement} className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                        Title
                      </label>
                      <Input
                        required
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        placeholder="e.g. HackCampus Registration Open"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                        Notice Message
                      </label>
                      <Textarea
                        required
                        rows={4}
                        value={annBody}
                        onChange={(e) => setAnnBody(e.target.value)}
                        placeholder="Write the announcement shown on the student dashboard..."
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      <Megaphone className="h-4 w-4" />
                      Publish Notice
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-3 lg:col-span-7">
                {announcements.length === 0 ? (
                  <EmptyState
                    icon={Megaphone}
                    title="No announcements yet"
                    description="Notices you publish will appear on the student dashboard."
                  />
                ) : (
                  announcements.map((ann) => (
                    <Card key={ann.id}>
                      <CardContent className="space-y-2 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-[#FFF8EC]">{ann.title}</p>
                              <Badge variant={ann.isActive ? 'emerald' : 'outline'}>
                                {ann.isActive ? 'Active' : 'Hidden'}
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs text-[#C8C0B8]">{ann.body}</p>
                          </div>
                          <div className="flex shrink-0 gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => void toggleAnnouncementActive(ann.id)}
                            >
                              {ann.isActive ? 'Hide' : 'Show'}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                setConfirmState({
                                  title: 'Delete announcement?',
                                  description: 'This removes the notice permanently.',
                                  confirmLabel: 'Delete',
                                  destructive: true,
                                  run: () => deleteAnnouncement(ann.id),
                                })
                              }
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* User Profile Modal */}
      <Dialog open={Boolean(inspectUser)} onOpenChange={(open) => !open && setInspectUser(null)}>
        <DialogContent className="max-w-md">
          {inspectUser && (
            <>
              <DialogHeader>
                <DialogTitle>{inspectUser.fullName}</DialogTitle>
                <DialogDescription>
                  {inspectUser.email} · {inspectUser.department} · {inspectUser.academicYear}
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4 space-y-3 text-sm">
                <p className="text-[#C8C0B8]">{inspectUser.bio || 'No bio provided.'}</p>
                {inspectUser.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {inspectUser.skills.map((s) => (
                      <Badge key={s} variant="outline">
                        {s}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create / Edit Club Modal */}
      <Dialog open={clubModalOpen} onOpenChange={setClubModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingClub ? `Edit ${editingClub.name}` : 'Add Club / Chapter'}</DialogTitle>
            <DialogDescription>
              Clubs added here appear immediately in the Clubs &amp; Chapters directory.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveClub} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Club Name</label>
                <Input required value={clubName} onChange={(e) => setClubName(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Category</label>
                <Select
                  value={clubCategory}
                  onChange={(e) => setClubCategory(e.target.value as Club['category'])}
                >
                  {CLUB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Tagline</label>
              <Input required value={clubTagline} onChange={(e) => setClubTagline(e.target.value)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Domain</label>
                <Input value={clubDomain} onChange={(e) => setClubDomain(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Contact Email</label>
                <Input value={clubEmail} onChange={(e) => setClubEmail(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Meeting Schedule</label>
              <Input value={clubSchedule} onChange={(e) => setClubSchedule(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Description</label>
              <Textarea
                rows={3}
                value={clubDescription}
                onChange={(e) => setClubDescription(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setClubModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingClub ? 'Save Changes' : 'Create Club'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmState)}
        onOpenChange={(open) => !open && setConfirmState(null)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Confirm'}
        destructive={confirmState?.destructive}
        onConfirm={() => {
          void confirmState?.run()
          setConfirmState(null)
        }}
      />
    </div>
  )
}
