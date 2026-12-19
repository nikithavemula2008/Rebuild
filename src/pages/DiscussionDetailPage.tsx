import { useState } from 'react'
import {
  ArrowBigUp,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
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
import { cn, formatRelativeDate } from '@/lib/utils'

export function DiscussionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    discussions,
    currentUser,
    getUserById,
    getClubById,
    toggleDiscussionVote,
    toggleDiscussionResolved,
    deleteDiscussion,
    isBookmarked,
    toggleBookmark,
  } = useCampus()

  const [confirmDelete, setConfirmDelete] = useState(false)
  const discussion = discussions.find((d) => d.id === id)

  if (!discussion) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <h2 className="text-lg font-semibold text-[#FFF8EC]">Discussion not found</h2>
          <Button className="mt-4" variant="outline" onClick={() => navigate('/discussions')}>
            Back to Discussions
          </Button>
        </CardContent>
      </Card>
    )
  }

  const author = getUserById(discussion.authorId)
  const club = getClubById(discussion.clubId)
  const hasVoted = currentUser ? discussion.upvoterIds.includes(currentUser.id) : false
  const saved = isBookmarked('discussion', discussion.id)
  const isOwner = currentUser?.id === discussion.authorId

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/discussions"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8C0B8] hover:text-[#FFD54F]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Discussions
      </Link>

      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="slate">{discussion.category}</Badge>
              {discussion.isResolved && (
                <Badge variant="emerald">
                  <CheckCircle2 className="h-3 w-3" />
                  Resolved
                </Badge>
              )}
              {club && (
                <Link to={`/clubs/${club.id}`}>
                  <Badge variant="outline">{club.name}</Badge>
                </Link>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isOwner && (
                <Button
                  variant={discussion.isResolved ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => toggleDiscussionResolved(discussion.id)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {discussion.isResolved ? 'Resolved' : 'Mark Resolved'}
                </Button>
              )}
              <Button
                variant={saved ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => toggleBookmark('discussion', discussion.id)}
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
                </Button>
              )}
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">{discussion.title}</h1>
            <div className="mt-3 flex items-center gap-2.5 text-xs text-[#958B83]">
              <Avatar name={author?.fullName ?? 'Student'} src={author?.avatarUrl} size="sm" />
              <span className="font-semibold text-[#FFF8EC]">{author?.fullName}</span>
              <span>· {author?.department}</span>
              <span>· {formatRelativeDate(discussion.createdAt)}</span>
            </div>
          </div>

          <p className="whitespace-pre-line text-sm leading-relaxed text-[#E7E0D6]">
            {discussion.body}
          </p>

          {discussion.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {discussion.tags.map((tag) => (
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
              onClick={() => toggleDiscussionVote(discussion.id)}
            >
              <ArrowBigUp className={cn('h-4 w-4', hasVoted && 'fill-white')} />
              Upvote ({discussion.upvoterIds.length})
            </Button>
          </div>
        </CardContent>
      </Card>

      <CommentThread targetType="discussion" targetId={discussion.id} title="Replies" />

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete discussion?"
        description="This permanently deletes the discussion thread and all replies."
        confirmLabel="Delete"
        onConfirm={() => {
          deleteDiscussion(discussion.id)
          navigate('/discussions')
        }}
      />
    </div>
  )
}

