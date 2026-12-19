import { ArrowBigUp, Bookmark, MessageSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCampus } from '@/context/campus-context'
import { cn } from '@/lib/utils'
import type { PostType } from '@/types/campus'

interface PostCardActionsProps {
  postType: PostType
  postId: string
  detailPath: string
  upvoterIds: string[]
  commentCount: number
  onToggleVote: () => void
}

export function PostCardActions({
  postType,
  postId,
  detailPath,
  upvoterIds,
  commentCount,
  onToggleVote,
}: PostCardActionsProps) {
  const { currentUser, isBookmarked, toggleBookmark } = useCampus()
  const hasVoted = currentUser ? upvoterIds.includes(currentUser.id) : false
  const saved = isBookmarked(postType, postId)

  return (
    <div className="flex items-center justify-between border-t border-[rgba(255,213,79,0.12)] pt-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleVote}
          aria-pressed={hasVoted}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
            hasVoted
              ? 'border-[#FFD54F]/30 bg-[#FFD54F]/12 text-[#FFD54F]'
              : 'border-[rgba(255,213,79,0.18)] bg-[#211719] text-[#C8C0B8] hover:bg-[#190B12] hover:text-[#FFF8EC]',
          )}
        >
          <ArrowBigUp className={cn('h-4 w-4', hasVoted && 'fill-[#4F46E5]')} />
          <span>{upvoterIds.length}</span>
        </button>

        <Link
          to={detailPath}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(255,213,79,0.18)] bg-[#211719] px-2.5 py-1 text-xs font-medium text-[#C8C0B8] transition-colors hover:bg-[#190B12] hover:text-[#FFF8EC]"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>{commentCount}</span>
        </Link>
      </div>

      <button
        type="button"
        onClick={() => toggleBookmark(postType, postId)}
        aria-label={saved ? 'Remove bookmark' : 'Bookmark post'}
        aria-pressed={saved}
        className={cn(
          'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors',
          saved
            ? 'bg-emerald-50 text-[#059669]'
            : 'text-[#958B83] hover:bg-[#2A1D1B] hover:text-[#FFF8EC]',
        )}
      >
        <Bookmark className={cn('h-3.5 w-3.5', saved && 'fill-[#059669]')} />
        <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
      </button>
    </div>
  )
}

