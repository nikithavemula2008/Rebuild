import { useCallback } from 'react'
import { newId, type ActionDeps } from '@/context/store'
import type { CreateIdeaInput } from '@/context/campus-context'
import type { Idea, IdeaStatus } from '@/types/campus'

/** Ideas: create, vote, change status, delete. */
export function useIdeaActions(deps: ActionDeps) {
  const {
    state,
    setState,
    currentUser,
    requireAuth,
    denied,
    showToast,
    sync,
    notifyUser,
    toggleVote,
    removePostLocally,
  } = deps

  const createIdea = useCallback(
    (input: CreateIdeaInput): Idea | null => {
      const user = requireAuth()
      if (!user) return null
      const now = new Date().toISOString()
      const idea: Idea = {
        id: newId(),
        authorId: user.id,
        clubId: input.clubId || undefined,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        tags: input.tags,
        status: 'Proposed',
        expectedImpact: input.expectedImpact?.trim() || undefined,
        upvoterIds: [user.id],
        createdAt: now,
        updatedAt: now,
      }
      setState((prev) => ({ ...prev, ideas: [idea, ...prev.ideas] }))
      sync(async (r) => {
        await r.createIdea(idea)
        await r.setVote(user.id, 'idea', idea.id, true)
      })
      showToast('Idea published!', 'Students can now upvote and discuss your suggestion.', 'success')
      return idea
    },
    [requireAuth, setState, showToast, sync],
  )

  const canManageIdeaStatus = useCallback(
    (idea: Idea) => {
      // Authors can't change their own idea's status (e.g. mark it Implemented): club leads decide.
      if (!currentUser) return false
      if (currentUser.role === 'club_lead' || currentUser.role === 'admin') return true
      const club = idea.clubId ? state.clubs.find((c) => c.id === idea.clubId) : undefined
      return Boolean(club?.coreTeam.some((m) => m.userId === currentUser.id))
    },
    [currentUser, state.clubs],
  )

  const updateIdeaStatus = useCallback(
    (ideaId: string, status: IdeaStatus) => {
      const user = requireAuth()
      if (!user) return
      const target = state.ideas.find((i) => i.id === ideaId)
      if (!target) return
      if (!canManageIdeaStatus(target)) {
        denied('club leads or the club’s core team')
        return
      }
      setState((prev) => ({
        ...prev,
        ideas: prev.ideas.map((i) =>
          i.id === ideaId ? { ...i, status, updatedAt: new Date().toISOString() } : i,
        ),
      }))
      sync((r) => r.updateIdeaStatus(ideaId, status))
      notifyUser({
        userId: target.authorId,
        title: 'Idea status updated',
        message: `Your idea "${target.title}" moved to ${status}.`,
        link: `/ideas/${target.id}`,
        type: 'status_update',
      })
      showToast(`Status updated to ${status}`, undefined, 'success')
    },
    [canManageIdeaStatus, denied, notifyUser, requireAuth, setState, showToast, state.ideas, sync],
  )

  const toggleIdeaVote = useCallback((ideaId: string) => toggleVote('idea', ideaId), [toggleVote])

  const deleteIdea = useCallback(
    (ideaId: string) => {
      const user = requireAuth()
      if (!user) return
      const target = state.ideas.find((i) => i.id === ideaId)
      if (!target) return
      if (target.authorId !== user.id) {
        denied('author')
        return
      }
      removePostLocally('idea', ideaId)
      sync((r) => r.deletePost('idea', ideaId))
      showToast('Idea deleted', undefined, 'success')
    },
    [denied, removePostLocally, requireAuth, showToast, state.ideas, sync],
  )

  return { createIdea, canManageIdeaStatus, updateIdeaStatus, toggleIdeaVote, deleteIdea }
}
