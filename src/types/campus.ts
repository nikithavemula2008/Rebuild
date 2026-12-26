export type PostType = 'idea' | 'project' | 'experience' | 'discussion'

export const IDEA_CATEGORIES = [
  'Technical Clubs',
  'Cultural Clubs',
  'Sports Clubs',
  'Student Chapters',
  'Events and Workshops',
  'College Infrastructure',
  'Academics',
  'General Campus Improvements',
] as const

export type IdeaCategory = (typeof IDEA_CATEGORIES)[number]

export const IDEA_STATUSES = [
  'Proposed',
  'Under Discussion',
  'Under Review',
  'Approved',
  'Implemented',
] as const

export type IdeaStatus = (typeof IDEA_STATUSES)[number]

export const PROJECT_DOMAINS = [
  'Artificial Intelligence and Machine Learning',
  'Web Development',
  'App Development',
  'Internet of Things',
  'Robotics',
  'Cybersecurity',
  'Data Science',
  'Other',
] as const

export type ProjectDomain = (typeof PROJECT_DOMAINS)[number]

export const RECRUITMENT_STATUSES = [
  'Recruiting',
  'In Progress',
  'Team Full',
  'Completed',
] as const

export type RecruitmentStatus = (typeof RECRUITMENT_STATUSES)[number]

export const EVENT_EXPERIENCE_CATEGORIES = [
  'Hackathons',
  'Technical events',
  'Workshops',
  'Seminars',
  'Competitions',
  'Cultural festivals',
  'Sports events',
  'College fests',
  'Other',
] as const

export type EventExperienceCategory = (typeof EVENT_EXPERIENCE_CATEGORIES)[number]

export const DISCUSSION_CATEGORIES = [
  'Questions & Help',
  'Technical Topics',
  'Opportunities & Internships',
  'Club Activities',
  'Academics & Exams',
  'Campus Life',
] as const

export type DiscussionCategory = (typeof DISCUSSION_CATEGORIES)[number]

export const CLUB_CATEGORIES = [
  'Coding Clubs',
  'Robotics Clubs',
  'AI/ML Chapters',
  'Entrepreneurship Clubs',
  'Cultural Clubs',
  'Photography Clubs',
  'Music and Dance Clubs',
  'Sports Clubs',
  'Literary Clubs',
] as const

export type ClubCategory = (typeof CLUB_CATEGORIES)[number]

export interface UserProfile {
  id: string
  email: string
  fullName: string
  avatarUrl?: string
  department: string
  academicYear: string
  bio: string
  skills: string[]
  interests: string[]
  clubIds: string[]
  role: 'student' | 'club_lead' | 'admin'
  isBlocked?: boolean
  joinedAt: string
}

export interface Idea {
  id: string
  authorId: string
  clubId?: string
  title: string
  description: string
  category: IdeaCategory
  tags: string[]
  status: IdeaStatus
  expectedImpact?: string
  upvoterIds: string[]
  isHidden?: boolean
  createdAt: string
  updatedAt: string
}

export interface ProjectMember {
  userId: string
  roleTitle: string
  joinedAt: string
}

export interface ProjectJoinRequest {
  id: string
  projectId: string
  applicantId: string
  desiredRole: string
  pitch: string
  portfolioUrl?: string
  status: 'Pending' | 'Accepted' | 'Rejected'
  createdAt: string
}

export interface Project {
  id: string
  ownerId: string
  clubId?: string
  title: string
  description: string
  domain: ProjectDomain
  technologies: string[]
  requiredSkills: string[]
  teamSize: number
  availablePositions: number
  openRoles: string[]
  recruitmentStatus: RecruitmentStatus
  timeline: string
  repoUrl?: string
  members: ProjectMember[]
  upvoterIds: string[]
  isHidden?: boolean
  createdAt: string
  updatedAt: string
}

export interface ExperienceAttachment {
  id: string
  name: string
  url: string
  caption?: string
}

export interface EventExperience {
  id: string
  authorId: string
  clubId?: string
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
  upvoterIds: string[]
  isHidden?: boolean
  createdAt: string
}

export interface Discussion {
  id: string
  authorId: string
  clubId?: string
  title: string
  body: string
  category: DiscussionCategory
  tags: string[]
  isResolved: boolean
  upvoterIds: string[]
  isHidden?: boolean
  createdAt: string
  updatedAt: string
}

export interface Comment {
  id: string
  authorId: string
  targetType: PostType
  targetId: string
  parentId?: string
  body: string
  upvoterIds: string[]
  isHidden?: boolean
  createdAt: string
}

export interface Bookmark {
  id: string
  userId: string
  targetType: PostType
  targetId: string
  createdAt: string
}

export interface ClubCoreMember {
  userId: string
  role: string
}

export interface Club {
  id: string
  slug: string
  name: string
  tagline: string
  category: ClubCategory
  domain: string
  description: string
  logoCode: string
  accentColor: string
  foundedYear: number
  meetingSchedule: string
  contactEmail: string
  coreTeam: ClubCoreMember[]
  memberIds: string[]
  activities: string[]
}

export interface CampusEvent {
  id: string
  clubId: string
  title: string
  description: string
  category: EventExperienceCategory
  eventDate: string
  venue: string
  isPast: boolean
  rsvpUserIds: string[]
}

export type ClubApplicationStatus =
  | 'Pending Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Interview Completed'
  | 'Selected'
  | 'Rejected'
  | 'Waitlisted'

export interface ClubInterviewDetails {
  date: string
  time: string
  mode: 'Online' | 'Offline'
  venueOrLink: string
  instructions?: string
  scheduledAt: string
  updatedAt?: string
}

export interface ClubApplication {
  id: string
  clubId: string
  studentId: string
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
  status: ClubApplicationStatus
  interview?: ClubInterviewDetails
  finalOutcome?: 'Selected' | 'Rejected' | 'Waitlisted'
  resultPublished: boolean
  membershipConfirmed: boolean
  membershipDeclined?: boolean
  adminRemarks?: string
  createdAt: string
  updatedAt: string
}

export interface ReportItem {
  id: string
  reporterId: string
  targetType: PostType | 'comment'
  targetId: string
  reason: string
  status: 'Pending' | 'Dismissed' | 'Removed'
  reviewedBy?: string
  createdAt: string
  updatedAt: string
}

export interface AnnouncementItem {
  id: string
  authorId: string
  title: string
  body: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface NotificationItem {
  id: string
  userId: string
  title: string
  message: string
  link: string
  type: 'vote' | 'comment' | 'project_request' | 'project_decision' | 'status_update' | 'club'
  isRead: boolean
  createdAt: string
}

