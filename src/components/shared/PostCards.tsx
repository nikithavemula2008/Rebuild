import { Calendar, CheckCircle2, Code2, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PostCardActions } from '@/components/shared/PostCardActions'
import { IdeaStatusBadge, ProjectStatusBadge } from '@/components/shared/StatusBadge'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useCampus } from '@/context/CampusContext'
import { formatRelativeDate, formatShortDate } from '@/lib/utils'
import type { Discussion, EventExperience, Idea, Project } from '@/types/campus'

export function IdeaCard({ idea }: { idea: Idea }) {
  const { getUserById, getClubById, getCommentsFor, toggleIdeaVote } = useCampus()
  const author = getUserById(idea.authorId)
  const club = getClubById(idea.clubId)
  const commentCount = getCommentsFor('idea', idea.id).length

  return (
    <Card className="flex h-full flex-col justify-between transition-shadow hover:shadow-md">
      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="default">{idea.category}</Badge>
            {club && (
              <Link to={`/clubs/${club.id}`}>
                <Badge variant="outline" className="hover:border-indigo-300">
                  {club.name}
                </Badge>
              </Link>
            )}
          </div>
          <IdeaStatusBadge status={idea.status} />
        </div>

        <Link to={`/ideas/${idea.id}`} className="group block">
          <h3 className="text-base font-semibold text-[#FFF8EC] group-hover:text-[#FFD54F]">
            {idea.title}
          </h3>
          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-[#C8C0B8]">
            {idea.description}
          </p>
        </Link>

        {idea.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {idea.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#2A1D1B] px-2 py-0.5 text-xs text-[#C8C0B8]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto space-y-3 pt-2">
          <div className="flex items-center justify-between text-xs text-[#958B83]">
            <div className="flex items-center gap-2">
              <Avatar name={author?.fullName ?? 'Student'} src={author?.avatarUrl} size="xs" />
              <span className="font-medium text-[#E7E0D6]">{author?.fullName ?? 'Student'}</span>
            </div>
            <span>{formatRelativeDate(idea.createdAt)}</span>
          </div>

          <PostCardActions
            postType="idea"
            postId={idea.id}
            detailPath={`/ideas/${idea.id}`}
            upvoterIds={idea.upvoterIds}
            commentCount={commentCount}
            onToggleVote={() => toggleIdeaVote(idea.id)}
          />
        </div>
      </CardContent>
    </Card>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  const { getUserById, getCommentsFor, toggleProjectVote } = useCampus()
  const owner = getUserById(project.ownerId)
  const commentCount = getCommentsFor('project', project.id).length

  return (
    <Card className="flex h-full flex-col justify-between transition-shadow hover:shadow-md">
      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="default" className="max-w-[70%] truncate">
            {project.domain}
          </Badge>
          <ProjectStatusBadge status={project.recruitmentStatus} />
        </div>

        <Link to={`/projects/${project.id}`} className="group block">
          <h3 className="text-base font-semibold text-[#FFF8EC] group-hover:text-[#FFD54F]">
            {project.title}
          </h3>
          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-[#C8C0B8]">
            {project.description}
          </p>
        </Link>

        <div className="flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center gap-1 rounded-md border border-[rgba(255,213,79,0.18)] bg-[#190B12] px-2 py-0.5 text-xs font-medium text-[#E7E0D6]"
            >
              <Code2 className="h-3 w-3 text-[#958B83]" />
              {tech}
            </span>
          ))}
        </div>

        <div className="rounded-lg bg-[#190B12] px-3 py-2 text-xs text-[#C8C0B8]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#FFF8EC]">
              <Users className="h-3.5 w-3.5 text-[#059669]" />
              Team {project.members.length}/{project.teamSize}
            </span>
            <span className="font-medium text-[#059669]">
              {project.availablePositions > 0
                ? `${project.availablePositions} open spot${project.availablePositions > 1 ? 's' : ''}`
                : 'Roster full'}
            </span>
          </div>
          {project.openRoles.length > 0 && (
            <p className="mt-1 truncate text-[#958B83]">
              Looking for: {project.openRoles.join(', ')}
            </p>
          )}
        </div>

        <div className="mt-auto space-y-3 pt-1">
          <div className="flex items-center justify-between text-xs text-[#958B83]">
            <div className="flex items-center gap-2">
              <Avatar name={owner?.fullName ?? 'Student'} src={owner?.avatarUrl} size="xs" />
              <span>
                Owner: <strong className="font-medium text-[#E7E0D6]">{owner?.fullName}</strong>
              </span>
            </div>
            <span>{formatRelativeDate(project.createdAt)}</span>
          </div>

          <PostCardActions
            postType="project"
            postId={project.id}
            detailPath={`/projects/${project.id}`}
            upvoterIds={project.upvoterIds}
            commentCount={commentCount}
            onToggleVote={() => toggleProjectVote(project.id)}
          />
        </div>
      </CardContent>
    </Card>
  )
}

export function ExperienceCard({ experience }: { experience: EventExperience }) {
  const { getUserById, getCommentsFor, toggleExperienceVote } = useCampus()
  const author = getUserById(experience.authorId)
  const commentCount = getCommentsFor('experience', experience.id).length

  return (
    <Card className="flex h-full flex-col justify-between transition-shadow hover:shadow-md">
      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="emerald">{experience.eventCategory}</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-[#958B83]">
            <Calendar className="h-3.5 w-3.5" />
            {formatShortDate(experience.eventDate)}
          </span>
        </div>

        <div>
          <p className="text-xs font-medium text-[#FFD54F]">
            {experience.eventName} · {experience.organizer}
          </p>
          <Link to={`/experiences/${experience.id}`} className="group mt-1 block">
            <h3 className="text-base font-semibold text-[#FFF8EC] group-hover:text-[#FFD54F]">
              {experience.title}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#C8C0B8]">
              {experience.detailedExperience}
            </p>
          </Link>
        </div>

        <div className="rounded-xl border border-[#246B5A] bg-[#15352F] p-3.5 shadow-[inset_0_1px_0_rgba(94,224,176,0.12),0_4px_12px_rgba(0,0,0,0.22)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#318C77] hover:bg-[#194039]">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5EE0B0]">
            <Sparkles className="h-3.5 w-3.5" />
            Key Learning
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#C5D8D0]">
            {experience.whatLearned}
          </p>
        </div>

        <div className="mt-auto space-y-3 pt-1">
          <div className="flex items-center justify-between text-xs text-[#958B83]">
            <div className="flex items-center gap-2">
              <Avatar name={author?.fullName ?? 'Student'} src={author?.avatarUrl} size="xs" />
              <span className="font-medium text-[#E7E0D6]">{author?.fullName}</span>
            </div>
            <span>{author?.department.split(' ')[0]}</span>
          </div>

          <PostCardActions
            postType="experience"
            postId={experience.id}
            detailPath={`/experiences/${experience.id}`}
            upvoterIds={experience.upvoterIds}
            commentCount={commentCount}
            onToggleVote={() => toggleExperienceVote(experience.id)}
          />
        </div>
      </CardContent>
    </Card>
  )
}

export function DiscussionCard({ discussion }: { discussion: Discussion }) {
  const { getUserById, getCommentsFor, toggleDiscussionVote } = useCampus()
  const author = getUserById(discussion.authorId)
  const commentCount = getCommentsFor('discussion', discussion.id).length

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="slate">{discussion.category}</Badge>
            {discussion.isResolved && (
              <Badge variant="emerald">
                <CheckCircle2 className="h-3 w-3" />
                Resolved
              </Badge>
            )}
          </div>
          <span className="text-xs text-[#958B83]">{formatRelativeDate(discussion.createdAt)}</span>
        </div>

        <Link to={`/discussions/${discussion.id}`} className="group block">
          <h3 className="text-base font-semibold text-[#FFF8EC] group-hover:text-[#FFD54F]">
            {discussion.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#C8C0B8]">
            {discussion.body}
          </p>
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 text-xs text-[#958B83]">
            <Avatar name={author?.fullName ?? 'Student'} src={author?.avatarUrl} size="xs" />
            <span className="font-medium text-[#E7E0D6]">{author?.fullName}</span>
            <span>· {author?.academicYear}</span>
          </div>
          {discussion.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {discussion.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-[#2A1D1B] px-2 py-0.5 text-xs text-[#C8C0B8]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <PostCardActions
          postType="discussion"
          postId={discussion.id}
          detailPath={`/discussions/${discussion.id}`}
          upvoterIds={discussion.upvoterIds}
          commentCount={commentCount}
          onToggleVote={() => toggleDiscussionVote(discussion.id)}
        />
      </CardContent>
    </Card>
  )
}

