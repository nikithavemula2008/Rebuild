import { useCallback } from 'react'
import { newId, type ActionDeps } from '@/context/store'
import type { CreateExperienceInput } from '@/context/campus-context'
import type { EventExperience } from '@/types/campus'

/** Event experiences: create, vote, delete. */
export function useExperienceActions(deps: ActionDeps) {
  const { state, setState, requireAuth, denied, showToast, sync, toggleVote, removePostLocally } = deps

  const createExperience = useCallback(
    (input: CreateExperienceInput): EventExperience | null => {
      const user = requireAuth()
      if (!user) return null
      const exp: EventExperience = {
        id: newId(),
        authorId: user.id,
        clubId: input.clubId || undefined,
        eventName: input.eventName.trim(),
        organizer: input.organizer.trim(),
        eventCategory: input.eventCategory,
        eventDate: input.eventDate,
        title: input.title.trim(),
        detailedExperience: input.detailedExperience.trim(),
        whatLearned: input.whatLearned.trim(),
        preparationTips: input.preparationTips.trim(),
        whatWentWell: input.whatWentWell.trim(),
        whatCouldImprove: input.whatCouldImprove.trim(),
        adviceForFuture: input.adviceForFuture.trim(),
        attachments: input.attachments,
        tags: input.tags,
        upvoterIds: [user.id],
        createdAt: new Date().toISOString(),
      }
      setState((prev) => ({ ...prev, experiences: [exp, ...prev.experiences] }))
      sync(async (r) => {
        await r.createExperience(exp)
        await r.setVote(user.id, 'experience', exp.id, true)
      })
      showToast(
        'Experience shared!',
        'Your insights are now part of the campus knowledge repository.',
        'success',
      )
      return exp
    },
    [requireAuth, setState, showToast, sync],
  )

  const toggleExperienceVote = useCallback(
    (experienceId: string) => toggleVote('experience', experienceId),
    [toggleVote],
  )

  const deleteExperience = useCallback(
    (experienceId: string) => {
      const user = requireAuth()
      if (!user) return
      const target = state.experiences.find((e) => e.id === experienceId)
      if (!target) return
      if (target.authorId !== user.id) {
        denied('author')
        return
      }
      removePostLocally('experience', experienceId)
      sync((r) => r.deletePost('experience', experienceId))
      showToast('Experience deleted', undefined, 'success')
    },
    [denied, removePostLocally, requireAuth, showToast, state.experiences, sync],
  )

  return { createExperience, toggleExperienceVote, deleteExperience }
}
