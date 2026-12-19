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
  Project,
  ProjectJoinRequest,
  UserProfile,
} from '@/types/campus'

/** Everything the app keeps in memory. Mirrors the Supabase tables. */
export interface CampusData {
  users: UserProfile[]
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

export function emptyCampusData(): CampusData {
  return {
    users: [],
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
