import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  INITIAL_BOOKMARKS,
  INITIAL_CLUBS,
  INITIAL_COMMENTS,
  INITIAL_DISCUSSIONS,
  INITIAL_EVENTS,
  INITIAL_EXPERIENCES,
  INITIAL_IDEAS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_PROJECT_JOIN_REQUESTS,
  INITIAL_USERS,
} from '@/data/mockData'
import { checkDemoPassword, clearDemoPasswords, saveDemoPassword } from '@/lib/demoAuth'
import { createRemote, loadRemoteState, type Remote } from '@/lib/remote'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import {
  CampusContext,
  type AuthResult,
  type CampusContextValue,
  type CreateDiscussionInput,
  type CreateExperienceInput,
  type CreateIdeaInput,
  type CreateProjectInput,
  type SubmitClubApplicationInput,
  type ToastMessage,
} from '@/context/campus-context'
import type {
  Bookmark,
  CampusEvent,
  Club,
  ClubApplication,
  ClubInterviewDetails,
  Comment,
  Discussion,
  EventExperience,
  Idea,
  IdeaStatus,
  NotificationItem,
  PostType,
  Project,
  ProjectJoinRequest,
  RecruitmentStatus,
  UserProfile,
} from '@/types/campus'

const STORAGE_KEY = 'campusconnect_state_v2'

interface StoredState {
  users: UserProfile[]
  currentUserId: string | null
  clubs: Club[]
  ideas: Idea[]
  projects: Project[]
  joinRequests: ProjectJoinRequest[]
  experiences: EventExperience[]
  discussions: Discussion[]
  comments: Comment[]
  bookmarks: Bookmark[]
  events: CampusEvent[]
  clubApplications: ClubApplication[]
  notifications: NotificationItem[]
}

type NotificationInput = Pick<NotificationItem, 'userId' | 'title' | 'message' | 'link' | 'type'>

function getDefaultState(): StoredState {
  return {
    users: INITIAL_USERS,
    currentUserId: null,
    clubs: INITIAL_CLUBS,
    ideas: INITIAL_IDEAS,
    projects: INITIAL_PROJECTS,
    joinRequests: INITIAL_PROJECT_JOIN_REQUESTS,
    experiences: INITIAL_EXPERIENCES,
    discussions: INITIAL_DISCUSSIONS,
    comments: INITIAL_COMMENTS,
    bookmarks: INITIAL_BOOKMARKS,
    events: INITIAL_EVENTS,
    clubApplications: [],
    notifications: INITIAL_NOTIFICATIONS,
  }
}

function getEmptyState(): StoredState {
  return {
    users: [],
    currentUserId: null,
    clubs: [],
    ideas: [],
    projects: [],
    joinRequests: [],
    experiences: [],
    discussions: [],
    comments: [],
    bookmarks: [],
    events: [],
    clubApplications: [],
    notifications: [],
  }
}

function loadDemoState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return getDefaultState()
    const parsed = JSON.parse(raw) as Partial<StoredState>
    const def = getDefaultState()
    return {
      users: parsed.users?.length ? parsed.users : def.users,
      currentUserId: parsed.currentUserId !== undefined ? parsed.currentUserId : def.currentUserId,
      clubs: parsed.clubs?.length ? parsed.clubs : def.clubs,
      ideas: parsed.ideas ?? def.ideas,
      projects: parsed.projects ?? def.projects,
      joinRequests: parsed.joinRequests ?? def.joinRequests,
      experiences: parsed.experiences ?? def.experiences,
      discussions: parsed.discussions ?? def.discussions,
      comments: parsed.comments ?? def.comments,
      bookmarks: parsed.bookmarks ?? def.bookmarks,
      events: parsed.events ?? def.events,
      clubApplications: parsed.clubApplications ?? def.clubApplications,
      notifications: parsed.notifications ?? def.notifications,
    }
  } catch {
    return getDefaultState()
  }
}

/** UUIDs so the same id works in localStorage and in Supabase. */
function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err))

function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
}

const isLive = isSupabaseConfigured && supabase !== null

const resultMessage = (outcome: string, clubName: string) =>
  outcome === 'Selected'
    ? `Congratulations! You have been selected for ${clubName}. Confirm your membership in My Applications.`
    : `Your application result for ${clubName} is now available: ${outcome}.`

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredState>(() => (isLive ? getEmptyState() : loadDemoState()))
  const [isLoading, setIsLoading] = useState(isLive)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [globalSearch, setGlobalSearch] = useState('')
  const storageWarned = useRef(false)
  const remote = useMemo<Remote | null>(() => (supabase ? createRemote(supabase) : null), [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'default') => {
      const id = newId()
      setToasts((prev) => [...prev, { id, title, description, variant }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3800)
    },
    [],
  )

  // Demo mode: keep everything in this browser. Warn once if storage is full.
  useEffect(() => {
    if (isLive) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      storageWarned.current = false
    } catch {
      if (!storageWarned.current) {
        storageWarned.current = true
        showToast(
          'Browser storage is full',
          'Your latest changes may be lost after a reload. Remove some image attachments or reset demo data.',
          'error',
        )
      }
    }
  }, [state, showToast])

  // Live mode: load everything from Supabase.
  const refresh = useCallback(async () => {
    if (!supabase) return
    try {
      const data = await loadRemoteState(supabase)
      setState((prev) => ({ ...prev, ...data }))
    } catch (err) {
      showToast('Could not load data', errorMessage(err), 'error')
    } finally {
      setIsLoading(false)
    }
  }, [showToast])

  // Live mode: follow the Supabase session, including sign-in from another tab and token refresh.
  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let active = true
    void client.auth.getSession().then(({ data }) => {
      if (!active) return
      setState((prev) => ({ ...prev, currentUserId: data.session?.user.id ?? null }))
      void refresh()
    })
    const { data: listener } = client.auth.onAuthStateChange((event, session) => {
      setState((prev) => ({ ...prev, currentUserId: session?.user.id ?? null }))
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        // Supabase recommends not awaiting other calls inside this callback.
        window.setTimeout(() => void refresh(), 0)
      }
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [refresh])

  /** Runs a database write in live mode. On failure: toast + reload so the screen matches the database. */
  const sync = useCallback(
    (task: (r: Remote) => Promise<void>) => {
      if (!remote) return
      task(remote).catch((err: unknown) => {
        showToast("Couldn't save your change", errorMessage(err), 'error')
        void refresh()
      })
    },
    [remote, refresh, showToast],
  )

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  )

  const getUserById = useCallback((id: string) => state.users.find((u) => u.id === id), [state.users])

  const getClubById = useCallback(
    (id?: string) => (id ? state.clubs.find((c) => c.id === id) : undefined),
    [state.clubs],
  )

  const getCommentsFor = useCallback(
    (targetType: PostType, targetId: string) =>
      state.comments
        .filter((c) => c.targetType === targetType && c.targetId === targetId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [state.comments],
  )

  const isBookmarked = useCallback(
    (targetType: PostType, targetId: string) => {
      if (!currentUser) return false
      return state.bookmarks.some(
        (b) => b.userId === currentUser.id && b.targetType === targetType && b.targetId === targetId,
      )
    },
    [state.bookmarks, currentUser],
  )

  const requireAuth = useCallback((): UserProfile | null => {
    if (!currentUser) {
      showToast('Sign in required', 'Please sign in or select a student profile to interact.', 'error')
      return null
    }
    return currentUser
  }, [currentUser, showToast])

  const denied = useCallback(
    (what: string) => showToast('Not allowed', `Only the ${what} can do that.`, 'error'),
    [showToast],
  )

  /** Notifies another user. Your own actions never notify yourself. */
  const notifyUser = useCallback(
    (n: NotificationInput) => {
      if (!currentUser || n.userId === currentUser.id) return
      if (remote) {
        sync((r) => r.notify(n))
        return
      }
      const item: NotificationItem = { ...n, id: newId(), isRead: false, createdAt: new Date().toISOString() }
      setState((prev) => ({ ...prev, notifications: [item, ...prev.notifications] }))
    },
    [currentUser, remote, sync],
  )

  /** Adds a notification to the signed-in user's own list. */
  const notifySelf = useCallback(
    (n: Omit<NotificationInput, 'userId'>) => {
      if (!currentUser) return
      const item: NotificationItem = {
        ...n,
        userId: currentUser.id,
        id: newId(),
        isRead: false,
        createdAt: new Date().toISOString(),
      }
      setState((prev) => ({ ...prev, notifications: [item, ...prev.notifications] }))
      sync((r) => r.createOwnNotification(item))
    },
    [currentUser, sync],
  )

  // ───────────────────────── Bookmarks ─────────────────────────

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
    [requireAuth, showToast, state.bookmarks, sync],
  )

  // ───────────────────────── Auth & profile ─────────────────────────

  const loginDemoUser = useCallback(
    (userId: string) => {
      if (isLive) {
        showToast('Demo profiles are off', 'Sign in with your college email instead.', 'error')
        return
      }
      const user = state.users.find((u) => u.id === userId)
      if (!user) return
      setState((prev) => ({ ...prev, currentUserId: userId }))
      showToast(`Signed in as ${user.fullName}`, `${user.department} · ${user.academicYear}`, 'success')
    },
    [state.users, showToast],
  )

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase()
      if (!normalized || !password) {
        return { ok: false, error: 'Please enter both college email and password.' }
      }
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email: normalized, password })
        if (error) return { ok: false, error: error.message }
        setState((prev) => ({ ...prev, currentUserId: data.user?.id ?? null }))
        await refresh()
        showToast('Signed in successfully', undefined, 'success')
        return { ok: true }
      }

      const existing = state.users.find((u) => u.email.toLowerCase() === normalized)
      if (!existing) {
        return {
          ok: false,
          error: 'No student account found for that email. Register a new account or pick a demo student.',
        }
      }
      const check = await checkDemoPassword(normalized, password)
      if (check === 'no-password') {
        return {
          ok: false,
          error: 'This is a sample profile. Use the "Instant Demo Student Login" buttons to open it.',
        }
      }
      if (check === 'wrong') {
        return { ok: false, error: 'Incorrect password.' }
      }
      setState((prev) => ({ ...prev, currentUserId: existing.id }))
      showToast(`Welcome back, ${existing.fullName}`, undefined, 'success')
      return { ok: true }
    },
    [refresh, state.users, showToast],
  )

  const registerAccount = useCallback(
    async (input: {
      fullName: string
      email: string
      password: string
      department: string
      academicYear: string
    }): Promise<AuthResult> => {
      const email = input.email.trim().toLowerCase()
      if (!input.fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || input.password.length < 8) {
        return {
          ok: false,
          error: 'Enter your full name, a valid college email, and a password of at least 8 characters.',
        }
      }

      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: input.password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: input.fullName.trim(),
              department: input.department,
              academic_year: input.academicYear,
            },
          },
        })
        if (error) return { ok: false, error: error.message }
        if (!data.session) {
          return {
            ok: true,
            notice: `We sent a confirmation link to ${email}. Open it, then sign in here.`,
          }
        }
        setState((prev) => ({ ...prev, currentUserId: data.user?.id ?? null }))
        await refresh()
        showToast('Account created!', 'Welcome to REBUILT.', 'success')
        return { ok: true }
      }

      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this college email already exists.' }
      }

      const newUser: UserProfile = {
        id: newId(),
        email,
        fullName: input.fullName.trim(),
        department: input.department,
        academicYear: input.academicYear,
        bio: 'Excited to collaborate on campus projects and share ideas.',
        skills: [],
        interests: [],
        clubIds: [],
        role: 'student',
        joinedAt: new Date().toISOString(),
      }
      await saveDemoPassword(email, input.password)
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUserId: newUser.id,
      }))
      showToast('Student account created!', `Signed in as ${newUser.fullName}`, 'success')
      return { ok: true }
    },
    [refresh, state.users, showToast],
  )

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setState((prev) => ({ ...prev, currentUserId: null }))
    showToast('Signed out', 'You can sign back in anytime.')
  }, [showToast])

  const updateProfile = useCallback(
    (updates: Partial<Omit<UserProfile, 'id' | 'email' | 'joinedAt' | 'role'>>) => {
      const user = requireAuth()
      if (!user) return
      // Never let the client change identity or role fields.
      const safe = { ...updates } as Partial<UserProfile>
      delete safe.id
      delete safe.email
      delete safe.role
      delete safe.joinedAt
      delete safe.clubIds
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === user.id ? { ...u, ...safe } : u)),
      }))
      sync((r) => r.updateProfile(user.id, safe))
      showToast('Profile updated', 'Your changes have been saved.', 'success')
    },
    [requireAuth, showToast, sync],
  )

  // ───────────────────────── Votes (shared) ─────────────────────────

  const toggleVote = useCallback(
    (type: PostType | 'comment', id: string) => {
      const user = requireAuth()
      if (!user) return
      const listKey = {
        idea: 'ideas',
        project: 'projects',
        experience: 'experiences',
        discussion: 'discussions',
        comment: 'comments',
      } as const
      const key = listKey[type]
      const list = state[key] as Array<{ id: string; upvoterIds: string[] }>
      const target = list.find((item) => item.id === id)
      if (!target) return
      const on = !target.upvoterIds.includes(user.id)
      setState((prev) => ({
        ...prev,
        [key]: (prev[key] as Array<{ id: string; upvoterIds: string[] }>).map((item) =>
          item.id === id ? { ...item, upvoterIds: toggleId(item.upvoterIds, user.id) } : item,
        ),
      }))
      sync((r) => r.setVote(user.id, type, id, on))
    },
    [requireAuth, state, sync],
  )

  /** Removes a post plus its comments and bookmarks from local state. */
  const removePostLocally = useCallback((type: PostType, id: string) => {
    setState((prev) => {
      const next = { ...prev }
      if (type === 'idea') next.ideas = prev.ideas.filter((i) => i.id !== id)
      if (type === 'project') {
        next.projects = prev.projects.filter((p) => p.id !== id)
        next.joinRequests = prev.joinRequests.filter((r) => r.projectId !== id)
      }
      if (type === 'experience') next.experiences = prev.experiences.filter((e) => e.id !== id)
      if (type === 'discussion') next.discussions = prev.discussions.filter((d) => d.id !== id)
      next.comments = prev.comments.filter((c) => !(c.targetType === type && c.targetId === id))
      next.bookmarks = prev.bookmarks.filter((b) => !(b.targetType === type && b.targetId === id))
      return next
    })
  }, [])

  // ───────────────────────── Ideas ─────────────────────────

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
    [requireAuth, showToast, sync],
  )

  const canManageIdeaStatus = useCallback(
    (idea: Idea) => {
      if (!currentUser) return false
      if (currentUser.id === idea.authorId) return true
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
        denied('author or a club lead')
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
    [canManageIdeaStatus, denied, notifyUser, requireAuth, showToast, state.ideas, sync],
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

  // ───────────────────────── Projects ─────────────────────────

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
    [requireAuth, showToast, sync],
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
    [denied, requireAuth, showToast, state.projects, sync],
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
    [notifyUser, requireAuth, showToast, state.joinRequests, state.projects, sync],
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
    [denied, notifyUser, requireAuth, showToast, state.joinRequests, state.projects, sync],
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

  // ───────────────────────── Experiences ─────────────────────────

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
      showToast('Experience shared!', 'Your insights are now part of the campus knowledge repository.', 'success')
      return exp
    },
    [requireAuth, showToast, sync],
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

  // ───────────────────────── Discussions ─────────────────────────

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
    [requireAuth, showToast, sync],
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
    [denied, requireAuth, state.discussions, sync],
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

  // ───────────────────────── Comments ─────────────────────────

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
    [denied, requireAuth, showToast, state.comments, sync],
  )

  // ───────────────────────── Clubs & events ─────────────────────────

  const toggleClubMembership = useCallback(
    (clubId: string) => {
      const user = requireAuth()
      if (!user) return
      const club = state.clubs.find((c) => c.id === clubId)
      if (!club) return
      const isMember = club.memberIds.includes(user.id)
      if (isMember && club.coreTeam.some((m) => m.userId === user.id)) {
        showToast('You are on the core team', 'Ask another core-team member or an admin to remove you.', 'error')
        return
      }
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) => (c.id === clubId ? { ...c, memberIds: toggleId(c.memberIds, user.id) } : c)),
        users: prev.users.map((u) => (u.id === user.id ? { ...u, clubIds: toggleId(u.clubIds, clubId) } : u)),
      }))
      sync((r) => r.setClubMembership(clubId, user.id, !isMember))
      showToast(isMember ? 'Left club' : 'Joined club!', undefined, 'success')
    },
    [requireAuth, showToast, state.clubs, sync],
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
    [requireAuth, showToast, state.events, sync],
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
        message: 'Your application has been submitted successfully. You can track its progress in My Club Applications.',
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
    [notifySelf, notifyUser, requireAuth, showToast, state.clubApplications, state.clubs, sync],
  )

  /** Shared helper for the core-team actions on an application. */
  const updateApplicationAsAdmin = useCallback(
    (
      applicationId: string,
      change: (app: ClubApplication, now: string) => ClubApplication,
      notification: ((app: ClubApplication, clubName: string) => Omit<NotificationInput, 'userId' | 'type'>) | null,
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
    [denied, isClubAdmin, notifyUser, requireAuth, state.clubApplications, state.clubs, sync],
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
      if (updated) showToast('Applicant shortlisted', `${updated.studentName} has been shortlisted.`, 'success')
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
      if (updated) showToast('Final result published', `${updated.studentName} can now view the outcome.`, 'success')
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
            ? prev.clubs.map((c) => (c.id === target.clubId ? { ...c, memberIds: [...c.memberIds, user.id] } : c))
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
    [notifySelf, requireAuth, showToast, state.clubApplications, state.clubs, sync],
  )

  // ───────────────────────── Notifications & reset ─────────────────────────

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      if (!currentUser) return
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId && n.userId === currentUser.id ? { ...n, isRead: true } : n,
        ),
      }))
      sync((r) => r.markNotificationsRead(currentUser.id, [notificationId]))
    },
    [currentUser, sync],
  )

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === currentUser.id ? { ...n, isRead: true } : n)),
    }))
    sync((r) => r.markNotificationsRead(currentUser.id))
  }, [currentUser, sync])

  const resetDemoData = useCallback(() => {
    if (isLive) {
      showToast('Not available', 'Demo reset only works when Supabase is not connected.', 'error')
      return
    }
    const fresh = getDefaultState()
    clearDemoPasswords()
    setState(fresh)
    showToast('Demo data restored', 'All sample posts and profiles are reset.', 'success')
  }, [showToast])

  const value: CampusContextValue = {
    users: state.users,
    currentUser,
    clubs: state.clubs,
    ideas: state.ideas,
    projects: state.projects,
    joinRequests: state.joinRequests,
    experiences: state.experiences,
    discussions: state.discussions,
    comments: state.comments,
    bookmarks: state.bookmarks,
    events: state.events,
    clubApplications: state.clubApplications,
    notifications: state.notifications,
    toasts,
    isSupabaseReady: isLive,
    isLoading,
    globalSearch,
    setGlobalSearch,
    dismissToast,
    showToast,
    getUserById,
    getClubById,
    getCommentsFor,
    isBookmarked,
    toggleBookmark,
    refresh,
    loginDemoUser,
    loginWithEmail,
    registerAccount,
    logout,
    updateProfile,
    createIdea,
    canManageIdeaStatus,
    updateIdeaStatus,
    toggleIdeaVote,
    deleteIdea,
    createProject,
    toggleProjectVote,
    updateProjectStatus,
    requestToJoinProject,
    respondToJoinRequest,
    deleteProject,
    createExperience,
    toggleExperienceVote,
    deleteExperience,
    createDiscussion,
    toggleDiscussionVote,
    toggleDiscussionResolved,
    deleteDiscussion,
    addComment,
    toggleCommentVote,
    deleteComment,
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
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  }

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>
}
