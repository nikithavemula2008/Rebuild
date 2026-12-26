import { useState } from 'react'
import { ArrowBigUp, Bookmark, Flag, MessageSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/CampusContext'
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
  const { currentUser, isBookmarked, toggleBookmark, reportContent } = useCampus()
  const [reportOpen, setReportOpen] = useState(false)
  const [reason, setReason] = useState('')
  const hasVoted = currentUser ? upvoterIds.includes(currentUser.id) : false
  const saved = isBookmarked(postType, postId)

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (reason.trim().length < 3) return
    await reportContent(postType, postId, reason)
    setReason('')
    setReportOpen(false)
  }

  return (
    <>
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
            <ArrowBigUp className={cn('h-4 w-4', hasVoted && 'fill-[#FFD54F]')} />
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

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => toggleBookmark(postType, postId)}
            aria-label={saved ? 'Remove bookmark' : 'Bookmark post'}
            aria-pressed={saved}
            className={cn(
              'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors',
              saved
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'text-[#958B83] hover:bg-[#2A1D1B] hover:text-[#FFF8EC]',
            )}
          >
            <Bookmark className={cn('h-3.5 w-3.5', saved && 'fill-emerald-300')} />
            <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            aria-label="Report post"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#958B83] transition-colors hover:bg-[#2A1D1B] hover:text-amber-300"
          >
            <Flag className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Report Content</DialogTitle>
            <DialogDescription>
              Let the REBUILT admin team know why this {postType} violates community guidelines.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReportSubmit} className="mt-4 space-y-3">
            <Textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe the issue (spam, inappropriate content, misinformation...)"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit Report</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
