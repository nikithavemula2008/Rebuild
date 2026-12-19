/**
 * Shared state shape and helpers for CampusProvider and the feature action hooks in ./actions.
 */
import type { Dispatch, SetStateAction } from 'react'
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
import type { ToastMessage } from '@/context/campus-context'
import { createRemote, type Remote } from '@/lib/remote'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import type {
  Bookmark,
  CampusEvent,
  Club,
  ClubApplication,
  Comment,
  Discussion,
  EventExperience,
  Idea,
  NotificationItem,
  PostType,
  Project,
  ProjectJoinRequest,
  UserProfile,
} from '@/types/campus'

export const STORAGE_KEY = 'campusconnect_state_v2'

export interface StoredState {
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

export type NotificationInput = Pick<NotificationItem, 'userId' | 'title' | 'message' | 'link' | 'type'>

export function getDefaultState(): StoredState {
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

export function getEmptyState(): StoredState {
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

export function loadDemoState(): StoredState {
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
export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err))

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
}

/** True when Supabase keys are set: data is shared and lives in the database. */
export const isLive = isSupabaseConfigured

export const resultMessage = (outcome: string, clubName: string) =>
  outcome === 'Selected'
    ? `Congratulations! You have been selected for ${clubName}. Confirm your membership in My Applications.`
    : `Your application result for ${clubName} is now available: ${outcome}.`

let remotePromise: Promise<Remote> | null = null

/** The Supabase write helpers, or null in demo mode. Loads the Supabase library on first use. */
export function getRemote(): Promise<Remote> | null {
  const client = getSupabase()
  if (!client) return null
  remotePromise ??= client.then(createRemote)
  return remotePromise
}

/** What every feature hook in ./actions receives from CampusProvider. */
export interface ActionDeps {
  state: StoredState
  setState: Dispatch<SetStateAction<StoredState>>
  currentUser: UserProfile | null
  /** Returns the signed-in user, or shows a "Sign in required" toast and returns null. */
  requireAuth: () => UserProfile | null
  /** Shows "Only the <what> can do that." */
  denied: (what: string) => void
  showToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void
  /** Runs a database write in live mode; does nothing in demo mode. */
  sync: (task: (r: Remote) => Promise<void>) => void
  notifyUser: (n: NotificationInput) => void
  notifySelf: (n: Omit<NotificationInput, 'userId'>) => void
  toggleVote: (type: PostType | 'comment', id: string) => void
  removePostLocally: (type: PostType, id: string) => void
  refresh: () => Promise<void>
}
