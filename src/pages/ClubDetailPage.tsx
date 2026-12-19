import { useState } from 'react'
import {
  ArrowLeft,
  Calendar,
  Check,
  ClipboardCheck,
  Mail,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ClubApplicationModal } from '@/components/clubs/ClubApplicationModal'
import { getClubActionState } from '@/components/clubs/clubStatusUtils'
import { ExperienceCard, IdeaCard, ProjectCard } from '@/components/shared/PostCards'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCampus } from '@/context/campus-context'
import { formatShortDate } from '@/lib/utils'

export function ClubDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    clubs,
    events,
    ideas,
    projects,
    experiences,
    clubApplications,
    currentUser,
    getUserById,
    isClubAdmin,
    toggleEventRsvp,
    showToast,
  } = useCampus()

  const [applyOpen, setApplyOpen] = useState(false)
  const club = clubs.find((c) => c.id === id)

  if (!club) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <h2 className="text-lg font-semibold text-[#FFF8EC]">Club not found</h2>
          <Button className="mt-4" variant="outline" onClick={() => navigate('/clubs')}>
            Back to Clubs Directory
          </Button>
        </CardContent>
      </Card>
    )
  }

  const isMember = currentUser ? club.memberIds.includes(currentUser.id) : false
  const application = currentUser
    ? clubApplications.find((a) => a.clubId === club.id && a.studentId === currentUser.id)
    : undefined
  const actionState = getClubActionState(isMember, application)
  const canManageClub = isClubAdmin(club.id)

  const clubEvents = events.filter((e) => e.clubId === club.id)
  const upcomingEvents = clubEvents.filter((e) => !e.isPast)
  const pastEvents = clubEvents.filter((e) => e.isPast)
  const clubIdeas = ideas.filter((i) => i.clubId === club.id)
  const clubProjects = projects.filter((p) => p.clubId === club.id)
  const clubExperiences = experiences.filter((e) => e.clubId === club.id)

  const scheduleParts = club.meetingSchedule.split('·').map((s) => s.trim())
  const meetingTime = scheduleParts[0] ?? club.meetingSchedule
  const meetingLocation = scheduleParts[1] ?? 'Main Campus Student Innovation Block'

  const handleApplyClick = () => {
    if (!currentUser) {
      showToast('Sign in required', 'Please sign in to apply for club membership.', 'error')
      navigate('/login')
      return
    }
    setApplyOpen(true)
  }

  return (
    <div className="space-y-6">
      <Link
        to="/clubs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8C0B8] hover:text-[#FFD54F]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Clubs & Chapters
      </Link>

      {/* Club Header Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-4">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-xs"
                style={{ backgroundColor: club.accentColor }}
              >
                {club.logoCode}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">{club.category}</Badge>
                  <Badge variant="outline">Est. {club.foundedYear}</Badge>
                </div>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#FFF8EC]">
                  {club.name}
                </h1>
                <p className="mt-1 text-sm text-[#C8C0B8]">{club.tagline}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {canManageClub && (
                <Button
                  variant="outline"
                  onClick={() => navigate(`/clubs?tab=admin&clubId=${club.id}`)}
                >
                  <ShieldCheck className="h-4 w-4 text-[#FFD54F]" />
                  Manage Recruitment
                </Button>
              )}
              <Button variant="outline" onClick={() => navigate(`/create?type=idea`)}>
                <Plus className="h-4 w-4" />
                Suggest Idea
              </Button>
              {actionState.canApply ? (
                <Button onClick={handleApplyClick}>Apply Now</Button>
              ) : (
                <Button
                  variant={actionState.variant}
                  onClick={() => navigate('/clubs?tab=applications')}
                >
                  {isMember && <Check className="h-4 w-4" />}
                  {actionState.label} ({club.memberIds.length})
                </Button>
              )}
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#E7E0D6]">{club.description}</p>

          <div className="mt-5 grid gap-3 border-t border-[rgba(255,213,79,0.12)] pt-5 text-xs text-[#C8C0B8] sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#FFD54F]" />
              <span>
                <strong>Domain:</strong> {club.domain}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#059669]" />
              <span>
                <strong>Schedule:</strong> {meetingTime}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#FFD54F]" />
              <span>
                <strong>Location:</strong> {meetingLocation}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#958B83]" />
              <span>
                <strong>Contact:</strong> {club.contactEmail}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Objectives, Skills & Recruitment Information */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4 text-[#FFD54F]" />
              Club Objectives &amp; Skills You&apos;ll Learn
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[#C8C0B8]">
            <p className="leading-relaxed">
              Foster hands-on peer learning, build real-world projects in{' '}
              <strong className="text-[#FFF8EC]">{club.domain}</strong>, and mentor new members
              through collaborative workshops and competitions.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {club.domain
                .split(/,|&/)
                .map((s) => s.trim())
                .filter(Boolean)
                .map((skill) => (
                  <Badge key={skill} variant="default">
                    {skill}
                  </Badge>
                ))}
              <Badge variant="outline">Team Collaboration</Badge>
              <Badge variant="outline">Project Execution</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardCheck className="h-4 w-4 text-[#FFD54F]" />
              Recruitment Information &amp; Eligibility
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs text-[#C8C0B8]">
            <p className="leading-relaxed">
              Open to all enrolled students across departments with an active interest in{' '}
              <strong className="text-[#FFF8EC]">{club.category}</strong>.
            </p>
            <ul className="space-y-1 text-[#E7E0D6]">
              <li>• Process: Online Application → Shortlisting → Interview → Offer Confirmation</li>
              <li>• Requirements: Statement of interest, core skills, and weekly availability</li>
            </ul>
            {actionState.canApply && (
              <div className="pt-1">
                <Button size="sm" onClick={handleApplyClick}>
                  Apply Now
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Core Team, Activities, Events */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4 text-[#FFD54F]" />
                Core Team
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {club.coreTeam.map((member) => {
                const user = getUserById(member.userId)
                return (
                  <div
                    key={member.userId}
                    className="flex items-center gap-3 rounded-lg border border-[rgba(255,213,79,0.12)] bg-[#190B12]/80 p-2.5"
                  >
                    <Avatar name={user?.fullName ?? 'Lead'} src={user?.avatarUrl} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-[#FFF8EC]">{user?.fullName}</p>
                      <p className="text-xs text-[#958B83]">{member.role}</p>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Club Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {club.activities.map((act) => (
                  <li
                    key={act}
                    className="flex items-start gap-2 rounded-lg border border-[rgba(255,213,79,0.12)] bg-[#190B12]/60 px-3 py-2 text-xs font-medium text-[#E7E0D6]"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#059669]" />
                    {act}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Upcoming & Past Events</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.map((evt) => {
                const going = currentUser ? evt.rsvpUserIds.includes(currentUser.id) : false
                return (
                  <div
                    key={evt.id}
                    className="rounded-xl border border-[#FFD54F]/20 bg-[#FFD54F]/12/30 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant="default">Upcoming</Badge>
                      <span className="text-xs text-[#958B83]">
                        {formatShortDate(evt.eventDate)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[#FFF8EC]">{evt.title}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#958B83]">
                      <MapPin className="h-3 w-3" />
                      {evt.venue}
                    </p>
                    <Button
                      size="sm"
                      variant={going ? 'secondary' : 'outline'}
                      className="mt-2.5 w-full"
                      onClick={() => toggleEventRsvp(evt.id)}
                    >
                      {going ? `Going (${evt.rsvpUserIds.length})` : `RSVP (${evt.rsvpUserIds.length})`}
                    </Button>
                  </div>
                )
              })}

              {pastEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#190B12] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="slate">Past Event</Badge>
                    <span className="text-xs text-[#958B83]">{formatShortDate(evt.eventDate)}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#FFF8EC]">{evt.title}</p>
                  <p className="mt-1 text-xs text-[#C8C0B8]">{evt.description}</p>
                </div>
              ))}

              {clubEvents.length === 0 && (
                <p className="text-xs text-[#958B83]">
                  No scheduled events listed yet for this semester.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right 2 Columns: Ideas, Projects, Shared Experiences */}
        <div className="space-y-8 lg:col-span-2">
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#FFF8EC]">
              Student Suggestions ({clubIdeas.length})
            </h2>
            {clubIdeas.length === 0 ? (
              <Card>
                <CardContent className="py-6 text-sm text-[#958B83]">
                  No student suggestions linked to {club.name} yet.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {clubIdeas.map((idea) => (
                  <IdeaCard key={idea.id} idea={idea} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#FFF8EC]">
              Projects Conducted ({clubProjects.length})
            </h2>
            {clubProjects.length === 0 ? (
              <Card>
                <CardContent className="py-6 text-sm text-[#958B83]">
                  No active projects linked to {club.name} yet.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {clubProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#FFF8EC]">
              Shared Event Experiences ({clubExperiences.length})
            </h2>
            {clubExperiences.length === 0 ? (
              <Card>
                <CardContent className="py-6 text-sm text-[#958B83]">
                  No shared experiences for {club.name} events yet.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {clubExperiences.map((exp) => (
                  <ExperienceCard key={exp.id} experience={exp} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <ClubApplicationModal
        club={club}
        open={applyOpen}
        onOpenChange={setApplyOpen}
        onSubmitted={() => navigate('/clubs?tab=applications')}
      />
    </div>
  )
}
