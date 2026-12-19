import { useState } from 'react'
import {
  ArrowBigUp,
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  Code2,
  ExternalLink,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CommentThread } from '@/components/shared/CommentThread'
import { ProjectStatusBadge } from '@/components/shared/StatusBadge'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { cn, formatRelativeDate } from '@/lib/utils'
import { RECRUITMENT_STATUSES, type RecruitmentStatus } from '@/types/campus'

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    projects,
    joinRequests,
    currentUser,
    getUserById,
    getClubById,
    toggleProjectVote,
    updateProjectStatus,
    requestToJoinProject,
    respondToJoinRequest,
    deleteProject,
    isBookmarked,
    toggleBookmark,
  } = useCampus()

  const project = projects.find((p) => p.id === id)
  const [desiredRole, setDesiredRole] = useState('')
  const [pitch, setPitch] = useState('')
  const [portfolioUrl, setPortfolioUrl] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null)

  if (!project) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <h2 className="text-lg font-semibold text-[#FFF8EC]">Project not found</h2>
          <Button className="mt-4" variant="outline" onClick={() => navigate('/projects')}>
            Back to Projects
          </Button>
        </CardContent>
      </Card>
    )
  }

  const owner = getUserById(project.ownerId)
  const club = getClubById(project.clubId)
  const isOwner = currentUser?.id === project.ownerId
  const isMember = currentUser ? project.members.some((m) => m.userId === currentUser.id) : false
  const hasVoted = currentUser ? project.upvoterIds.includes(currentUser.id) : false
  const saved = isBookmarked('project', project.id)

  const projectRequests = joinRequests.filter((r) => r.projectId === project.id)
  const myRequest = currentUser
    ? projectRequests.find((r) => r.applicantId === currentUser.id)
    : undefined

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!pitch.trim()) return
    requestToJoinProject({
      projectId: project.id,
      desiredRole: desiredRole || project.openRoles[0] || 'Contributor',
      pitch,
      portfolioUrl,
    })
    setPitch('')
    setPortfolioUrl('')
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8C0B8] hover:text-[#FFD54F]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Project Collaboration
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent className="space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">{project.domain}</Badge>
                  <ProjectStatusBadge status={project.recruitmentStatus} />
                  {club && (
                    <Link to={`/clubs/${club.id}`}>
                      <Badge variant="outline">{club.name}</Badge>
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant={saved ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => toggleBookmark('project', project.id)}
                  >
                    <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} />
                    {saved ? 'Saved' : 'Save'}
                  </Button>
                  {isOwner && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => setConfirmDelete(true)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  )}
                </div>
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">
                  {project.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#958B83]">
                  <span>
                    Led by <strong className="text-[#FFF8EC]">{owner?.fullName}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {project.timeline}
                  </span>
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#FFD54F] hover:underline"
                    >
                      Repository <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-[#E7E0D6]">
                {project.description}
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#190B12]/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                    Technologies Used
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 rounded-md border border-[rgba(255,213,79,0.18)] bg-[#211719] px-2.5 py-1 text-xs font-medium text-[#E7E0D6]"
                      >
                        <Code2 className="h-3 w-3 text-[#FFD54F]" />
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#190B12]/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                    Required Skills
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {project.requiredSkills.map((skill) => (
                      <Badge key={skill} variant="emerald">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {isOwner && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FFD54F]/20 bg-[#FFD54F]/12/50 p-4">
                  <div>
                    <p className="text-xs font-semibold text-[#FFD54F]">Project Owner Controls</p>
                    <p className="text-xs text-[#C8C0B8]">
                      Update recruitment visibility as your team evolves.
                    </p>
                  </div>
                  <Select
                    value={project.recruitmentStatus}
                    onChange={(e) =>
                      updateProjectStatus(project.id, e.target.value as RecruitmentStatus)
                    }
                    className="h-8 w-44 text-xs"
                  >
                    {RECRUITMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-[rgba(255,213,79,0.12)] pt-4">
                <Button
                  variant={hasVoted ? 'default' : 'outline'}
                  onClick={() => toggleProjectVote(project.id)}
                >
                  <ArrowBigUp className={cn('h-4 w-4', hasVoted && 'fill-white')} />
                  {hasVoted ? 'Interested / Upvoted' : 'Upvote Project'} ({project.upvoterIds.length})
                </Button>
                <span className="text-xs text-[#958B83]">
                  {project.availablePositions} open position
                  {project.availablePositions === 1 ? '' : 's'} remaining
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Join Requests Management for Owner */}
          {isOwner && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Join Requests ({projectRequests.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {projectRequests.length === 0 ? (
                  <p className="text-sm text-[#958B83]">
                    No join requests yet. Students looking for teammates will appear here.
                  </p>
                ) : (
                  projectRequests.map((req) => {
                    const applicant = getUserById(req.applicantId)
                    return (
                      <div
                        key={req.id}
                        className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#190B12]/60 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              name={applicant?.fullName ?? 'Applicant'}
                              src={applicant?.avatarUrl}
                              size="sm"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#FFF8EC]">
                                {applicant?.fullName}
                              </p>
                              <p className="text-xs text-[#958B83]">
                                Applying for <strong>{req.desiredRole}</strong> ·{' '}
                                {formatRelativeDate(req.createdAt)}
                              </p>
                            </div>
                          </div>
                          <Badge
                            variant={
                              req.status === 'Accepted'
                                ? 'emerald'
                                : req.status === 'Rejected'
                                  ? 'red'
                                  : 'amber'
                            }
                          >
                            {req.status}
                          </Badge>
                        </div>

                        <p className="mt-2.5 text-sm text-[#E7E0D6]">{req.pitch}</p>
                        {req.portfolioUrl && (
                          <a
                            href={req.portfolioUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#FFD54F] hover:underline"
                          >
                            Portfolio / GitHub <ExternalLink className="h-3 w-3" />
                          </a>
                        )}

                        {req.status === 'Pending' && (
                          <div className="mt-3 flex gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => respondToJoinRequest(req.id, 'Accepted')}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Accept Member
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:bg-red-50"
                              onClick={() => setRejectTargetId(req.id)}
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </CardContent>
            </Card>
          )}

          <CommentThread targetType="project" targetId={project.id} />
        </div>

        {/* Right Sidebar: Team Roster & Apply Form */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#059669]" />
                  Team Roster
                </span>
                <span className="text-xs font-medium text-[#958B83]">
                  {project.members.length} / {project.teamSize}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {project.members.map((member) => {
                const user = getUserById(member.userId)
                return (
                  <div
                    key={member.userId}
                    className="flex items-center gap-3 rounded-lg border border-[rgba(255,213,79,0.12)] bg-[#190B12]/80 p-2.5"
                  >
                    <Avatar name={user?.fullName ?? 'Member'} src={user?.avatarUrl} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#FFF8EC]">
                        {user?.fullName}
                      </p>
                      <p className="truncate text-xs text-[#958B83]">{member.roleTitle}</p>
                    </div>
                  </div>
                )
              })}

              {project.openRoles.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                    Available Positions
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {project.openRoles.map((role) => (
                      <li
                        key={role}
                        className="rounded-lg border border-dashed border-emerald-200 bg-emerald-50/40 px-3 py-1.5 text-xs font-medium text-[#059669]"
                      >
                        {role}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Apply to Join */}
          {!isMember && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <UserPlus className="h-4 w-4 text-[#FFD54F]" />
                  Request to Join
                </CardTitle>
              </CardHeader>
              <CardContent>
                {myRequest ? (
                  <div className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#190B12] p-4 text-sm">
                    <p className="font-semibold text-[#FFF8EC]">
                      Application Status: {myRequest.status}
                    </p>
                    <p className="mt-1 text-xs text-[#C8C0B8]">
                      Role requested: {myRequest.desiredRole}
                    </p>
                    <p className="mt-2 text-xs text-[#958B83]">{myRequest.pitch}</p>
                  </div>
                ) : project.recruitmentStatus !== 'Recruiting' && project.availablePositions === 0 ? (
                  <p className="text-sm text-[#958B83]">
                    This project is currently not recruiting additional members.
                  </p>
                ) : (
                  <form onSubmit={handleJoinSubmit} className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                        Role you are applying for
                      </label>
                      {project.openRoles.length > 0 ? (
                        <Select
                          value={desiredRole || project.openRoles[0]}
                          onChange={(e) => setDesiredRole(e.target.value)}
                        >
                          {project.openRoles.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                          <option value="General Contributor">General Contributor</option>
                        </Select>
                      ) : (
                        <Input
                          value={desiredRole}
                          onChange={(e) => setDesiredRole(e.target.value)}
                          placeholder="e.g. Frontend Engineer"
                        />
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                        Why would you like to join?
                      </label>
                      <Textarea
                        required
                        rows={3}
                        value={pitch}
                        onChange={(e) => setPitch(e.target.value)}
                        placeholder="Share relevant skills, past builds, or availability..."
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                        GitHub / Portfolio URL (optional)
                      </label>
                      <Input
                        type="url"
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                        placeholder="https://github.com/username"
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={!pitch.trim()}>
                      Send Join Request
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this project?"
        description="This permanently removes the project listing, join requests, and comments."
        confirmLabel="Delete Project"
        onConfirm={() => {
          deleteProject(project.id)
          navigate('/projects')
        }}
      />

      <ConfirmDialog
        open={Boolean(rejectTargetId)}
        onOpenChange={(open) => !open && setRejectTargetId(null)}
        title="Reject join request?"
        description="The student will be notified that their request was declined."
        confirmLabel="Reject Request"
        onConfirm={() => {
          if (rejectTargetId) respondToJoinRequest(rejectTargetId, 'Rejected')
        }}
      />
    </div>
  )
}

