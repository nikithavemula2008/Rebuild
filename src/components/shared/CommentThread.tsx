import { useState } from 'react'
import { ArrowBigUp, CornerDownRight, MessageSquare, Reply, Trash2 } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { cn, formatRelativeDate } from '@/lib/utils'
import type { Comment, PostType } from '@/types/campus'

interface CommentThreadProps {
  targetType: PostType
  targetId: string
  title?: string
}

export function CommentThread({
  targetType,
  targetId,
  title = 'Comments & Discussion',
}: CommentThreadProps) {
  const { currentUser, getUserById, getCommentsFor, addComment, toggleCommentVote, deleteComment } =
    useCampus()
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Comment | null>(null)

  const comments = getCommentsFor(targetType, targetId)
  const topLevel = comments.filter((c) => !c.parentId)
  const getReplies = (parentId: string) => comments.filter((c) => c.parentId === parentId)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return
    addComment(targetType, targetId, newComment)
    setNewComment('')
  }

  const handleReplySubmit = (e: React.FormEvent, parentId: string) => {
    e.preventDefault()
    if (!replyText.trim()) return
    addComment(targetType, targetId, replyText, parentId)
    setReplyText('')
    setReplyingTo(null)
  }

  const renderComment = (comment: Comment, isReply = false) => {
    const author = getUserById(comment.authorId)
    const hasVoted = currentUser ? comment.upvoterIds.includes(currentUser.id) : false
    const isOwner = currentUser?.id === comment.authorId
    const replies = getReplies(comment.id)

    return (
      <div
        key={comment.id}
        className={cn(
          'rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-4',
          isReply && 'ml-6 sm:ml-10 bg-[#190B12]/80',
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isReply && <CornerDownRight className="h-3.5 w-3.5 text-[#958B83]" />}
            <Avatar name={author?.fullName ?? 'Student'} src={author?.avatarUrl} size="sm" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-[#FFF8EC]">
                  {author?.fullName ?? 'Campus Student'}
                </span>
                {author && (
                  <span className="text-xs text-[#958B83]">
                    {author.department} · {author.academicYear}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#958B83]">{formatRelativeDate(comment.createdAt)}</p>
            </div>
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={() => setDeleteTarget(comment)}
              className="rounded-md p-1 text-[#958B83] hover:bg-red-50 hover:text-red-600"
              aria-label="Delete comment"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#E7E0D6]">
          {comment.body}
        </p>

        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => toggleCommentVote(comment.id)}
            className={cn(
              'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors',
              hasVoted
                ? 'border-[#FFD54F]/30 bg-[#FFD54F]/12 text-[#FFD54F]'
                : 'border-[rgba(255,213,79,0.18)] bg-[#211719] text-[#C8C0B8] hover:bg-[#190B12]',
            )}
          >
            <ArrowBigUp className={cn('h-3.5 w-3.5', hasVoted && 'fill-[#4F46E5]')} />
            <span>{comment.upvoterIds.length}</span>
          </button>

          {!isReply && (
            <button
              type="button"
              onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#958B83] hover:text-[#FFD54F]"
            >
              <Reply className="h-3.5 w-3.5" />
              <span>Reply</span>
            </button>
          )}
        </div>

        {replyingTo === comment.id && (
          <form onSubmit={(e) => handleReplySubmit(e, comment.id)} className="mt-3 space-y-2">
            <Textarea
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to ${author?.fullName ?? 'student'}...`}
              className="min-h-[72px]"
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setReplyingTo(null)
                  setReplyText('')
                }}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={!replyText.trim()}>
                Post Reply
              </Button>
            </div>
          </form>
        )}

        {replies.length > 0 && (
          <div className="mt-3 space-y-2.5">
            {replies.map((reply) => renderComment(reply, true))}
          </div>
        )}
      </div>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-[#FFD54F]" />
        <h2 className="text-base font-semibold text-[#FFF8EC]">
          {title} ({comments.length})
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-4">
        <Textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={
            currentUser
              ? 'Share constructive feedback, questions, or follow-up tips...'
              : 'Sign in to join the conversation...'
          }
          rows={3}
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-[#958B83]">
            {currentUser ? `Posting as ${currentUser.fullName}` : 'Sign in required to post'}
          </span>
          <Button type="submit" size="sm" disabled={!newComment.trim()}>
            Post Comment
          </Button>
        </div>
      </form>

      {topLevel.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[rgba(255,213,79,0.18)] bg-[#211719] p-6 text-center text-sm text-[#958B83]">
          No comments yet. Start the discussion above.
        </div>
      ) : (
        <div className="space-y-3">{topLevel.map((c) => renderComment(c))}</div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete comment?"
        description="This will remove your comment and any direct replies attached to it."
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTarget) deleteComment(deleteTarget.id)
        }}
      />
    </section>
  )
}

