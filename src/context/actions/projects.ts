import { useCallback } from 'react'
import { newId, type ActionDeps } from '@/context/store'
import type { CreateProjectInput } from '@/context/campus-context'
import type { Project, ProjectJoinRequest, RecruitmentStatus } from '@/types/campus'

/** Projects: create, vote, recruit teammates, change status, delete. */
export function useProjectActions(deps: ActionDeps) {
  const { state, setState, requireAuth, denied, showToast, sync, notifyUser, toggleVote, removePostLocally } =
    deps

  const createProject = useCallback(
    (input: CreateProjectInput): Project | null => {
      const user = requireAuth()
      if (!user) return null
      const now = new Date().toISOString()
      const project: Project = {
        id: newId(),
        ownerId: user.id,
        clubId: input.clubId || undefined,
        title: input.title.trim(),
        description: input.description.trim(),
        domain: input.domain,
        technologies: input.technologies,
        requiredSkills: input.requiredSkills,
        teamSize: input.teamSize,
        availablePositions: Math.max(1, input.teamSize - 1),
        openRoles: input.openRoles.length ? input.openRoles : ['Contributor'],
        recruitmentStatus: 'Recruiting',
        timeline: input.timeline.trim() || 'Flexible semester timeline',
        repoUrl: input.repoUrl?.trim() || undefined,
        members: [{ userId: user.id, roleTitle: 'Project Owner', joinedAt: now }],
        upvoterIds: [user.id],
        createdAt: now,
        updatedAt: now,
      }
      setState((prev) => ({ ...prev, projects: [project, ...prev.projects] }))
      sync(async (r) => {
        await r.createProject(project)
        await r.setVote(user.id, 'project', project.id, true)
      })
      showToast('Project published!', 'Teammates can now apply to join your project.', 'success')
      return project
    },
    [requireAuth, setState, showToast, sync],
  )

  const toggleProjectVote = useCallback((projectId: string) => toggleVote('project', projectId), [toggleVote])

  const updateProjectStatus = useCallback(
    (projectId: string, status: RecruitmentStatus) => {
      const user = requireAuth()
      if (!user) return
      const project = state.projects.find((p) => p.id === projectId)
      if (!project) return
      if (project.ownerId !== user.id) {
        denied('project owner')
        return
      }
      const updated: Project = {
        ...project,
        recruitmentStatus: status,
        availablePositions:
          status === 'Team Full' || status === 'Completed'
            ? 0
            : Math.max(project.availablePositions, project.teamSize - project.members.length),
        updatedAt: new Date().toISOString(),
      }
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === projectId ? updated : p)),
      }))
      sync((r) => r.updateProject(updated))
      showToast(`Project status set to ${status}`, undefined, 'success')
    },
    [denied, requireAuth, setState, showToast, state.projects, sync],
  )

  const requestToJoinProject = useCallback(
    (input: { projectId: string; desiredRole: string; pitch: string; portfolioUrl?: string }) => {
      const user = requireAuth()
      if (!user) return
      const existingReq = state.joinRequests.find(
        (r) => r.projectId === input.projectId && r.applicantId === user.id,
      )
      if (existingReq) {
        showToast('Request already submitted', `Current status: ${existingReq.status}`, 'error')
        return
      }
      const project = state.projects.find((p) => p.id === input.projectId)
      if (!project) return
      if (project.members.some((m) => m.userId === user.id)) {
        showToast('Already a member', 'You are already part of this project team.', 'error')
        return
      }

      const req: ProjectJoinRequest = {
        id: newId(),
        projectId: input.projectId,
        applicantId: user.id,
        desiredRole: input.desiredRole,
        pitch: input.pitch.trim(),
        portfolioUrl: input.portfolioUrl?.trim() || undefined,
        status: 'Pending',
        createdAt: new Date().toISOString(),
      }
      setState((prev) => ({ ...prev, joinRequests: [req, ...prev.joinRequests] }))
      sync((r) => r.createJoinRequest(req))
      notifyUser({
        userId: project.ownerId,
        title: 'New project join request',
        message: `${user.fullName} applied for "${project.title}" (${input.desiredRole}).`,
        link: `/projects/${project.id}`,
        type: 'project_request',
      })
      showToast('Join request sent!', 'The project owner will review your application.', 'success')
    },
    [notifyUser, requireAuth, setState, showToast, state.joinRequests, state.projects, sync],
  )

  const respondToJoinRequest = useCallback(
    (requestId: string, decision: 'Accepted' | 'Rejected') => {
      const user = requireAuth()
      if (!user) return
      const req = state.joinRequests.find((r) => r.id === requestId)
      if (!req) return
      const project = state.projects.find((p) => p.id === req.projectId)
      if (!project) return
      if (project.ownerId !== user.id) {
        denied('project owner')
        return
      }

      let updatedProject: Project | null = null
      if (decision === 'Accepted' && !project.members.some((m) => m.userId === req.applicantId)) {
        const members = [
          ...project.members,
          { userId: req.applicantId, roleTitle: req.desiredRole, joinedAt: new Date().toISOString() },
        ]
        const remaining = Math.max(0, project.teamSize - members.length)
        updatedProject = {
          ...project,
          members,
          availablePositions: remaining,
          openRoles: project.openRoles.filter((role) => role !== req.desiredRole),
          recruitmentStatus: remaining === 0 ? 'Team Full' : project.recruitmentStatus,
          updatedAt: new Date().toISOString(),
        }
      }

      setState((prev) => ({
        ...prev,
        joinRequests: prev.joinRequests.map((r) => (r.id === requestId ? { ...r, status: decision } : r)),
        projects: updatedProject
          ? prev.projects.map((p) => (p.id === project.id ? (updatedProject as Project) : p))
          : prev.projects,
      }))
      sync(async (r) => {
        await r.setJoinRequestStatus(requestId, decision)
        if (updatedProject) {
          await r.addProjectMember(project.id, req.applicantId, req.desiredRole)
          await r.updateProject(updatedProject)
        }
      })
      notifyUser({
        userId: req.applicantId,
        title: `Project request ${decision.toLowerCase()}`,
        message: `Your request to join "${project.title}" as ${req.desiredRole} was ${decision.toLowerCase()}.`,
        link: `/projects/${project.id}`,
        type: 'project_decision',
      })
      showToast(`Applicant ${decision.toLowerCase()}`, undefined, 'success')
    },
    [denied, notifyUser, requireAuth, setState, showToast, state.joinRequests, state.projects, sync],
  )

  const deleteProject = useCallback(
    (projectId: string) => {
      const user = requireAuth()
      if (!user) return
      const project = state.projects.find((p) => p.id === projectId)
      if (!project) return
      if (project.ownerId !== user.id) {
        denied('project owner')
        return
      }
      removePostLocally('project', projectId)
      sync((r) => r.deletePost('project', projectId))
      showToast('Project deleted', undefined, 'success')
    },
    [denied, removePostLocally, requireAuth, showToast, state.projects, sync],
  )

  return {
    createProject,
    toggleProjectVote,
    updateProjectStatus,
    requestToJoinProject,
    respondToJoinRequest,
    deleteProject,
  }
}
