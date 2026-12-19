import { createContext, useContext } from 'react'
import type {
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
  UserProfile,
} from '@/types/campus'

export interface ToastMessage {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'success' | 'error'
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

export interface AuthResult {
  ok: boolean
  error?: string
  /** Set when the action worked but the user still has a step to do (e.g. confirm email). */
  notice?: string
}

export interface CampusContextValue {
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
  toasts: ToastMessage[]
  /** True when Supabase keys are set and data is shared between users. */
  isSupabaseReady: boolean
  /** True while the first load from Supabase is running. */
  isLoading: boolean
  globalSearch: string
  setGlobalSearch: (q: string) => void
  dismissToast: (id: string) => void
  showToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void
  getUserById: (id: string) => UserProfile | undefined
  getClubById: (id?: string) => Club | undefined
  getCommentsFor: (targetType: PostType, targetId: string) => Comment[]
  isBookmarked: (targetType: PostType, targetId: string) => boolean
  toggleBookmark: (targetType: PostType, targetId: string) => void
  refresh: () => Promise<void>

  // Auth & Profile
  loginDemoUser: (userId: string) => void
  loginWithEmail: (email: string, password: string) => Promise<AuthResult>
  registerAccount: (input: {
    fullName: string
    email: string
    password: string
    department: string
    academicYear: string
  }) => Promise<AuthResult>
  logout: () => Promise<void>
  updateProfile: (updates: Partial<Omit<UserProfile, 'id' | 'email' | 'joinedAt' | 'role'>>) => void

  // Ideas
  createIdea: (input: CreateIdeaInput) => Idea | null
  canManageIdeaStatus: (idea: Idea) => boolean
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
}

export const CampusContext = createContext<CampusContextValue | null>(null)

export function useCampus() {
  const ctx = useContext(CampusContext)
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider')
  return ctx
}
