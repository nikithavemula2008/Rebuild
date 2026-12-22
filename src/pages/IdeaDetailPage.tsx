import { useState } from 'react'
import {
  ArrowBigUp,
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CommentThread } from '@/components/shared/CommentThread'
import { IdeaStatusBadge } from '@/components/shared/StatusBadge'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Select } from '@/components/ui/input'
import { useCampus } from '@/context/CampusContext'
import { cn, formatShortDate } from '@/lib/utils'
import { IDEA_STATUSES, type IdeaStatus } from '@/types/campus'

export function IdeaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    ideas,
    currentUser,
    getUserById,
    getClubById,
    toggleIdeaVote,
    updateIdeaStatus,
    deleteIdea,
    isBookmarked,
    toggleBookmark,
    isSupabaseReady,
  } = useCampus()

  const [confirmDelete, setConfirmDelete] = useState(false)
  const idea = ideas.find((i) => i.id === id)

  if (!idea) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <h2 className="text-lg font-semibold text-[#FFF8EC]">Idea not found</h2>
          <p className="mt-1 text-sm text-[#958B83]">
            This idea may have been removed or the link is outdated.
          </p>
          <Button className="mt-4" variant="outline" onClick={() => navigate('/ideas')}>
            Back to Ideas
          </Button>
        </CardContent>
      </Card>
    )
  }

  const author = getUserById(idea.authorId)
  const club = getClubById(idea.clubId)
  const hasVoted = currentUser ? idea.upvoterIds.includes(currentUser.id) : false
  const saved = isBookmarked('idea', idea.id)
  // Same rule as the database (guard_idea_status): admins or the idea's club core team.
  // In demo mode, sample club leads can also change it so the flow can be tried out.
  const ideaClub = idea.clubId ? getClubById(idea.clubId) : undefined
  const canManageStatus = Boolean(
    currentUser &&
      (currentUser.role === 'admin' ||
        ideaClub?.coreTeam.some((m) => m.userId === currentUser.id) ||
        (!isSupabaseReady && currentUser.role === 'club_lead')),
  )
  const isOwner = currentUser?.id === idea.authorId

  const currentStageIndex = IDEA_STATUSES.indexOf(idea.status)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/ideas"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8C0B8] hover:text-[#FFD54F]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Ideas & Suggestions
      </Link>

      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{idea.category}</Badge>
              <IdeaStatusBadge status={idea.status} />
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
                onClick={() => toggleBookmark('idea', idea.id)}
              >
                <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} />
                {saved ? 'Saved' : 'Save'}
              </Button>
              {isOwner && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              )}
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">{idea.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#958B83]">
              <div className="flex items-center gap-2">
                <Avatar name={author?.fullName ?? 'Student'} src={author?.avatarUrl} size="sm" />
                <div>
                  <span className="block font-semibold text-[#FFF8EC]">{author?.fullName}</span>
                  <span>
                    {author?.department} · {author?.academicYear}
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Submitted {formatShortDate(idea.createdAt)}
              </span>
            </div>
          </div>

          <p className="whitespace-pre-line text-sm leading-relaxed text-[#E7E0D6]">
            {idea.description}
          </p>

          {idea.expectedImpact && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                <Sparkles className="h-4 w-4" />
                Expected Campus Impact
              </p>
              <p className="mt-1 text-sm text-[#E7E0D6]">{idea.expectedImpact}</p>
            </div>
          )}

          {idea.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {idea.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-[#2A1D1B] px-2.5 py-1 text-xs font-medium text-[#E7E0D6]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Implementation Progress Tracker */}
          <div className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#190B12]/80 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                Idea Progress Tracker
              </p>
              {canManageStatus && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#958B83]">Update status:</span>
                  <Select
                    value={idea.status}
                    onChange={(e) => updateIdeaStatus(idea.id, e.target.value as IdeaStatus)}
                    className="h-8 w-44 text-xs"
                  >
                    {IDEA_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {IDEA_STATUSES.map((stage, idx) => {
                const reached = idx <= currentStageIndex
                return (
                  <div
                    key={stage}
                    className={cn(
                      'rounded-lg border px-2.5 py-2 text-center text-xs font-medium',
                      reached
                        ? 'border-[#FFD54F]/30 bg-[#FFD54F]/12 text-[#FFD54F]'
                        : 'border-[rgba(255,213,79,0.18)] bg-[#211719] text-[#958B83]',
                    )}
                  >
                    {stage}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[rgba(255,213,79,0.12)] pt-4">
            <Button
              variant={hasVoted ? 'default' : 'outline'}
              onClick={() => toggleIdeaVote(idea.id)}
            >
              <ArrowBigUp className={cn('h-4 w-4', hasVoted && 'fill-white')} />
              {hasVoted ? 'Upvoted' : 'Upvote Idea'} ({idea.upvoterIds.length})
            </Button>
            <span className="text-xs text-[#958B83]">
              {idea.upvoterIds.length} student{idea.upvoterIds.length === 1 ? '' : 's'} support
              this suggestion
            </span>
          </div>
        </CardContent>
      </Card>

      <CommentThread targetType="idea" targetId={idea.id} />

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this idea?"
        description="This action permanently deletes your idea along with its comments."
        confirmLabel="Delete Idea"
        onConfirm={() => {
          deleteIdea(idea.id)
          navigate('/ideas')
        }}
      />
    </div>
  )
}

