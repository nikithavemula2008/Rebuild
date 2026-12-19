import { useCallback } from 'react'
import { newId, type ActionDeps } from '@/context/store'
import type { Bookmark, Comment, PostType } from '@/types/campus'

/** Comments, replies and bookmarks. */
export function useCommentActions(deps: ActionDeps) {
  const { state, setState, requireAuth, denied, showToast, sync, notifyUser, toggleVote } = deps

  const addComment = useCallback(
    (targetType: PostType, targetId: string, body: string, parentId?: string) => {
      const user = requireAuth()
      if (!user) return
      if (!body.trim()) return
      const newComment: Comment = {
        id: newId(),
        authorId: user.id,
        targetType,
        targetId,
        parentId,
        body: body.trim(),
        upvoterIds: [user.id],
        createdAt: new Date().toISOString(),
      }

      let ownerId: string | undefined
      let title = ''
      let link = '/'
      if (targetType === 'idea') {
        const item = state.ideas.find((i) => i.id === targetId)
        ownerId = item?.authorId
        title = item?.title ?? ''
        link = `/ideas/${targetId}`
      } else if (targetType === 'project') {
        const item = state.projects.find((p) => p.id === targetId)
        ownerId = item?.ownerId
        title = item?.title ?? ''
        link = `/projects/${targetId}`
      } else if (targetType === 'experience') {
        const item = state.experiences.find((e) => e.id === targetId)
        ownerId = item?.authorId
        title = item?.title ?? ''
        link = `/experiences/${targetId}`
      } else {
        const item = state.discussions.find((d) => d.id === targetId)
        ownerId = item?.authorId
        title = item?.title ?? ''
        link = `/discussions/${targetId}`
      }

      setState((prev) => ({ ...prev, comments: [...prev.comments, newComment] }))
      sync(async (r) => {
        await r.createComment(newComment)
        await r.setVote(user.id, 'comment', newComment.id, true)
      })
      if (ownerId) {
        notifyUser({
          userId: ownerId,
          title: 'New comment on your post',
          message: `${user.fullName} commented on "${title}".`,
          link,
          type: 'comment',
        })
      }
      // Also tell the person whose comment was replied to.
      const parent = parentId ? state.comments.find((c) => c.id === parentId) : undefined
      if (parent && parent.authorId !== ownerId) {
        notifyUser({
          userId: parent.authorId,
          title: 'New reply to your comment',
          message: `${user.fullName} replied in "${title}".`,
          link,
          type: 'comment',
        })
      }
      showToast(parentId ? 'Reply posted' : 'Comment posted', undefined, 'success')
    },
    [
      notifyUser,
      requireAuth,
      setState,
      showToast,
      state.comments,
      state.discussions,
      state.experiences,
      state.ideas,
      state.projects,
      sync,
    ],
  )

  const toggleCommentVote = useCallback((commentId: string) => toggleVote('comment', commentId), [toggleVote])

  const deleteComment = useCallback(
    (commentId: string) => {
      const user = requireAuth()
      if (!user) return
      const target = state.comments.find((c) => c.id === commentId)
      if (!target) return
      if (target.authorId !== user.id) {
        denied('comment author')
        return
      }
      // Remove the comment and every reply below it, however deep.
      const doomed = new Set([commentId])
      let grew = true
      while (grew) {
        grew = false
        for (const c of state.comments) {
          if (c.parentId && doomed.has(c.parentId) && !doomed.has(c.id)) {
            doomed.add(c.id)
            grew = true
          }
        }
      }
      setState((prev) => ({ ...prev, comments: prev.comments.filter((c) => !doomed.has(c.id)) }))
      sync((r) => r.deleteComment(commentId))
      showToast('Comment removed', undefined, 'success')
    },
    [denied, requireAuth, setState, showToast, state.comments, sync],
  )

  const toggleBookmark = useCallback(
    (targetType: PostType, targetId: string) => {
      const user = requireAuth()
      if (!user) return
      const existing = state.bookmarks.find(
        (b) => b.userId === user.id && b.targetType === targetType && b.targetId === targetId,
      )
      const bookmark: Bookmark = existing ?? {
        id: newId(),
        userId: user.id,
        targetType,
        targetId,
        createdAt: new Date().toISOString(),
      }
      setState((prev) => ({
        ...prev,
        bookmarks: existing
          ? prev.bookmarks.filter((b) => b.id !== existing.id)
          : [bookmark, ...prev.bookmarks],
      }))
      sync((r) => r.setBookmark(bookmark, !existing))
      showToast(existing ? 'Removed from bookmarks' : 'Saved to bookmarks', undefined, 'success')
    },
    [requireAuth, setState, showToast, state.bookmarks, sync],
  )

  return { addComment, toggleCommentVote, deleteComment, toggleBookmark }
}
