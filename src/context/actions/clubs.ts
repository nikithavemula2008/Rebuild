import { useCallback } from 'react'
import {
  newId,
  toggleId,
  isLive,
  resultMessage,
  type NotificationInput,
  type ActionDeps,
} from '@/context/store'
import type { SubmitClubApplicationInput } from '@/context/campus-context'
import type { ClubApplication, ClubInterviewDetails } from '@/types/campus'

/** Clubs, events and the recruitment pipeline (apply → shortlist → interview → result). */
export function useClubActions(deps: ActionDeps) {
  const { state, setState, currentUser, requireAuth, denied, showToast, sync, notifyUser, notifySelf } = deps

  const toggleClubMembership = useCallback(
    (clubId: string) => {
      const user = requireAuth()
      if (!user) return
      const club = state.clubs.find((c) => c.id === clubId)
      if (!club) return
      const isMember = club.memberIds.includes(user.id)
      if (isMember && club.coreTeam.some((m) => m.userId === user.id)) {
        showToast(
          'You are on the core team',
          'Ask another core-team member or an admin to remove you.',
          'error',
        )
        return
      }
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) =>
          c.id === clubId ? { ...c, memberIds: toggleId(c.memberIds, user.id) } : c,
        ),
        users: prev.users.map((u) => (u.id === user.id ? { ...u, clubIds: toggleId(u.clubIds, clubId) } : u)),
      }))
      sync((r) => r.setClubMembership(clubId, user.id, !isMember))
      showToast(isMember ? 'Left club' : 'Joined club!', undefined, 'success')
    },
    [requireAuth, setState, showToast, state.clubs, sync],
  )

  const toggleEventRsvp = useCallback(
    (eventId: string) => {
      const user = requireAuth()
      if (!user) return
      const evt = state.events.find((e) => e.id === eventId)
      if (!evt) return
      const going = !evt.rsvpUserIds.includes(user.id)
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) =>
          e.id === eventId ? { ...e, rsvpUserIds: toggleId(e.rsvpUserIds, user.id) } : e,
        ),
      }))
      sync((r) => r.setRsvp(eventId, user.id, going))
      showToast(going ? 'RSVP confirmed' : 'RSVP cancelled', undefined, 'success')
    },
    [requireAuth, setState, showToast, state.events, sync],
  )

  const isClubAdmin = useCallback(
    (clubId: string) => {
      if (!currentUser) return false
      const club = state.clubs.find((c) => c.id === clubId)
      if (!club) return false
      const onCoreTeam = club.coreTeam.some((member) => member.userId === currentUser.id)
      // Live mode: the database's club_members table decides. Demo mode: also require the club_lead role.
      return isLive ? onCoreTeam : onCoreTeam && currentUser.role !== 'student'
    },
    [currentUser, state.clubs],
  )

  const submitClubApplication = useCallback(
    (input: SubmitClubApplicationInput): { ok: boolean; error?: string } => {
      const user = requireAuth()
      if (!user) return { ok: false, error: 'Please sign in to apply.' }

      const club = state.clubs.find((c) => c.id === input.clubId)
      if (!club) return { ok: false, error: 'Club not found.' }
      if (club.memberIds.includes(user.id)) {
        return { ok: false, error: 'You are already a confirmed member of this club.' }
      }
      if (state.clubApplications.some((app) => app.clubId === input.clubId && app.studentId === user.id)) {
        return { ok: false, error: 'You have already submitted an application to this club.' }
      }

      const now = new Date().toISOString()
      const application: ClubApplication = {
        id: newId(),
        clubId: input.clubId,
        studentId: user.id,
        studentName: input.studentName.trim(),
        studentRollId: input.studentRollId.trim(),
        email: input.email.trim(),
        department: input.department.trim(),
        academicYear: input.academicYear.trim(),
        motivation: input.motivation.trim(),
        skillsToContribute: input.skillsToContribute.trim(),
        interests: input.interests.trim(),
        previousExperience: input.previousExperience?.trim() || undefined,
        additionalInfo: input.additionalInfo?.trim() || undefined,
        status: 'Pending Review',
        resultPublished: false,
        membershipConfirmed: false,
        createdAt: now,
        updatedAt: now,
      }

      setState((prev) => ({ ...prev, clubApplications: [application, ...prev.clubApplications] }))
      sync((r) => r.createClubApplication(application))
      notifySelf({
        title: `Application submitted to ${club.name}`,
        message:
          'Your application has been submitted successfully. You can track its progress in My Club Applications.',
        link: '/clubs?tab=applications',
        type: 'club',
      })
      // Every core-team member gets a notification (previously only the last one did).
      for (const lead of club.coreTeam) {
        notifyUser({
          userId: lead.userId,
          title: `New application for ${club.name}`,
          message: `${application.studentName} (${application.studentRollId}) applied for membership.`,
          link: `/clubs?tab=admin&clubId=${club.id}`,
          type: 'club',
        })
      }

      showToast(
        'Application Submitted',
        'Your application has been submitted successfully. You can track its progress in My Club Applications.',
        'success',
      )
      return { ok: true }
    },
    [notifySelf, notifyUser, requireAuth, setState, showToast, state.clubApplications, state.clubs, sync],
  )

  /** Shared helper for the core-team actions on an application. */
  const updateApplicationAsAdmin = useCallback(
    (
      applicationId: string,
      change: (app: ClubApplication, now: string) => ClubApplication,
      notification:
        ((app: ClubApplication, clubName: string) => Omit<NotificationInput, 'userId' | 'type'>) | null,
    ): ClubApplication | null => {
      const user = requireAuth()
      if (!user) return null
      const target = state.clubApplications.find((a) => a.id === applicationId)
      if (!target) return null
      if (!isClubAdmin(target.clubId)) {
        denied('club core team')
        return null
      }
      const clubName = state.clubs.find((c) => c.id === target.clubId)?.name ?? 'the club'
      const updated = change(target, new Date().toISOString())
      setState((prev) => ({
        ...prev,
        clubApplications: prev.clubApplications.map((a) => (a.id === applicationId ? updated : a)),
      }))
      sync((r) => r.updateClubApplication(updated))
      if (notification) {
        notifyUser({ ...notification(updated, clubName), userId: target.studentId, type: 'club' })
      }
      return updated
    },
    [denied, isClubAdmin, notifyUser, requireAuth, setState, state.clubApplications, state.clubs, sync],
  )

  const shortlistClubApplication = useCallback(
    (applicationId: string, adminRemarks?: string) => {
      const updated = updateApplicationAsAdmin(
        applicationId,
        (a, now) => ({
          ...a,
          status: 'Shortlisted',
          adminRemarks: adminRemarks !== undefined ? adminRemarks : a.adminRemarks,
          updatedAt: now,
        }),
        (_a, clubName) => ({
          title: `Shortlisted by ${clubName}`,
          message: `Congratulations! Your application to ${clubName} has been shortlisted for an interview.`,
          link: '/clubs?tab=applications',
        }),
      )
      if (updated)
        showToast('Applicant shortlisted', `${updated.studentName} has been shortlisted.`, 'success')
    },
    [showToast, updateApplicationAsAdmin],
  )

  const scheduleClubInterview = useCallback(
    (applicationId: string, interview: Omit<ClubInterviewDetails, 'scheduledAt' | 'updatedAt'>) => {
      const isReschedule = Boolean(state.clubApplications.find((a) => a.id === applicationId)?.interview)
      const updated = updateApplicationAsAdmin(
        applicationId,
        (a, now) => ({
          ...a,
          status: 'Interview Scheduled',
          interview: {
            ...interview,
            scheduledAt: a.interview?.scheduledAt ?? now,
            updatedAt: isReschedule ? now : undefined,
          },
          updatedAt: now,
        }),
        (_a, clubName) => ({
          title: isReschedule ? `Interview rescheduled · ${clubName}` : `Interview scheduled · ${clubName}`,
          message: `${interview.date} at ${interview.time} (${interview.mode}) · ${interview.venueOrLink}`,
          link: '/clubs?tab=applications',
        }),
      )
      if (updated) {
        showToast(
          isReschedule ? 'Interview rescheduled' : 'Interview scheduled',
          `${updated.studentName} has been notified.`,
          'success',
        )
      }
    },
    [showToast, state.clubApplications, updateApplicationAsAdmin],
  )

  const markClubInterviewCompleted = useCallback(
    (applicationId: string, adminRemarks?: string) => {
      const updated = updateApplicationAsAdmin(
        applicationId,
        (a, now) => ({
          ...a,
          status: 'Interview Completed',
          adminRemarks: adminRemarks !== undefined ? adminRemarks : a.adminRemarks,
          updatedAt: now,
        }),
        (_a, clubName) => ({
          title: `Interview completed · ${clubName}`,
          message: `Your interview with ${clubName} is marked completed. Final results will be published soon.`,
          link: '/clubs?tab=applications',
        }),
      )
      if (updated) showToast('Interview marked completed', undefined, 'success')
    },
    [showToast, updateApplicationAsAdmin],
  )

  const updateClubApplicationDecision = useCallback(
    (
      applicationId: string,
      outcome: 'Selected' | 'Rejected' | 'Waitlisted',
      publishNow: boolean,
      adminRemarks?: string,
    ) => {
      const updated = updateApplicationAsAdmin(
        applicationId,
        (a, now) => ({
          ...a,
          finalOutcome: outcome,
          resultPublished: publishNow,
          status: publishNow ? outcome : a.status,
          adminRemarks: adminRemarks !== undefined ? adminRemarks : a.adminRemarks,
          updatedAt: now,
        }),
        publishNow
          ? (_a, clubName) => ({
              title: `Final result published · ${clubName}`,
              message: resultMessage(outcome, clubName),
              link: '/clubs?tab=applications',
            })
          : null,
      )
      if (updated) {
        showToast(
          publishNow ? `Result published: ${outcome}` : `Decision saved (${outcome})`,
          publishNow
            ? `${updated.studentName} has been notified.`
            : 'Saved privately. Publish when ready for the student to view.',
          'success',
        )
      }
    },
    [showToast, updateApplicationAsAdmin],
  )

  const publishClubApplicationResult = useCallback(
    (applicationId: string) => {
      const target = state.clubApplications.find((a) => a.id === applicationId)
      if (!target?.finalOutcome) return
      const outcome = target.finalOutcome
      const updated = updateApplicationAsAdmin(
        applicationId,
        (a, now) => ({ ...a, resultPublished: true, status: outcome, updatedAt: now }),
        (_a, clubName) => ({
          title: `Final result published · ${clubName}`,
          message: resultMessage(outcome, clubName),
          link: '/clubs?tab=applications',
        }),
      )
      if (updated)
        showToast('Final result published', `${updated.studentName} can now view the outcome.`, 'success')
    },
    [showToast, state.clubApplications, updateApplicationAsAdmin],
  )

  const respondToClubOffer = useCallback(
    (applicationId: string, accept: boolean) => {
      const user = requireAuth()
      if (!user) return
      const target = state.clubApplications.find((a) => a.id === applicationId)
      if (
        !target ||
        target.studentId !== user.id ||
        !target.resultPublished ||
        target.finalOutcome !== 'Selected'
      ) {
        return
      }
      const club = state.clubs.find((c) => c.id === target.clubId)
      const clubName = club?.name ?? 'the club'
      const alreadyMember = club?.memberIds.includes(user.id) ?? false
      const updated: ClubApplication = {
        ...target,
        membershipConfirmed: accept,
        membershipDeclined: !accept,
        updatedAt: new Date().toISOString(),
      }

      setState((prev) => ({
        ...prev,
        clubApplications: prev.clubApplications.map((a) => (a.id === applicationId ? updated : a)),
        clubs:
          accept && !alreadyMember
            ? prev.clubs.map((c) =>
                c.id === target.clubId ? { ...c, memberIds: [...c.memberIds, user.id] } : c,
              )
            : prev.clubs,
        users:
          accept && !alreadyMember
            ? prev.users.map((u) => (u.id === user.id ? { ...u, clubIds: [...u.clubIds, target.clubId] } : u))
            : prev.users,
      }))
      sync(async (r) => {
        await r.respondToClubOffer(updated)
        if (accept && !alreadyMember) await r.setClubMembership(target.clubId, user.id, true)
      })
      notifySelf({
        title: accept ? `Membership confirmed · ${clubName}` : `Offer declined · ${clubName}`,
        message: accept
          ? `Welcome to ${clubName}! Your membership is now active.`
          : `You declined the membership offer for ${clubName}.`,
        link: `/clubs/${target.clubId}`,
        type: 'club',
      })
      showToast(
        accept ? `Welcome to ${clubName}!` : 'Offer declined',
        accept ? 'Your club membership is now active.' : undefined,
        accept ? 'success' : 'default',
      )
    },
    [notifySelf, requireAuth, setState, showToast, state.clubApplications, state.clubs, sync],
  )

  return {
    toggleClubMembership,
    toggleEventRsvp,
    isClubAdmin,
    submitClubApplication,
    shortlistClubApplication,
    scheduleClubInterview,
    markClubInterviewCompleted,
    updateClubApplicationDecision,
    publishClubApplicationResult,
    respondToClubOffer,
  }
}
