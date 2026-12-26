import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  DEMO_ADMIN_CREDENTIALS,
  INITIAL_ANNOUNCEMENTS,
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
  INITIAL_REPORTS,
  INITIAL_USERS,
} from '@/data/mockData'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { loadRemoteData, pushChanges } from '@/lib/api/remote'
import { notificationFromRow, type NotificationRow } from '@/lib/api/mappers'
import { emptyCampusData, type CampusData } from '@/lib/api/types'
import type {
  AnnouncementItem,
  Bookmark,
  CampusEvent,
  Club,
  ClubApplication,
  ClubInterviewDetails,
  Comment,
  Discussion,
  DiscussionCategory,
  EventExperience,
  EventExperienceCategory,
  ExperienceAttachment,
  Idea,
  IdeaCategory,
  IdeaStatus,
  NotificationItem,
  PostType,
  Project,
  ProjectDomain,
  ProjectJoinRequest,
  RecruitmentStatus,
  ReportItem,
  UserProfile,
} from '@/types/campus'

const STORAGE_KEY = 'campusconnect_state_v2'

interface StoredState extends CampusData {
  currentUserId: string | null
  reports: ReportItem[]
  announcements: AnnouncementItem[]
}

export interface ToastMessage {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'success' | 'error'
}

function getDefaultState(): StoredState {
  // Connected mode: data comes from Supabase, never from the bundled demo set.
  if (isSupabaseConfigured) {
    return { ...emptyCampusData(), currentUserId: null, reports: [], announcements: [] }
  }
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
    reports: INITIAL_REPORTS,
    announcements: INITIAL_ANNOUNCEMENTS,
  }
}

function loadInitialState(): StoredState {
  if (isSupabaseConfigured) return getDefaultState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return getDefaultState()
    const parsed = JSON.parse(raw) as Partial<StoredState>
    const def = getDefaultState()
    const parsedUsers = parsed.users?.length ? parsed.users : def.users
    const hasAdmin = parsedUsers.some((u) => u.role === 'admin')
    const mergedUsers = hasAdmin
      ? parsedUsers
      : [...parsedUsers, ...def.users.filter((u) => u.role === 'admin')]
    return {
      users: mergedUsers,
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
      reports: parsed.reports?.length ? parsed.reports : hasAdmin ? [] : def.reports,
      announcements: parsed.announcements?.length ? parsed.announcements : def.announcements,
    }
  } catch {
    return getDefaultState()
  }
}

// Database primary keys are UUIDs, so ids are generated as UUIDs in both demo and connected mode.
function generateId(_prefix: string): string {
  return crypto.randomUUID()
}

export interface CreateIdeaInput {
  title: string
  description: string
  category: IdeaCategory
  tags: string[]
  clubId?: string
  expectedImpact?: string
}

export interface CreateProjectInput {
  title: string
  description: string
  domain: ProjectDomain
  technologies: string[]
  requiredSkills: string[]
  teamSize: number
  openRoles: string[]
  timeline: string
  clubId?: string
  repoUrl?: string
}

export interface CreateExperienceInput {
  eventName: string
  organizer: string
  eventCategory: EventExperienceCategory
  eventDate: string
  title: string
  detailedExperience: string
  whatLearned: string
  preparationTips: string
  whatWentWell: string
  whatCouldImprove: string
  adviceForFuture: string
  attachments: ExperienceAttachment[]
  tags: string[]
  clubId?: string
}

export interface CreateDiscussionInput {
  title: string
  body: string
  category: DiscussionCategory
  tags: string[]
  clubId?: string
}

export interface SubmitClubApplicationInput {
  clubId: string
  studentName: string
  studentRollId: string
  email: string
  department: string
  academicYear: string
  motivation: string
  skillsToContribute: string
  interests: string
  previousExperience?: string
  additionalInfo?: string
}

interface CampusContextValue {
  users: UserProfile[]
  currentUser: UserProfile | null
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
  reports: ReportItem[]
  announcements: AnnouncementItem[]
  isAdmin: boolean
  toasts: ToastMessage[]
  isSupabaseReady: boolean
  globalSearch: string
  setGlobalSearch: (q: string) => void
  dismissToast: (id: string) => void
  showToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void
  getUserById: (id: string) => UserProfile | undefined
  getClubById: (id?: string) => Club | undefined
  getCommentsFor: (targetType: PostType, targetId: string) => Comment[]
  isBookmarked: (targetType: PostType, targetId: string) => boolean
  toggleBookmark: (targetType: PostType, targetId: string) => void

  // Auth & Profile
  loginDemoUser: (userId: string) => void
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  loginAsAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  registerAccount: (input: {
    fullName: string
    email: string
    password: string
    department: string
    academicYear: string
  }) => Promise<{ ok: boolean; error?: string }>
  logout: () => Promise<void>
  updateProfile: (updates: Partial<Omit<UserProfile, 'id' | 'email' | 'joinedAt'>>) => void

  // Ideas
  createIdea: (input: CreateIdeaInput) => Idea | null
  updateIdeaStatus: (ideaId: string, status: IdeaStatus) => void
  toggleIdeaVote: (ideaId: string) => void
  deleteIdea: (ideaId: string) => void

  // Projects
  createProject: (input: CreateProjectInput) => Project | null
  toggleProjectVote: (projectId: string) => void
  updateProjectStatus: (projectId: string, status: RecruitmentStatus) => void
  requestToJoinProject: (input: {
    projectId: string
    desiredRole: string
    pitch: string
    portfolioUrl?: string
  }) => void
  respondToJoinRequest: (requestId: string, decision: 'Accepted' | 'Rejected') => void
  deleteProject: (projectId: string) => void

  // Event Experiences
  createExperience: (input: CreateExperienceInput) => EventExperience | null
  toggleExperienceVote: (experienceId: string) => void
  deleteExperience: (experienceId: string) => void

  // Discussions
  createDiscussion: (input: CreateDiscussionInput) => Discussion | null
  toggleDiscussionVote: (discussionId: string) => void
  toggleDiscussionResolved: (discussionId: string) => void
  deleteDiscussion: (discussionId: string) => void

  // Comments
  addComment: (targetType: PostType, targetId: string, body: string, parentId?: string) => void
  toggleCommentVote: (commentId: string) => void
  deleteComment: (commentId: string) => void

  // Clubs & Events
  toggleClubMembership: (clubId: string) => void
  toggleEventRsvp: (eventId: string) => void
  isClubAdmin: (clubId: string) => boolean
  submitClubApplication: (input: SubmitClubApplicationInput) => { ok: boolean; error?: string }
  shortlistClubApplication: (applicationId: string, adminRemarks?: string) => void
  scheduleClubInterview: (
    applicationId: string,
    interview: Omit<ClubInterviewDetails, 'scheduledAt' | 'updatedAt'>,
  ) => void
  markClubInterviewCompleted: (applicationId: string, adminRemarks?: string) => void
  updateClubApplicationDecision: (
    applicationId: string,
    outcome: 'Selected' | 'Rejected' | 'Waitlisted',
    publishNow: boolean,
    adminRemarks?: string,
  ) => void
  publishClubApplicationResult: (applicationId: string) => void
  respondToClubOffer: (applicationId: string, accept: boolean) => void

  // Notifications & Reset
  markNotificationRead: (notificationId: string) => void
  markAllNotificationsRead: () => void
  resetDemoData: () => void

  // Admin & Moderation
  toggleUserBlocked: (userId: string) => Promise<void>
  toggleContentHidden: (targetType: PostType | 'comment', targetId: string) => Promise<void>
  createClub: (input: {
    name: string
    tagline: string
    category: Club['category']
    domain: string
    description: string
    logoCode: string
    accentColor: string
    meetingSchedule: string
    contactEmail: string
  }) => Promise<void>
  updateClub: (
    clubId: string,
    updates: Partial<Pick<Club, 'name' | 'tagline' | 'category' | 'domain' | 'description' | 'meetingSchedule' | 'contactEmail'>>,
  ) => Promise<void>
  deleteClub: (clubId: string) => Promise<void>
  reportContent: (targetType: PostType | 'comment', targetId: string, reason: string) => Promise<void>
  resolveReport: (reportId: string, decision: 'Dismissed' | 'Removed') => Promise<void>
  createAnnouncement: (title: string, body: string) => Promise<void>
  toggleAnnouncementActive: (id: string) => Promise<void>
  deleteAnnouncement: (id: string) => Promise<void>
}

const CampusContext = createContext<CampusContextValue | null>(null)

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredState>(() => loadInitialState())
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [globalSearch, setGlobalSearch] = useState('')

  // Demo mode persists to localStorage. Connected mode never does: Supabase is the source of truth.
  useEffect(() => {
    if (isSupabaseConfigured) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota issues in private browsing
    }
  }, [state])

  // ---- Supabase sync -------------------------------------------------------
  const baselineRef = useRef<StoredState>(state)
  const queueRef = useRef<Promise<void>>(Promise.resolve())

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'default') => {
      const id = generateId('toast')
      setToasts((prev) => [...prev, { id, title, description, variant }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3800)
    },
    [],
  )

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  )

  /** Replace local state with what the database says (waits for pending writes first). */
  const hydrate = useCallback(
    async (waitForWrites = true) => {
      if (!supabase) return
      if (waitForWrites) await queueRef.current
      try {
        const { data } = await supabase.auth.getSession()
        const authUser = data.session?.user ?? null
        const remote = await loadRemoteData(
          supabase,
          authUser ? { id: authUser.id, email: authUser.email ?? '' } : null,
        )
        const [{ data: repRows }, { data: annRows }] = await Promise.all([
          supabase.from('reports').select('*').order('created_at', { ascending: false }),
          supabase.from('announcements').select('*').order('created_at', { ascending: false }),
        ])
        const reports: ReportItem[] = (repRows ?? []).map((r: Record<string, unknown>) => ({
          id: String(r.id),
          reporterId: String(r.reporter_id),
          targetType: r.target_type as ReportItem['targetType'],
          targetId: String(r.target_id),
          reason: String(r.reason),
          status: r.status as ReportItem['status'],
          reviewedBy: r.reviewed_by ? String(r.reviewed_by) : undefined,
          createdAt: String(r.created_at),
          updatedAt: String(r.updated_at),
        }))
        const announcements: AnnouncementItem[] = (annRows ?? []).map((a: Record<string, unknown>) => ({
          id: String(a.id),
          authorId: a.author_id ? String(a.author_id) : '',
          title: String(a.title),
          body: String(a.body),
          isActive: Boolean(a.is_active),
          createdAt: String(a.created_at),
          updatedAt: String(a.updated_at),
        }))
        const next: StoredState = {
          ...remote,
          reports,
          announcements,
          currentUserId: authUser && remote.users.some((u) => u.id === authUser.id) ? authUser.id : null,
        }
        baselineRef.current = next
        setState(next)
      } catch (err) {
        showToast('Could not load campus data', err instanceof Error ? err.message : undefined, 'error')
      }
    },
    [showToast],
  )

  // Load on start and whenever the signed-in user changes.
  useEffect(() => {
    if (!supabase) return
    void hydrate()
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user.id === baselineRef.current.currentUserId) return
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') void hydrate()
    })
    return () => sub.subscription.unsubscribe()
  }, [hydrate])

  // Write-through: every state change is diffed against the last synced state and saved.
  useEffect(() => {
    const client = supabase
    if (!client) return
    const previous = baselineRef.current
    if (previous === state) return
    baselineRef.current = state
    const userId = state.currentUserId
    if (!userId) return
    queueRef.current = queueRef.current.then(async () => {
      try {
        await pushChanges(client, previous, state, userId)
      } catch (err) {
        showToast('Could not save your changes', err instanceof Error ? err.message : undefined, 'error')
        await hydrate(false) // roll back to what the server actually has
      }
    })
  }, [state, hydrate, showToast])

  // Live notifications created by database triggers.
  useEffect(() => {
    if (!supabase || !state.currentUserId) return
    const client = supabase
    const uid = state.currentUserId
    const channel = client
      .channel(`notifications:${uid}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${uid}` },
        (payload) => {
          const item = notificationFromRow(payload.new as NotificationRow)
          setState((prev) =>
            prev.notifications.some((n) => n.id === item.id)
              ? prev
              : { ...prev, notifications: [item, ...prev.notifications] },
          )
        },
      )
      .subscribe()
    return () => {
      void client.removeChannel(channel)
    }
  }, [state.currentUserId])

  const getUserById = useCallback(
    (id: string) => state.users.find((u) => u.id === id),
    [state.users],
  )

  const getClubById = useCallback(
    (id?: string) => (id ? state.clubs.find((c) => c.id === id) : undefined),
    [state.clubs],
  )

  const getCommentsFor = useCallback(
    (targetType: PostType, targetId: string) =>
      state.comments
        .filter((c) => !c.isHidden && c.targetType === targetType && c.targetId === targetId)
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

  const requireAuth = useCallback(() => {
    if (!currentUser) {
      showToast('Sign in required', 'Please sign in or select a student profile to interact.', 'error')
      return false
    }
    return true
  }, [currentUser, showToast])

  const requireNotBlocked = useCallback(() => {
    if (!requireAuth() || !currentUser) return false
    if (currentUser.isBlocked) {
      showToast('Account blocked', 'Your account is currently blocked from posting or commenting.', 'error')
      return false
    }
    return true
  }, [currentUser, requireAuth, showToast])

  const pushNotification = useCallback(
    (
      prev: StoredState,
      targetUserId: string,
      title: string,
      message: string,
      link: string,
      type: NotificationItem['type'],
    ): NotificationItem[] => {
      // Connected mode: database triggers create notifications for other people.
      if (isSupabaseConfigured || targetUserId === prev.currentUserId) return prev.notifications
      const item: NotificationItem = {
        id: generateId('notif'),
        userId: targetUserId,
        title,
        message,
        link,
        type,
        isRead: false,
        createdAt: new Date().toISOString(),
      }
      return [item, ...prev.notifications]
    },
    [],
  )

  const toggleBookmark = useCallback(
    (targetType: PostType, targetId: string) => {
      if (!requireAuth() || !currentUser) return
      let added = false
      setState((prev) => {
        const existing = prev.bookmarks.find(
          (b) => b.userId === currentUser.id && b.targetType === targetType && b.targetId === targetId,
        )
        if (existing) {
          added = false
          return {
            ...prev,
            bookmarks: prev.bookmarks.filter((b) => b.id !== existing.id),
          }
        }
        added = true
        const next: Bookmark = {
          id: generateId('bm'),
          userId: currentUser.id,
          targetType,
          targetId,
          createdAt: new Date().toISOString(),
        }
        return {
          ...prev,
          bookmarks: [next, ...prev.bookmarks],
        }
      })
      showToast(added ? 'Saved to bookmarks' : 'Removed from bookmarks', undefined, 'success')
    },
    [currentUser, requireAuth, showToast],
  )

  const loginDemoUser = useCallback(
    (userId: string) => {
      if (isSupabaseConfigured) {
        showToast('Demo profiles are disabled', 'Sign in with your college email.', 'error')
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
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase()
      if (!normalized || !password.trim()) {
        return { ok: false, error: 'Please enter both college email and password.' }
      }
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({ email: normalized, password })
        if (error) return { ok: false, error: error.message }
        // onAuthStateChange loads the profile and data.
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
      setState((prev) => ({ ...prev, currentUserId: existing.id }))
      showToast(`Welcome back, ${existing.fullName}`, undefined, 'success')
      return { ok: true }
    },
    [state.users, showToast],
  )

  const loginAsAdmin = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase()
      if (!normalized || !password.trim()) {
        return { ok: false, error: 'Please enter both admin email and password.' }
      }
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email: normalized, password })
        if (error) return { ok: false, error: error.message }
        const uid = data.user?.id
        if (!uid) {
          await supabase.auth.signOut()
          return { ok: false, error: "You don't have admin access" }
        }
        const { data: profile, error: profError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', uid)
          .single()
        if (profError || profile?.role !== 'admin') {
          await supabase.auth.signOut()
          return { ok: false, error: "You don't have admin access" }
        }
        showToast('Signed in as Admin', undefined, 'success')
        return { ok: true }
      }

      const existing = state.users.find((u) => u.email.toLowerCase() === normalized)
      if (!existing || existing.role !== 'admin') {
        setState((prev) => ({ ...prev, currentUserId: null }))
        return { ok: false, error: "You don't have admin access" }
      }
      if (password.trim() !== DEMO_ADMIN_CREDENTIALS.password) {
        return {
          ok: false,
          error: 'Invalid demo admin password. Click "Use demo admin" to fill the demo credentials.',
        }
      }
      setState((prev) => ({ ...prev, currentUserId: existing.id }))
      showToast('Signed in as Admin', existing.fullName, 'success')
      return { ok: true }
    },
    [state.users, showToast],
  )

  const registerAccount = useCallback(
    async (input: {
      fullName: string
      email: string
      password: string
      department: string
      academicYear: string
    }) => {
      const email = input.email.trim().toLowerCase()
      if (!input.fullName.trim() || !email.includes('@') || input.password.length < 6) {
        return {
          ok: false,
          error: 'Enter your full name, a valid college email, and a password of at least 6 characters.',
        }
      }

      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: input.password,
          options: {
            data: {
              full_name: input.fullName.trim(),
              department: input.department,
              academic_year: input.academicYear,
            },
          },
        })
        if (error) return { ok: false, error: error.message }
        // The database trigger creates the profile; onAuthStateChange loads it once there is a session.
        if (!data.session) {
          showToast('Check your inbox', 'Confirm your e-mail address, then sign in.', 'success')
          return { ok: true }
        }
        showToast('Account created!', 'Welcome to REBUILT.', 'success')
        return { ok: true }
      }

      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this college email already exists.' }
      }

      const newUser: UserProfile = {
        id: generateId('user'),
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
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUserId: newUser.id,
      }))
      showToast('Student account created!', `Signed in as ${newUser.fullName}`, 'success')
      return { ok: true }
    },
    [state.users, showToast],
  )

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setState((prev) => ({ ...prev, currentUserId: null }))
    showToast('Signed out', 'You can sign back in anytime.')
  }, [showToast])

  const updateProfile = useCallback(
    (updates: Partial<Omit<UserProfile, 'id' | 'email' | 'joinedAt'>>) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)),
      }))
      showToast('Profile updated', 'Your changes have been saved.', 'success')
    },
    [currentUser, requireAuth, showToast],
  )

  const createIdea = useCallback(
    (input: CreateIdeaInput): Idea | null => {
      if (!requireNotBlocked() || !currentUser) return null
      const now = new Date().toISOString()
      const idea: Idea = {
        id: generateId('idea'),
        authorId: currentUser.id,
        clubId: input.clubId || undefined,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        tags: input.tags,
        status: 'Proposed',
        expectedImpact: input.expectedImpact?.trim() || undefined,
        upvoterIds: [currentUser.id],
        createdAt: now,
        updatedAt: now,
      }
      setState((prev) => ({ ...prev, ideas: [idea, ...prev.ideas] }))
      showToast('Idea published!', 'Students can now upvote and discuss your suggestion.', 'success')
      return idea
    },
    [currentUser, requireAuth, showToast],
  )

  const updateIdeaStatus = useCallback(
    (ideaId: string, status: IdeaStatus) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => {
        const target = prev.ideas.find((i) => i.id === ideaId)
        if (!target) return prev
        const nextNotifications = pushNotification(
          prev,
          target.authorId,
          'Idea status updated',
          `Your idea "${target.title}" moved to ${status}.`,
          `/ideas/${target.id}`,
          'status_update',
        )
        return {
          ...prev,
          ideas: prev.ideas.map((i) =>
            i.id === ideaId ? { ...i, status, updatedAt: new Date().toISOString() } : i,
          ),
          notifications: nextNotifications,
        }
      })
      showToast(`Status updated to ${status}`, undefined, 'success')
    },
    [currentUser, pushNotification, requireAuth, showToast],
  )

  const toggleIdeaVote = useCallback(
    (ideaId: string) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        ideas: prev.ideas.map((idea) => {
          if (idea.id !== ideaId) return idea
          const hasVoted = idea.upvoterIds.includes(currentUser.id)
          return {
            ...idea,
            upvoterIds: hasVoted
              ? idea.upvoterIds.filter((id) => id !== currentUser.id)
              : [...idea.upvoterIds, currentUser.id],
          }
        }),
      }))
    },
    [currentUser, requireAuth],
  )

  const deleteIdea = useCallback(
    (ideaId: string) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        ideas: prev.ideas.filter((i) => i.id !== ideaId),
        comments: prev.comments.filter((c) => !(c.targetType === 'idea' && c.targetId === ideaId)),
        bookmarks: prev.bookmarks.filter((b) => !(b.targetType === 'idea' && b.targetId === ideaId)),
      }))
      showToast('Idea deleted', undefined, 'success')
    },
    [currentUser, requireAuth, showToast],
  )

  const createProject = useCallback(
    (input: CreateProjectInput): Project | null => {
      if (!requireNotBlocked() || !currentUser) return null
      const now = new Date().toISOString()
      const project: Project = {
        id: generateId('proj'),
        ownerId: currentUser.id,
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
        members: [{ userId: currentUser.id, roleTitle: 'Project Owner', joinedAt: now }],
        upvoterIds: [currentUser.id],
        createdAt: now,
        updatedAt: now,
      }
      setState((prev) => ({ ...prev, projects: [project, ...prev.projects] }))
      showToast('Project published!', 'Teammates can now apply to join your project.', 'success')
      return project
    },
    [currentUser, requireAuth, showToast],
  )

  const toggleProjectVote = useCallback(
    (projectId: string) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p
          const hasVoted = p.upvoterIds.includes(currentUser.id)
          return {
            ...p,
            upvoterIds: hasVoted
              ? p.upvoterIds.filter((id) => id !== currentUser.id)
              : [...p.upvoterIds, currentUser.id],
          }
        }),
      }))
    },
    [currentUser, requireAuth],
  )

  const updateProjectStatus = useCallback(
    (projectId: string, status: RecruitmentStatus) => {
      if (!requireAuth()) return
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                recruitmentStatus: status,
                availablePositions: status === 'Team Full' || status === 'Completed' ? 0 : p.availablePositions,
                updatedAt: new Date().toISOString(),
              }
            : p,
        ),
      }))
      showToast(`Project status set to ${status}`, undefined, 'success')
    },
    [requireAuth, showToast],
  )

  const requestToJoinProject = useCallback(
    (input: { projectId: string; desiredRole: string; pitch: string; portfolioUrl?: string }) => {
      if (!requireAuth() || !currentUser) return
      const existingReq = state.joinRequests.find(
        (r) => r.projectId === input.projectId && r.applicantId === currentUser.id,
      )
      if (existingReq) {
        showToast('Request already submitted', `Current status: ${existingReq.status}`, 'error')
        return
      }
      const project = state.projects.find((p) => p.id === input.projectId)
      if (!project) return
      if (project.members.some((m) => m.userId === currentUser.id)) {
        showToast('Already a member', 'You are already part of this project team.', 'error')
        return
      }

      const req: ProjectJoinRequest = {
        id: generateId('req'),
        projectId: input.projectId,
        applicantId: currentUser.id,
        desiredRole: input.desiredRole,
        pitch: input.pitch.trim(),
        portfolioUrl: input.portfolioUrl?.trim() || undefined,
        status: 'Pending',
        createdAt: new Date().toISOString(),
      }
      setState((prev) => ({
        ...prev,
        joinRequests: [req, ...prev.joinRequests],
        notifications: pushNotification(
          prev,
          project.ownerId,
          'New project join request',
          `${currentUser.fullName} applied for "${project.title}" (${input.desiredRole}).`,
          `/projects/${project.id}`,
          'project_request',
        ),
      }))
      showToast('Join request sent!', 'The project owner will review your application.', 'success')
    },
    [currentUser, pushNotification, requireAuth, showToast, state.joinRequests, state.projects],
  )

  const respondToJoinRequest = useCallback(
    (requestId: string, decision: 'Accepted' | 'Rejected') => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => {
        const req = prev.joinRequests.find((r) => r.id === requestId)
        if (!req) return prev
        const project = prev.projects.find((p) => p.id === req.projectId)
        if (!project || project.ownerId !== currentUser.id) return prev

        const updatedRequests = prev.joinRequests.map((r) =>
          r.id === requestId ? { ...r, status: decision } : r,
        )

        let updatedProjects = prev.projects
        if (decision === 'Accepted') {
          updatedProjects = prev.projects.map((p) => {
            if (p.id !== project.id) return p
            if (p.members.some((m) => m.userId === req.applicantId)) return p
            const newMembers = [
              ...p.members,
              {
                userId: req.applicantId,
                roleTitle: req.desiredRole,
                joinedAt: new Date().toISOString(),
              },
            ]
            const remaining = Math.max(0, p.teamSize - newMembers.length)
            return {
              ...p,
              members: newMembers,
              availablePositions: remaining,
              openRoles: p.openRoles.filter((role) => role !== req.desiredRole),
              recruitmentStatus: remaining === 0 ? 'Team Full' : p.recruitmentStatus,
              updatedAt: new Date().toISOString(),
            }
          })
        }

        const nextNotifications = pushNotification(
          prev,
          req.applicantId,
          `Project request ${decision.toLowerCase()}`,
          `Your request to join "${project.title}" as ${req.desiredRole} was ${decision.toLowerCase()}.`,
          `/projects/${project.id}`,
          'project_decision',
        )

        return {
          ...prev,
          joinRequests: updatedRequests,
          projects: updatedProjects,
          notifications: nextNotifications,
        }
      })
      showToast(`Applicant ${decision.toLowerCase()}`, undefined, 'success')
    },
    [currentUser, pushNotification, requireAuth, showToast],
  )

  const deleteProject = useCallback(
    (projectId: string) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== projectId),
        joinRequests: prev.joinRequests.filter((r) => r.projectId !== projectId),
        comments: prev.comments.filter((c) => !(c.targetType === 'project' && c.targetId === projectId)),
        bookmarks: prev.bookmarks.filter((b) => !(b.targetType === 'project' && b.targetId === projectId)),
      }))
      showToast('Project deleted', undefined, 'success')
    },
    [currentUser, requireAuth, showToast],
  )

  const createExperience = useCallback(
    (input: CreateExperienceInput): EventExperience | null => {
      if (!requireNotBlocked() || !currentUser) return null
      const exp: EventExperience = {
        id: generateId('exp'),
        authorId: currentUser.id,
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
        upvoterIds: [currentUser.id],
        createdAt: new Date().toISOString(),
      }
      setState((prev) => ({ ...prev, experiences: [exp, ...prev.experiences] }))
      showToast(
        'Experience shared!',
        'Your insights are now part of the campus knowledge repository.',
        'success',
      )
      return exp
    },
    [currentUser, requireAuth, showToast],
  )

  const toggleExperienceVote = useCallback(
    (experienceId: string) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        experiences: prev.experiences.map((exp) => {
          if (exp.id !== experienceId) return exp
          const hasVoted = exp.upvoterIds.includes(currentUser.id)
          return {
            ...exp,
            upvoterIds: hasVoted
              ? exp.upvoterIds.filter((id) => id !== currentUser.id)
              : [...exp.upvoterIds, currentUser.id],
          }
        }),
      }))
    },
    [currentUser, requireAuth],
  )

  const deleteExperience = useCallback(
    (experienceId: string) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        experiences: prev.experiences.filter((e) => e.id !== experienceId),
        comments: prev.comments.filter(
          (c) => !(c.targetType === 'experience' && c.targetId === experienceId),
        ),
        bookmarks: prev.bookmarks.filter(
          (b) => !(b.targetType === 'experience' && b.targetId === experienceId),
        ),
      }))
      showToast('Experience deleted', undefined, 'success')
    },
    [currentUser, requireAuth, showToast],
  )

  const createDiscussion = useCallback(
    (input: CreateDiscussionInput): Discussion | null => {
      if (!requireNotBlocked() || !currentUser) return null
      const now = new Date().toISOString()
      const disc: Discussion = {
        id: generateId('disc'),
        authorId: currentUser.id,
        clubId: input.clubId || undefined,
        title: input.title.trim(),
        body: input.body.trim(),
        category: input.category,
        tags: input.tags,
        isResolved: false,
        upvoterIds: [currentUser.id],
        createdAt: now,
        updatedAt: now,
      }
      setState((prev) => ({ ...prev, discussions: [disc, ...prev.discussions] }))
      showToast('Discussion started!', 'Community members can now reply.', 'success')
      return disc
    },
    [currentUser, requireAuth, showToast],
  )

  const toggleDiscussionVote = useCallback(
    (discussionId: string) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        discussions: prev.discussions.map((d) => {
          if (d.id !== discussionId) return d
          const hasVoted = d.upvoterIds.includes(currentUser.id)
          return {
            ...d,
            upvoterIds: hasVoted
              ? d.upvoterIds.filter((id) => id !== currentUser.id)
              : [...d.upvoterIds, currentUser.id],
          }
        }),
      }))
    },
    [currentUser, requireAuth],
  )

  const toggleDiscussionResolved = useCallback(
    (discussionId: string) => {
      if (!requireAuth()) return
      setState((prev) => ({
        ...prev,
        discussions: prev.discussions.map((d) =>
          d.id === discussionId ? { ...d, isResolved: !d.isResolved } : d,
        ),
      }))
    },
    [requireAuth],
  )

  const deleteDiscussion = useCallback(
    (discussionId: string) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        discussions: prev.discussions.filter((d) => d.id !== discussionId),
        comments: prev.comments.filter(
          (c) => !(c.targetType === 'discussion' && c.targetId === discussionId),
        ),
        bookmarks: prev.bookmarks.filter(
          (b) => !(b.targetType === 'discussion' && b.targetId === discussionId),
        ),
      }))
      showToast('Discussion deleted', undefined, 'success')
    },
    [currentUser, requireAuth, showToast],
  )

  const addComment = useCallback(
    (targetType: PostType, targetId: string, body: string, parentId?: string) => {
      if (!requireNotBlocked() || !currentUser) return
      if (!body.trim()) return
      const newComment: Comment = {
        id: generateId('comm'),
        authorId: currentUser.id,
        targetType,
        targetId,
        parentId,
        body: body.trim(),
        upvoterIds: [currentUser.id],
        createdAt: new Date().toISOString(),
      }
      setState((prev) => {
        let ownerId: string | undefined
        let title = ''
        let link = '/'
        if (targetType === 'idea') {
          const item = prev.ideas.find((i) => i.id === targetId)
          ownerId = item?.authorId
          title = item?.title ?? ''
          link = `/ideas/${targetId}`
        } else if (targetType === 'project') {
          const item = prev.projects.find((p) => p.id === targetId)
          ownerId = item?.ownerId
          title = item?.title ?? ''
          link = `/projects/${targetId}`
        } else if (targetType === 'experience') {
          const item = prev.experiences.find((e) => e.id === targetId)
          ownerId = item?.authorId
          title = item?.title ?? ''
          link = `/experiences/${targetId}`
        } else {
          const item = prev.discussions.find((d) => d.id === targetId)
          ownerId = item?.authorId
          title = item?.title ?? ''
          link = `/discussions/${targetId}`
        }
        const nextNotifications = ownerId
          ? pushNotification(
              prev,
              ownerId,
              'New comment on your post',
              `${currentUser.fullName} commented on "${title}".`,
              link,
              'comment',
            )
          : prev.notifications

        return {
          ...prev,
          comments: [...prev.comments, newComment],
          notifications: nextNotifications,
        }
      })
      showToast(parentId ? 'Reply posted' : 'Comment posted', undefined, 'success')
    },
    [currentUser, pushNotification, requireAuth, showToast],
  )

  const toggleCommentVote = useCallback(
    (commentId: string) => {
      if (!requireAuth() || !currentUser) return
      setState((prev) => ({
        ...prev,
        comments: prev.comments.map((c) => {
          if (c.id !== commentId) return c
          const hasVoted = c.upvoterIds.includes(currentUser.id)
          return {
            ...c,
            upvoterIds: hasVoted
              ? c.upvoterIds.filter((id) => id !== currentUser.id)
              : [...c.upvoterIds, currentUser.id],
          }
        }),
      }))
    },
    [currentUser, requireAuth],
  )

  const deleteComment = useCallback(
    (commentId: string) => {
      if (!requireAuth()) return
      setState((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId && c.parentId !== commentId),
      }))
      showToast('Comment removed', undefined, 'success')
    },
    [requireAuth, showToast],
  )

  const toggleClubMembership = useCallback(
    (clubId: string) => {
      if (!requireAuth() || !currentUser) return
      let joined = false
      setState((prev) => {
        const club = prev.clubs.find((c) => c.id === clubId)
        if (!club) return prev
        const isMember = club.memberIds.includes(currentUser.id)
        joined = !isMember
        return {
          ...prev,
          clubs: prev.clubs.map((c) =>
            c.id === clubId
              ? {
                  ...c,
                  memberIds: isMember
                    ? c.memberIds.filter((id) => id !== currentUser.id)
                    : [...c.memberIds, currentUser.id],
                }
              : c,
          ),
          users: prev.users.map((u) =>
            u.id === currentUser.id
              ? {
                  ...u,
                  clubIds: isMember
                    ? u.clubIds.filter((id) => id !== clubId)
                    : [...u.clubIds, clubId],
                }
              : u,
          ),
        }
      })
      showToast(joined ? 'Joined club!' : 'Left club', undefined, 'success')
    },
    [currentUser, requireAuth, showToast],
  )

  const toggleEventRsvp = useCallback(
    (eventId: string) => {
      if (!requireAuth() || !currentUser) return
      let registered = false
      setState((prev) => ({
        ...prev,
        events: prev.events.map((evt) => {
          if (evt.id !== eventId) return evt
          const isGoing = evt.rsvpUserIds.includes(currentUser.id)
          registered = !isGoing
          return {
            ...evt,
            rsvpUserIds: isGoing
              ? evt.rsvpUserIds.filter((id) => id !== currentUser.id)
              : [...evt.rsvpUserIds, currentUser.id],
          }
        }),
      }))
      showToast(registered ? 'RSVP confirmed' : 'RSVP cancelled', undefined, 'success')
    },
    [currentUser, requireAuth, showToast],
  )

  const isClubAdmin = useCallback(
    (clubId: string) => {
      if (!currentUser) return false
      const club = state.clubs.find((c) => c.id === clubId)
      if (!club) return false
      return (
        currentUser.role === 'club_lead' &&
        club.coreTeam.some((member) => member.userId === currentUser.id)
      )
    },
    [currentUser, state.clubs],
  )

  const submitClubApplication = useCallback(
    (input: SubmitClubApplicationInput): { ok: boolean; error?: string } => {
      if (!requireAuth() || !currentUser) {
        return { ok: false, error: 'Please sign in to apply.' }
      }

      const club = state.clubs.find((c) => c.id === input.clubId)
      if (!club) {
        return { ok: false, error: 'Club not found.' }
      }

      if (club.memberIds.includes(currentUser.id)) {
        return { ok: false, error: 'You are already a confirmed member of this club.' }
      }

      const duplicate = state.clubApplications.some(
        (app) => app.clubId === input.clubId && app.studentId === currentUser.id,
      )
      if (duplicate) {
        return { ok: false, error: 'You have already submitted an application to this club.' }
      }

      const now = new Date().toISOString()
      const newApplication: ClubApplication = {
        id: generateId('clubapp'),
        clubId: input.clubId,
        studentId: currentUser.id,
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

      setState((prev) => {
        let nextNotifications = prev.notifications
        const studentNotif: NotificationItem = {
          id: generateId('notif'),
          userId: currentUser.id,
          title: `Application submitted to ${club.name}`,
          message:
            'Your application has been submitted successfully. You can track its progress in My Club Applications.',
          link: `/clubs?tab=applications`,
          type: 'club',
          isRead: false,
          createdAt: now,
        }
        nextNotifications = [studentNotif, ...nextNotifications]

        club.coreTeam.forEach((lead) => {
          nextNotifications = pushNotification(
            prev,
            lead.userId,
            `New application for ${club.name}`,
            `${newApplication.studentName} (${newApplication.studentRollId}) applied for membership.`,
            `/clubs?tab=admin&clubId=${club.id}`,
            'club',
          )
        })

        return {
          ...prev,
          clubApplications: [newApplication, ...prev.clubApplications],
          notifications: nextNotifications,
        }
      })

      showToast(
        'Application Submitted',
        'Your application has been submitted successfully. You can track its progress in My Club Applications.',
        'success',
      )
      return { ok: true }
    },
    [currentUser, requireAuth, showToast, state.clubApplications, state.clubs],
  )

  const shortlistClubApplication = useCallback(
    (applicationId: string, adminRemarks?: string) => {
      if (!requireAuth() || !currentUser) return
      const target = state.clubApplications.find((a) => a.id === applicationId)
      if (!target || !isClubAdmin(target.clubId)) return
      const club = state.clubs.find((c) => c.id === target.clubId)
      const now = new Date().toISOString()

      setState((prev) => ({
        ...prev,
        clubApplications: prev.clubApplications.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                status: 'Shortlisted',
                adminRemarks: adminRemarks !== undefined ? adminRemarks : a.adminRemarks,
                updatedAt: now,
              }
            : a,
        ),
        notifications: pushNotification(
          prev,
          target.studentId,
          `Shortlisted by ${club?.name ?? 'Club'}`,
          `Congratulations! Your application to ${club?.name ?? 'the club'} has been shortlisted for an interview.`,
          '/clubs?tab=applications',
          'club',
        ),
      }))
      showToast('Applicant shortlisted', `${target.studentName} has been shortlisted.`, 'success')
    },
    [currentUser, isClubAdmin, requireAuth, showToast, state.clubApplications, state.clubs],
  )

  const scheduleClubInterview = useCallback(
    (applicationId: string, interview: Omit<ClubInterviewDetails, 'scheduledAt' | 'updatedAt'>) => {
      if (!requireAuth() || !currentUser) return
      const target = state.clubApplications.find((a) => a.id === applicationId)
      if (!target || !isClubAdmin(target.clubId)) return
      const club = state.clubs.find((c) => c.id === target.clubId)
      const now = new Date().toISOString()
      const isReschedule = Boolean(target.interview)

      setState((prev) => ({
        ...prev,
        clubApplications: prev.clubApplications.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                status: 'Interview Scheduled',
                interview: {
                  ...interview,
                  scheduledAt: a.interview?.scheduledAt ?? now,
                  updatedAt: isReschedule ? now : undefined,
                },
                updatedAt: now,
              }
            : a,
        ),
        notifications: pushNotification(
          prev,
          target.studentId,
          isReschedule
            ? `Interview rescheduled · ${club?.name ?? 'Club'}`
            : `Interview scheduled · ${club?.name ?? 'Club'}`,
          `${interview.date} at ${interview.time} (${interview.mode}) · ${interview.venueOrLink}`,
          '/clubs?tab=applications',
          'club',
        ),
      }))
      showToast(
        isReschedule ? 'Interview rescheduled' : 'Interview scheduled',
        `${target.studentName} has been notified.`,
        'success',
      )
    },
    [currentUser, isClubAdmin, requireAuth, showToast, state.clubApplications, state.clubs],
  )

  const markClubInterviewCompleted = useCallback(
    (applicationId: string, adminRemarks?: string) => {
      if (!requireAuth() || !currentUser) return
      const target = state.clubApplications.find((a) => a.id === applicationId)
      if (!target || !isClubAdmin(target.clubId)) return
      const club = state.clubs.find((c) => c.id === target.clubId)
      const now = new Date().toISOString()

      setState((prev) => ({
        ...prev,
        clubApplications: prev.clubApplications.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                status: 'Interview Completed',
                adminRemarks: adminRemarks !== undefined ? adminRemarks : a.adminRemarks,
                updatedAt: now,
              }
            : a,
        ),
        notifications: pushNotification(
          prev,
          target.studentId,
          `Interview completed · ${club?.name ?? 'Club'}`,
          `Your interview with ${club?.name ?? 'the club'} is marked completed. Final results will be published soon.`,
          '/clubs?tab=applications',
          'club',
        ),
      }))
      showToast('Interview marked completed', undefined, 'success')
    },
    [currentUser, isClubAdmin, requireAuth, showToast, state.clubApplications, state.clubs],
  )

  const updateClubApplicationDecision = useCallback(
    (
      applicationId: string,
      outcome: 'Selected' | 'Rejected' | 'Waitlisted',
      publishNow: boolean,
      adminRemarks?: string,
    ) => {
      if (!requireAuth() || !currentUser) return
      const target = state.clubApplications.find((a) => a.id === applicationId)
      if (!target || !isClubAdmin(target.clubId)) return
      const club = state.clubs.find((c) => c.id === target.clubId)
      const now = new Date().toISOString()

      setState((prev) => ({
        ...prev,
        clubApplications: prev.clubApplications.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                finalOutcome: outcome,
                resultPublished: publishNow,
                status: publishNow ? outcome : a.status,
                adminRemarks: adminRemarks !== undefined ? adminRemarks : a.adminRemarks,
                updatedAt: now,
              }
            : a,
        ),
        notifications: publishNow
          ? pushNotification(
              prev,
              target.studentId,
              `Final result published · ${club?.name ?? 'Club'}`,
              outcome === 'Selected'
                ? `Congratulations! You have been selected for ${club?.name ?? 'the club'}. Confirm your membership in My Applications.`
                : `Your application status for ${club?.name ?? 'the club'} has been updated to ${outcome}.`,
              '/clubs?tab=applications',
              'club',
            )
          : prev.notifications,
      }))

      showToast(
        publishNow ? `Result published: ${outcome}` : `Decision saved (${outcome})`,
        publishNow
          ? `${target.studentName} has been notified.`
          : 'Saved privately. Publish when ready for the student to view.',
        'success',
      )
    },
    [currentUser, isClubAdmin, requireAuth, showToast, state.clubApplications, state.clubs],
  )

  const publishClubApplicationResult = useCallback(
    (applicationId: string) => {
      if (!requireAuth() || !currentUser) return
      const target = state.clubApplications.find((a) => a.id === applicationId)
      if (!target || !target.finalOutcome || !isClubAdmin(target.clubId)) return
      const club = state.clubs.find((c) => c.id === target.clubId)
      const outcome = target.finalOutcome
      const now = new Date().toISOString()

      setState((prev) => ({
        ...prev,
        clubApplications: prev.clubApplications.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                resultPublished: true,
                status: outcome,
                updatedAt: now,
              }
            : a,
        ),
        notifications: pushNotification(
          prev,
          target.studentId,
          `Final result published · ${club?.name ?? 'Club'}`,
          outcome === 'Selected'
            ? `Congratulations! You have been selected for ${club?.name ?? 'the club'}. Confirm your membership in My Applications.`
            : `Your application result for ${club?.name ?? 'the club'} is now available: ${outcome}.`,
          '/clubs?tab=applications',
          'club',
        ),
      }))
      showToast('Final result published', `${target.studentName} can now view the outcome.`, 'success')
    },
    [currentUser, isClubAdmin, requireAuth, showToast, state.clubApplications, state.clubs],
  )

  const respondToClubOffer = useCallback(
    (applicationId: string, accept: boolean) => {
      if (!requireAuth() || !currentUser) return
      const target = state.clubApplications.find((a) => a.id === applicationId)
      if (
        !target ||
        target.studentId !== currentUser.id ||
        !target.resultPublished ||
        target.finalOutcome !== 'Selected'
      ) {
        return
      }
      const club = state.clubs.find((c) => c.id === target.clubId)
      const now = new Date().toISOString()

      setState((prev) => ({
        ...prev,
        clubApplications: prev.clubApplications.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                membershipConfirmed: accept,
                membershipDeclined: !accept,
                updatedAt: now,
              }
            : a,
        ),
        clubs: accept
          ? prev.clubs.map((c) =>
              c.id === target.clubId && !c.memberIds.includes(currentUser.id)
                ? { ...c, memberIds: [...c.memberIds, currentUser.id] }
                : c,
            )
          : prev.clubs,
        users: accept
          ? prev.users.map((u) =>
              u.id === currentUser.id && !u.clubIds.includes(target.clubId)
                ? { ...u, clubIds: [...u.clubIds, target.clubId] }
                : u,
            )
          : prev.users,
        notifications: [
          {
            id: generateId('notif'),
            userId: currentUser.id,
            title: accept
              ? `Membership confirmed · ${club?.name ?? 'Club'}`
              : `Offer declined · ${club?.name ?? 'Club'}`,
            message: accept
              ? `Welcome to ${club?.name ?? 'the club'}! Your membership is now active.`
              : `You declined the membership offer for ${club?.name ?? 'the club'}.`,
            link: `/clubs/${target.clubId}`,
            type: 'club',
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
      }))

      showToast(
        accept ? `Welcome to ${club?.name ?? 'the club'}!` : 'Offer declined',
        accept ? 'Your club membership is now active.' : undefined,
        accept ? 'success' : 'default',
      )
    },
    [currentUser, requireAuth, showToast, state.clubApplications, state.clubs],
  )

  const markNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n,
      ),
    }))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n,
      ),
    }))
  }, [currentUser])

  const resetDemoData = useCallback(() => {
    if (isSupabaseConfigured) {
      showToast('Not available', 'Demo data is only used when Supabase is not configured.', 'error')
      return
    }
    const fresh = getDefaultState()
    const nextState: StoredState =
      state.currentUserId &&
      state.users.some((u) => u.id === state.currentUserId && u.role === 'admin')
        ? { ...fresh, currentUserId: state.currentUserId }
        : fresh
    setState(nextState)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState))
    showToast('Demo data restored', 'All sample posts, reports, clubs, and profiles are reset.', 'success')
  }, [state.currentUserId, state.users, showToast])

  const isAdmin = currentUser?.role === 'admin'

  const toggleUserBlocked = useCallback(
    async (userId: string) => {
      if (!isAdmin || !currentUser || userId === currentUser.id) return
      const target = state.users.find((u) => u.id === userId)
      if (!target) return
      const nextBlocked = !target.isBlocked
      if (supabase) {
        const { error } = await supabase
          .from('profiles')
          .update({ is_blocked: nextBlocked })
          .eq('id', userId)
        if (error) {
          showToast('Failed to update user', error.message, 'error')
          return
        }
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, isBlocked: nextBlocked } : u)),
      }))
      showToast(
        nextBlocked ? 'User blocked' : 'User unblocked',
        `${target.fullName} ${nextBlocked ? 'can no longer post or comment.' : 'can post again.'}`,
        'success',
      )
    },
    [isAdmin, currentUser, state.users, showToast],
  )

  const toggleContentHidden = useCallback(
    async (targetType: PostType | 'comment', targetId: string) => {
      if (!isAdmin) return
      const tableMap: Record<PostType | 'comment', string> = {
        idea: 'ideas',
        project: 'projects',
        experience: 'event_experiences',
        discussion: 'discussions',
        comment: 'comments',
      }
      const currentHidden =
        targetType === 'idea'
          ? state.ideas.find((x) => x.id === targetId)?.isHidden
          : targetType === 'project'
            ? state.projects.find((x) => x.id === targetId)?.isHidden
            : targetType === 'experience'
              ? state.experiences.find((x) => x.id === targetId)?.isHidden
              : targetType === 'discussion'
                ? state.discussions.find((x) => x.id === targetId)?.isHidden
                : state.comments.find((x) => x.id === targetId)?.isHidden

      const nextHidden = !currentHidden
      if (supabase) {
        const { error } = await supabase
          .from(tableMap[targetType])
          .update({ is_hidden: nextHidden })
          .eq('id', targetId)
        if (error) {
          showToast('Moderation update failed', error.message, 'error')
          return
        }
      }
      setState((prev) => ({
        ...prev,
        ideas: targetType === 'idea' ? prev.ideas.map((x) => (x.id === targetId ? { ...x, isHidden: nextHidden } : x)) : prev.ideas,
        projects: targetType === 'project' ? prev.projects.map((x) => (x.id === targetId ? { ...x, isHidden: nextHidden } : x)) : prev.projects,
        experiences: targetType === 'experience' ? prev.experiences.map((x) => (x.id === targetId ? { ...x, isHidden: nextHidden } : x)) : prev.experiences,
        discussions: targetType === 'discussion' ? prev.discussions.map((x) => (x.id === targetId ? { ...x, isHidden: nextHidden } : x)) : prev.discussions,
        comments: targetType === 'comment' ? prev.comments.map((x) => (x.id === targetId ? { ...x, isHidden: nextHidden } : x)) : prev.comments,
      }))
      showToast(nextHidden ? 'Content hidden' : 'Content restored', undefined, 'success')
    },
    [isAdmin, state.ideas, state.projects, state.experiences, state.discussions, state.comments, showToast],
  )

  const createClub = useCallback(
    async (input: {
      name: string
      tagline: string
      category: Club['category']
      domain: string
      description: string
      logoCode: string
      accentColor: string
      meetingSchedule: string
      contactEmail: string
    }) => {
      if (!isAdmin || !currentUser) return
      const slug = input.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
      const newClub: Club = {
        id: generateId('club'),
        slug: `${slug || 'club'}-${Date.now().toString(36)}`,
        name: input.name.trim(),
        tagline: input.tagline.trim(),
        category: input.category,
        domain: input.domain.trim(),
        description: input.description.trim(),
        logoCode: input.logoCode.trim().toUpperCase().slice(0, 3) || 'CL',
        accentColor: input.accentColor || '#FFD54F',
        foundedYear: new Date().getFullYear(),
        meetingSchedule: input.meetingSchedule.trim(),
        contactEmail: input.contactEmail.trim(),
        coreTeam: [{ userId: currentUser.id, role: 'Admin Lead' }],
        memberIds: [currentUser.id],
        activities: [],
      }
      if (supabase) {
        const { error } = await supabase.from('clubs').insert({
          id: newClub.id,
          slug: newClub.slug,
          name: newClub.name,
          tagline: newClub.tagline,
          category: newClub.category,
          domain: newClub.domain,
          description: newClub.description,
          logo_code: newClub.logoCode,
          accent_color: newClub.accentColor,
          founded_year: newClub.foundedYear,
          meeting_schedule: newClub.meetingSchedule,
          contact_email: newClub.contactEmail,
          created_by: currentUser.id,
        })
        if (error) {
          showToast('Could not create club', error.message, 'error')
          return
        }
      }
      setState((prev) => ({ ...prev, clubs: [newClub, ...prev.clubs] }))
      showToast('Club created', newClub.name, 'success')
    },
    [isAdmin, currentUser, showToast],
  )

  const updateClub = useCallback(
    async (
      clubId: string,
      updates: Partial<
        Pick<Club, 'name' | 'tagline' | 'category' | 'domain' | 'description' | 'meetingSchedule' | 'contactEmail'>
      >,
    ) => {
      if (!isAdmin) return
      if (supabase) {
        const { error } = await supabase
          .from('clubs')
          .update({
            ...(updates.name !== undefined ? { name: updates.name } : {}),
            ...(updates.tagline !== undefined ? { tagline: updates.tagline } : {}),
            ...(updates.category !== undefined ? { category: updates.category } : {}),
            ...(updates.domain !== undefined ? { domain: updates.domain } : {}),
            ...(updates.description !== undefined ? { description: updates.description } : {}),
            ...(updates.meetingSchedule !== undefined ? { meeting_schedule: updates.meetingSchedule } : {}),
            ...(updates.contactEmail !== undefined ? { contact_email: updates.contactEmail } : {}),
          })
          .eq('id', clubId)
        if (error) {
          showToast('Could not update club', error.message, 'error')
          return
        }
      }
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) => (c.id === clubId ? { ...c, ...updates } : c)),
      }))
      showToast('Club updated', undefined, 'success')
    },
    [isAdmin, showToast],
  )

  const deleteClub = useCallback(
    async (clubId: string) => {
      if (!isAdmin) return
      if (supabase) {
        const { error } = await supabase.from('clubs').delete().eq('id', clubId)
        if (error) {
          showToast('Could not delete club', error.message, 'error')
          return
        }
      }
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.filter((c) => c.id !== clubId),
      }))
      showToast('Club removed', undefined, 'success')
    },
    [isAdmin, showToast],
  )

  const reportContent = useCallback(
    async (targetType: PostType | 'comment', targetId: string, reason: string) => {
      if (!requireNotBlocked() || !currentUser) return
      const trimmed = reason.trim()
      if (trimmed.length < 3) {
        showToast('Please enter a reason', 'Provide at least 3 characters.', 'error')
        return
      }
      const now = new Date().toISOString()
      const report: ReportItem = {
        id: generateId('rep'),
        reporterId: currentUser.id,
        targetType,
        targetId,
        reason: trimmed,
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
      }
      if (supabase) {
        const { error } = await supabase.from('reports').insert({
          id: report.id,
          reporter_id: report.reporterId,
          target_type: report.targetType,
          target_id: report.targetId,
          reason: report.reason,
          status: report.status,
        })
        if (error) {
          showToast('Report failed', error.message, 'error')
          return
        }
      }
      setState((prev) => ({ ...prev, reports: [report, ...prev.reports] }))
      showToast('Report submitted', 'Our admin team will review this content.', 'success')
    },
    [currentUser, requireNotBlocked, showToast],
  )

  const resolveReport = useCallback(
    async (reportId: string, decision: 'Dismissed' | 'Removed') => {
      if (!isAdmin || !currentUser) return
      const report = state.reports.find((r) => r.id === reportId)
      if (!report) return
      const now = new Date().toISOString()
      if (supabase) {
        const { error } = await supabase
          .from('reports')
          .update({ status: decision, reviewed_by: currentUser.id })
          .eq('id', reportId)
        if (error) {
          showToast('Could not update report', error.message, 'error')
          return
        }
      }
      if (decision === 'Removed') {
        await toggleContentHidden(report.targetType, report.targetId)
      }
      setState((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === reportId ? { ...r, status: decision, reviewedBy: currentUser.id, updatedAt: now } : r,
        ),
      }))
      showToast(`Report ${decision.toLowerCase()}`, undefined, 'success')
    },
    [isAdmin, currentUser, state.reports, toggleContentHidden, showToast],
  )

  const createAnnouncement = useCallback(
    async (title: string, body: string) => {
      if (!isAdmin || !currentUser) return
      const now = new Date().toISOString()
      const ann: AnnouncementItem = {
        id: generateId('ann'),
        authorId: currentUser.id,
        title: title.trim(),
        body: body.trim(),
        isActive: true,
        createdAt: now,
        updatedAt: now,
      }
      if (supabase) {
        const { error } = await supabase.from('announcements').insert({
          id: ann.id,
          author_id: ann.authorId,
          title: ann.title,
          body: ann.body,
          is_active: ann.isActive,
        })
        if (error) {
          showToast('Could not create announcement', error.message, 'error')
          return
        }
      }
      setState((prev) => ({ ...prev, announcements: [ann, ...prev.announcements] }))
      showToast('Announcement published', ann.title, 'success')
    },
    [isAdmin, currentUser, showToast],
  )

  const toggleAnnouncementActive = useCallback(
    async (id: string) => {
      if (!isAdmin) return
      const existing = state.announcements.find((a) => a.id === id)
      if (!existing) return
      const nextActive = !existing.isActive
      if (supabase) {
        const { error } = await supabase
          .from('announcements')
          .update({ is_active: nextActive })
          .eq('id', id)
        if (error) {
          showToast('Could not update announcement', error.message, 'error')
          return
        }
      }
      setState((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) => (a.id === id ? { ...a, isActive: nextActive } : a)),
      }))
      showToast(nextActive ? 'Announcement activated' : 'Announcement hidden', undefined, 'success')
    },
    [isAdmin, state.announcements, showToast],
  )

  const deleteAnnouncement = useCallback(
    async (id: string) => {
      if (!isAdmin) return
      if (supabase) {
        const { error } = await supabase.from('announcements').delete().eq('id', id)
        if (error) {
          showToast('Could not delete announcement', error.message, 'error')
          return
        }
      }
      setState((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== id),
      }))
      showToast('Announcement deleted', undefined, 'success')
    },
    [isAdmin, showToast],
  )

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
    reports: state.reports,
    announcements: state.announcements,
    isAdmin,
    toasts,
    isSupabaseReady: isSupabaseConfigured,
    globalSearch,
    setGlobalSearch,
    dismissToast,
    showToast,
    getUserById,
    getClubById,
    getCommentsFor,
    isBookmarked,
    toggleBookmark,
    loginDemoUser,
    loginWithEmail,
    loginAsAdmin,
    registerAccount,
    logout,
    updateProfile,
    createIdea,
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
    toggleUserBlocked,
    toggleContentHidden,
    createClub,
    updateClub,
    deleteClub,
    reportContent,
    resolveReport,
    createAnnouncement,
    toggleAnnouncementActive,
    deleteAnnouncement,
  }

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>
}

export function useCampus() {
  const ctx = useContext(CampusContext)
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider')
  return ctx
}

