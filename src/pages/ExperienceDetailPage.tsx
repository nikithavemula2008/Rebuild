import { useState } from 'react'
import {
  AlertCircle,
  ArrowBigUp,
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  Lightbulb,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CommentThread } from '@/components/shared/CommentThread'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useCampus } from '@/context/campus-context'
import { cn, formatShortDate } from '@/lib/utils'

export function ExperienceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    experiences,
    currentUser,
    getUserById,
    getClubById,
    toggleExperienceVote,
    deleteExperience,
    isBookmarked,
    toggleBookmark,
  } = useCampus()

  const [confirmDelete, setConfirmDelete] = useState(false)
  const experience = experiences.find((e) => e.id === id)

  if (!experience) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <h2 className="text-lg font-semibold text-[#FFF8EC]">Experience not found</h2>
          <Button className="mt-4" variant="outline" onClick={() => navigate('/experiences')}>
            Back to Event Experiences
          </Button>
        </CardContent>
      </Card>
    )
  }

  const author = getUserById(experience.authorId)
  const club = getClubById(experience.clubId)
  const hasVoted = currentUser ? experience.upvoterIds.includes(currentUser.id) : false
  const saved = isBookmarked('experience', experience.id)
  const isOwner = currentUser?.id === experience.authorId

  const knowledgeBlocks = [
    {
      title: 'What Did You Learn?',
      content: experience.whatLearned,
      icon: Sparkles,
      style: 'border-[#FFD54F]/30 bg-[#FFD54F]/12/50 text-[#FFD54F]',
    },
    {
      title: 'Preparation Tips',
      content: experience.preparationTips,
      icon: Compass,
      style: 'border-emerald-200 bg-emerald-50/50 text-[#059669]',
    },
    {
      title: 'What Went Well?',
      content: experience.whatWentWell,
      icon: CheckCircle2,
      style: 'border-emerald-200 bg-[#211719] text-[#059669]',
    },
    {
      title: 'What Could Be Improved?',
      content: experience.whatCouldImprove,
      icon: AlertCircle,
      style: 'border-amber-200 bg-amber-50/40 text-amber-700',
    },
  ]

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/experiences"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8C0B8] hover:text-[#FFD54F]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Event Experiences
      </Link>

      <Card>
        <CardContent className="space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="emerald">{experience.eventCategory}</Badge>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(255,213,79,0.18)] bg-[#190B12] px-3 py-0.5 text-xs font-medium text-[#E7E0D6]">
                <Calendar className="h-3.5 w-3.5 text-[#958B83]" />
                {formatShortDate(experience.eventDate)}
              </span>
              {club && (
                <Link to={`/clubs/${club.id}`}>
                  <Badge variant="outline" className="hover:border-indigo-300">
                    <Building2 className="h-3 w-3" />
                    {club.name}
                  </Badge>
                </Link>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={saved ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => toggleBookmark('experience', experience.id)}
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

          <div className="border-b border-[rgba(255,213,79,0.12)] pb-5">
            <p className="text-sm font-semibold text-[#FFD54F]">
              {experience.eventName} · Organized by {experience.organizer}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#FFF8EC]">
              {experience.title}
            </h1>

            <div className="mt-4 flex items-center gap-3">
              <Avatar name={author?.fullName ?? 'Student'} src={author?.avatarUrl} size="md" />
              <div>
                <p className="text-sm font-semibold text-[#FFF8EC]">{author?.fullName}</p>
                <p className="text-xs text-[#958B83]">
                  {author?.department} · {author?.academicYear}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#958B83]">
              Detailed Experience
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#E7E0D6]">
              {experience.detailedExperience}
            </p>
          </div>

          {/* Structured Knowledge Grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            {knowledgeBlocks.map((block) => {
              const Icon = block.icon
              return (
                <div key={block.title} className={cn('rounded-xl border p-4', block.style)}>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
                    <Icon className="h-4 w-4" />
                    {block.title}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#E7E0D6]">
                    {block.content}
                  </p>
                </div>
              )
            })}
          </div>

          {/* Advice for Future Participants */}
          <div className="rounded-xl border border-[#FFD54F]/30 bg-[#FFD54F]/10 p-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FFD54F]">
              <Lightbulb className="h-4 w-4" />
              Advice for Future Participants
            </p>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#FFF8EC]">
              {experience.adviceForFuture}
            </p>
          </div>

          {/* Optional Photos / Attachments */}
          {experience.attachments.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#958B83]">
                Photos & Attachments
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {experience.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="overflow-hidden rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#190B12]"
                  >
                    <img
                      src={att.url}
                      alt={att.name}
                      className="h-52 w-full object-cover bg-[#211719]"
                    />
                    <div className="p-3">
                      <p className="truncate text-xs font-semibold text-[#FFF8EC]">{att.name}</p>
                      {att.caption && (
                        <p className="mt-0.5 text-xs text-[#958B83]">{att.caption}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {experience.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {experience.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-[#2A1D1B] px-2.5 py-1 text-xs font-medium text-[#E7E0D6]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[rgba(255,213,79,0.12)] pt-4">
            <Button
              variant={hasVoted ? 'default' : 'outline'}
              onClick={() => toggleExperienceVote(experience.id)}
            >
              <ArrowBigUp className={cn('h-4 w-4', hasVoted && 'fill-white')} />
              {hasVoted ? 'Marked Helpful' : 'Helpful'} ({experience.upvoterIds.length})
            </Button>
            <span className="text-xs text-[#958B83]">
              {experience.upvoterIds.length} students found this experience helpful
            </span>
          </div>
        </CardContent>
      </Card>

      <CommentThread targetType="experience" targetId={experience.id} title="Follow-up Questions & Discussion" />

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this experience?"
        description="This permanently removes your event experience and its comments from the repository."
        confirmLabel="Delete Experience"
        onConfirm={() => {
          deleteExperience(experience.id)
          navigate('/experiences')
        }}
      />
    </div>
  )
}

