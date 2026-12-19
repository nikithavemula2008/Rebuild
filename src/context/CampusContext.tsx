/**
 * CampusProvider holds the app's state and wires up the feature action hooks.
 *
 *   store.ts          state shape, demo data loading, shared helpers
 *   actions/*.ts      one hook per feature (auth, ideas, projects, ...)
 *   campus-context.ts the context type and the useCampus() hook pages use
 *
 * Demo mode (no Supabase keys): everything lives in localStorage.
 * Live mode: data is loaded from Supabase and every action is written back through `sync`.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CampusContext, type CampusContextValue, type ToastMessage } from '@/context/campus-context'
import { useAuthActions } from '@/context/actions/auth'
import { useClubActions } from '@/context/actions/clubs'
import { useCommentActions } from '@/context/actions/comments'
import { useDiscussionActions } from '@/context/actions/discussions'
import { useExperienceActions } from '@/context/actions/experiences'
import { useIdeaActions } from '@/context/actions/ideas'
import { useNotificationActions } from '@/context/actions/notifications'
import { useProjectActions } from '@/context/actions/projects'
import {
  STORAGE_KEY,
  errorMessage,
  getEmptyState,
  getRemote,
  isLive,
  loadDemoState,
  newId,
  toggleId,
  type ActionDeps,
  type NotificationInput,
  type StoredState,
} from '@/context/store'
import { loadRemoteState, type Remote } from '@/lib/remote'
import { getSupabase } from '@/lib/supabase'
import type { NotificationItem, PostType, UserProfile } from '@/types/campus'

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredState>(() => (isLive ? getEmptyState() : loadDemoState()))
  const [isLoading, setIsLoading] = useState(isLive)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [globalSearch, setGlobalSearch] = useState('')
  const storageWarned = useRef(false)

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
    const client = getSupabase()
    if (!client) return
    try {
      const data = await loadRemoteState(await client)
      setState((prev) => ({ ...prev, ...data }))
    } catch (err) {
      showToast('Could not load data', errorMessage(err), 'error')
    } finally {
      setIsLoading(false)
    }
  }, [showToast])

  // Live mode: follow the Supabase session, including sign-in from another tab and token refresh.
  useEffect(() => {
    const clientPromise = getSupabase()
    if (!clientPromise) return
    let active = true
    let unsubscribe: (() => void) | undefined
    void clientPromise.then((client) => {
      if (!active) return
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
      unsubscribe = () => listener.subscription.unsubscribe()
    })
    return () => {
      active = false
      unsubscribe?.()
    }
  }, [refresh])

  /** Runs a database write in live mode. On failure: toast + reload so the screen matches the database. */
  const sync = useCallback(
    (task: (r: Remote) => Promise<void>) => {
      const remote = getRemote()
      if (!remote) return
      remote.then(task).catch((err: unknown) => {
        showToast("Couldn't save your change", errorMessage(err), 'error')
        void refresh()
      })
    },
    [refresh, showToast],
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
      if (isLive) {
        sync((r) => r.notify(n))
        return
      }
      const item: NotificationItem = { ...n, id: newId(), isRead: false, createdAt: new Date().toISOString() }
      setState((prev) => ({ ...prev, notifications: [item, ...prev.notifications] }))
    },
    [currentUser, sync],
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

  /** Upvote or remove an upvote on any post or comment. */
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

  const deps: ActionDeps = {
    state,
    setState,
    currentUser,
    requireAuth,
    denied,
    showToast,
    sync,
    notifyUser,
    notifySelf,
    toggleVote,
    removePostLocally,
    refresh,
  }
  const auth = useAuthActions(deps)
  const ideas = useIdeaActions(deps)
  const projects = useProjectActions(deps)
  const experiences = useExperienceActions(deps)
  const discussions = useDiscussionActions(deps)
  const comments = useCommentActions(deps)
  const clubs = useClubActions(deps)
  const notifications = useNotificationActions(deps)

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
    refresh,
    ...auth,
    ...ideas,
    ...projects,
    ...experiences,
    ...discussions,
    ...comments,
    ...clubs,
    ...notifications,
  }

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>
}
