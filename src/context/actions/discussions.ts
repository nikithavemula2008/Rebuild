import { useCallback } from 'react'
import { newId, type ActionDeps } from '@/context/store'
import type { CreateDiscussionInput } from '@/context/campus-context'
import type { Discussion } from '@/types/campus'

/** Discussions: create, vote, resolve, delete. */
export function useDiscussionActions(deps: ActionDeps) {
  const { state, setState, requireAuth, denied, showToast, sync, toggleVote, removePostLocally } = deps

  const createDiscussion = useCallback(
    (input: CreateDiscussionInput): Discussion | null => {
      const user = requireAuth()
      if (!user) return null
      const now = new Date().toISOString()
      const disc: Discussion = {
        id: newId(),
        authorId: user.id,
        clubId: input.clubId || undefined,
        title: input.title.trim(),
        body: input.body.trim(),
        category: input.category,
        tags: input.tags,
        isResolved: false,
        upvoterIds: [user.id],
        createdAt: now,
        updatedAt: now,
      }
      setState((prev) => ({ ...prev, discussions: [disc, ...prev.discussions] }))
      sync(async (r) => {
        await r.createDiscussion(disc)
        await r.setVote(user.id, 'discussion', disc.id, true)
      })
      showToast('Discussion started!', 'Community members can now reply.', 'success')
      return disc
    },
    [requireAuth, setState, showToast, sync],
  )

  const toggleDiscussionVote = useCallback(
    (discussionId: string) => toggleVote('discussion', discussionId),
    [toggleVote],
  )

  const toggleDiscussionResolved = useCallback(
    (discussionId: string) => {
      const user = requireAuth()
      if (!user) return
      const target = state.discussions.find((d) => d.id === discussionId)
      if (!target) return
      if (target.authorId !== user.id) {
        denied('author')
        return
      }
      const isResolved = !target.isResolved
      setState((prev) => ({
        ...prev,
        discussions: prev.discussions.map((d) => (d.id === discussionId ? { ...d, isResolved } : d)),
      }))
      sync((r) => r.setDiscussionResolved(discussionId, isResolved))
    },
    [denied, requireAuth, setState, state.discussions, sync],
  )

  const deleteDiscussion = useCallback(
    (discussionId: string) => {
      const user = requireAuth()
      if (!user) return
      const target = state.discussions.find((d) => d.id === discussionId)
      if (!target) return
      if (target.authorId !== user.id) {
        denied('author')
        return
      }
      removePostLocally('discussion', discussionId)
      sync((r) => r.deletePost('discussion', discussionId))
      showToast('Discussion deleted', undefined, 'success')
    },
    [denied, removePostLocally, requireAuth, showToast, state.discussions, sync],
  )

  return { createDiscussion, toggleDiscussionVote, toggleDiscussionResolved, deleteDiscussion }
}
