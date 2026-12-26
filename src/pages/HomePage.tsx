import { useMemo } from 'react'
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  FolderKanban,
  Lightbulb,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Tag,
  TrendingUp,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import {
  DiscussionCard,
  ExperienceCard,
  IdeaCard,
  ProjectCard,
} from '@/components/shared/PostCards'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useCampus } from '@/context/CampusContext'
import { formatRelativeDate, formatShortDate } from '@/lib/utils'

export function HomePage() {
  const {
    currentUser,
    ideas,
    projects,
    experiences,
    discussions,
    events,
    comments,
    announcements,
    getUserById,
    getClubById,
    toggleEventRsvp,
    globalSearch,
    setGlobalSearch,
  } = useCampus()

  const navigate = useNavigate()

  const trendingIdeas = useMemo(
    () => [...ideas].sort((a, b) => b.upvoterIds.length - a.upvoterIds.length).slice(0, 3),
    [ideas],
  )

  const recentProjects = useMemo(
    () =>
      [...projects]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3),
    [projects],
  )

  const latestExperiences = useMemo(
    () =>
      [...experiences]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 2),
    [experiences],
  )

  const popularDiscussions = useMemo(
    () =>
      [...discussions]
        .sort((a, b) => b.upvoterIds.length - a.upvoterIds.length)
        .slice(0, 3),
    [discussions],
  )

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((e) => !e.isPast)
        .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime())
        .slice(0, 4),
    [events],
  )

  const recentActivity = useMemo(() => {
    const feed: Array<{
      id: string
      actor: string
      action: string
      target: string
      to: string
      at: string
    }> = []

    ideas.forEach((i) => {
      const u = getUserById(i.authorId)
      feed.push({
        id: `act-${i.id}`,
        actor: u?.fullName ?? 'Student',
        action: 'suggested an idea',
        target: i.title,
        to: `/ideas/${i.id}`,
        at: i.createdAt,
      })
    })
    projects.forEach((p) => {
      const u = getUserById(p.ownerId)
      feed.push({
        id: `act-${p.id}`,
        actor: u?.fullName ?? 'Student',
        action: 'opened a project',
        target: p.title,
        to: `/projects/${p.id}`,
        at: p.createdAt,
      })
    })
    experiences.forEach((e) => {
      const u = getUserById(e.authorId)
      feed.push({
        id: `act-${e.id}`,
        actor: u?.fullName ?? 'Student',
        action: 'shared event takeaways',
        target: e.eventName,
        to: `/experiences/${e.id}`,
        at: e.createdAt,
      })
    })
    comments.forEach((c) => {
      const u = getUserById(c.authorId)
      const pathMap = {
        idea: `/ideas/${c.targetId}`,
        project: `/projects/${c.targetId}`,
        experience: `/experiences/${c.targetId}`,
        discussion: `/discussions/${c.targetId}`,
      }
      feed.push({
        id: `act-${c.id}`,
        actor: u?.fullName ?? 'Student',
        action: 'replied in',
        target: `${c.targetType} thread`,
        to: pathMap[c.targetType],
        at: c.createdAt,
      })
    })

    return feed
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 6)
  }, [ideas, projects, experiences, comments, getUserById])

  const popularTags = useMemo(() => {
    const counts = new Map<string, number>()
    ;[...ideas, ...experiences, ...discussions].forEach((item) => {
      item.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1))
    })
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }))
  }, [ideas, experiences, discussions])

  const quickCards = [
    {
      title: 'Ideas & Suggestions',
      count: ideas.length,
      subtitle: `${ideas.filter((i) => i.status === 'Approved' || i.status === 'Implemented').length} approved or implemented`,
      to: '/ideas',
      icon: Lightbulb,
      accent: 'bg-[#FFD54F]/12 text-[#FFD54F]',
    },
    {
      title: 'Project Collaboration',
      count: projects.length,
      subtitle: `${projects.filter((p) => p.recruitmentStatus === 'Recruiting').length} actively recruiting teammates`,
      to: '/projects',
      icon: FolderKanban,
      accent: 'bg-emerald-50 text-[#059669]',
    },
    {
      title: 'Event Experiences',
      count: experiences.length,
      subtitle: 'Hackathon, workshop & fest takeaways',
      to: '/experiences',
      icon: BookOpen,
      accent: 'bg-[#FFD54F]/12 text-[#FFD54F]',
    },
    {
      title: 'Discussions',
      count: discussions.length,
      subtitle: `${comments.length} student replies & solutions`,
      to: '/discussions',
      icon: MessageSquare,
      accent: 'bg-emerald-50 text-[#059669]',
    },
  ]

  const activeAnnouncements = useMemo(
    () => announcements.filter((a) => a.isActive),
    [announcements],
  )

  return (
    <div className="space-y-6">
      {activeAnnouncements.length > 0 && (
        <section className="space-y-2.5" aria-label="Campus announcements">
          {activeAnnouncements.map((ann) => (
            <div
              key={ann.id}
              className="flex items-start gap-3 rounded-xl border border-[#FFD54F]/30 bg-[#211713] px-4 py-3 text-sm"
            >
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD54F]" />
              <div className="min-w-0">
                <p className="font-semibold text-[#FFF8EC]">{ann.title}</p>
                <p className="mt-0.5 text-xs text-[#C8C0B8]">{ann.body}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Welcome Banner */}
      <section className="rounded-2xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD54F]/20 bg-[#FFD54F]/12 px-3 py-1 text-xs font-medium text-[#FFD54F]">
              <span>REBUILT · Reimagine. Reconnect. Rebuild.</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC] sm:text-3xl">
              {currentUser
                ? `Welcome back, ${currentUser.fullName.split(' ')[0]}`
                : 'Welcome to REBUILT'}
            </h1>
            <p className="max-w-2xl text-sm text-[#C8C0B8]">
              Propose club and campus improvements, recruit teammates for interdisciplinary builds,
              and learn from fellow students&apos; real event takeaways.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button size="lg" onClick={() => navigate('/create')}>
              <Plus className="h-4 w-4" />
              Create Post
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/clubs')}>
              Explore Clubs
            </Button>
          </div>
        </div>

        {/* Inline Dashboard Quick Filter */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#958B83]" />
            <Input
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Quick search across campus ideas, projects, events, or clubs..."
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['Technical Clubs', 'Hackathons', 'Artificial Intelligence', 'Workshops'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    if (cat === 'Technical Clubs') navigate('/ideas')
                    else if (cat === 'Artificial Intelligence') navigate('/projects')
                    else navigate('/experiences')
                  }}
                  className="rounded-lg border border-[rgba(255,213,79,0.18)] bg-[#190B12] px-3 py-1.5 text-xs font-medium text-[#E7E0D6] hover:border-[#FFD54F]/30 hover:bg-[#FFD54F]/12 hover:text-[#FFD54F]"
                >
                  {cat}
                </button>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Quick Access Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickCards.map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.to} to={item.to} className="group">
              <Card className="h-full transition-all group-hover:border-[#FFD54F]/30 group-hover:shadow-md">
                <CardContent className="flex items-start justify-between p-5">
                  <div>
                    <p className="text-xs font-medium text-[#958B83]">{item.title}</p>
                    <p className="mt-1 text-2xl font-bold text-[#FFF8EC]">{item.count}</p>
                    <p className="mt-1 text-xs text-[#958B83]">{item.subtitle}</p>
                  </div>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </section>

      {/* Main Content + Right Sidebar Feed */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* Trending Ideas */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#FFD54F]" />
                <h2 className="text-lg font-semibold text-[#FFF8EC]">Trending Ideas</h2>
              </div>
              <Link
                to="/ideas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFD54F] hover:underline"
              >
                View all ideas
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {trendingIdeas.slice(0, 2).map((idea) => (
                <IdeaCard key={idea.id} idea={idea} />
              ))}
            </div>
          </section>

          {/* Recently Shared Projects */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-[#059669]" />
                <h2 className="text-lg font-semibold text-[#FFF8EC]">Recently Shared Projects</h2>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFD54F] hover:underline"
              >
                Browse all projects
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {recentProjects.slice(0, 2).map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </section>

          {/* Latest Event Experiences */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#FFD54F]" />
                <h2 className="text-lg font-semibold text-[#FFF8EC]">Latest Event Experiences</h2>
              </div>
              <Link
                to="/experiences"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFD54F] hover:underline"
              >
                Knowledge repository
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {latestExperiences.map((exp) => (
                <ExperienceCard key={exp.id} experience={exp} />
              ))}
            </div>
          </section>

          {/* Popular Discussions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#059669]" />
                <h2 className="text-lg font-semibold text-[#FFF8EC]">Popular Discussions</h2>
              </div>
              <Link
                to="/discussions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFD54F] hover:underline"
              >
                Join discussions
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {popularDiscussions.map((disc) => (
                <DiscussionCard key={disc.id} discussion={disc} />
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Upcoming Events, Activity Feed, Popular Categories & Tags */}
        <div className="space-y-6">
          {/* Upcoming College Events */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Calendar className="h-4 w-4 text-[#FFD54F]" />
                  Upcoming College Events
                </CardTitle>
                <Link to="/clubs" className="text-xs font-medium text-[#FFD54F] hover:underline">
                  Clubs
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.map((evt) => {
                const club = getClubById(evt.clubId)
                const isGoing = currentUser ? evt.rsvpUserIds.includes(currentUser.id) : false
                return (
                  <div
                    key={evt.id}
                    className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#190B12]/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default">{evt.category}</Badge>
                      <span className="text-xs font-medium text-[#958B83]">
                        {formatShortDate(evt.eventDate)}
                      </span>
                    </div>
                    <h4 className="mt-2 text-sm font-semibold text-[#FFF8EC]">{evt.title}</h4>
                    <p className="mt-0.5 text-xs text-[#958B83]">
                      {club?.name ?? 'Campus Event'}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-[#958B83]">
                        <MapPin className="h-3 w-3" />
                        {evt.venue}
                      </span>
                      <Button
                        size="sm"
                        variant={isGoing ? 'secondary' : 'outline'}
                        className="h-7 px-2.5 text-xs"
                        onClick={() => toggleEventRsvp(evt.id)}
                      >
                        {isGoing ? (
                          <>
                            <Check className="h-3 w-3" />
                            Going ({evt.rsvpUserIds.length})
                          </>
                        ) : (
                          `RSVP (${evt.rsvpUserIds.length})`
                        )}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* Recent Community Activity */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="h-4 w-4 text-[#059669]" />
                Recent Community Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentActivity.map((act) => (
                <Link
                  key={act.id}
                  to={act.to}
                  className="block rounded-lg border border-transparent p-2 transition-colors hover:border-[rgba(255,213,79,0.18)] hover:bg-[#190B12]"
                >
                  <p className="text-xs text-[#E7E0D6]">
                    <span className="font-semibold text-[#FFF8EC]">{act.actor}</span> {act.action}{' '}
                    <span className="font-medium text-[#FFD54F]">{act.target}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#958B83]">{formatRelativeDate(act.at)}</p>
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Popular Categories & Tags */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Tag className="h-4 w-4 text-[#FFD54F]" />
                Popular Categories & Tags
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-medium text-[#958B83]">Explore Categories</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'Technical Clubs', to: '/ideas?category=Technical+Clubs' },
                    { label: 'AI & ML Projects', to: '/projects' },
                    { label: 'Hackathons', to: '/experiences' },
                    { label: 'Campus Infrastructure', to: '/ideas?category=College+Infrastructure' },
                    { label: 'Opportunities', to: '/discussions' },
                  ].map((c) => (
                    <Link
                      key={c.label}
                      to={c.to}
                      className="rounded-full border border-[rgba(255,213,79,0.18)] bg-[#211719] px-2.5 py-1 text-xs font-medium text-[#E7E0D6] hover:border-[#FFD54F]/30 hover:bg-[#FFD54F]/12 hover:text-[#FFD54F]"
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-[#958B83]">Trending Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {popularTags.map(({ tag, count }) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setGlobalSearch(tag)}
                      className="rounded-md bg-[#2A1D1B] px-2.5 py-1 text-xs text-[#E7E0D6] hover:bg-[#FFD54F]/12 hover:text-[#FFD54F]"
                    >
                      #{tag} <span className="text-[#958B83]">({count})</span>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

