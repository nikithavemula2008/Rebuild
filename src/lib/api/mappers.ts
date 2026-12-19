import type {
  Bookmark,
  CampusEvent,
  Club,
  ClubApplication,
  ClubInterviewDetails,
  Comment,
  Discussion,
  EventExperience,
  ExperienceAttachment,
  Idea,
  NotificationItem,
  PostType,
  Project,
  ProjectJoinRequest,
  ProjectMember,
  UserProfile,
} from '@/types/campus'

// ---------------------------------------------------------------------------
// Row shapes (snake_case, as returned by PostgREST)
// ---------------------------------------------------------------------------
export interface ProfileRow {
  id: string
  full_name: string
  avatar_url: string | null
  department: string
  academic_year: string
  bio: string | null
  skills: string[] | null
  interests: string[] | null
  role: UserProfile['role']
  created_at: string
}
export interface ClubRow {
  id: string
  slug: string
  name: string
  tagline: string
  category: Club['category']
  domain: string
  description: string
  logo_code: string
  accent_color: string
  founded_year: number
  activities: string[] | null
  meeting_schedule: string | null
  contact_email: string | null
}
export interface ClubMemberRow {
  club_id: string
  user_id: string
  member_role: string
  is_core_team: boolean
}
export interface EventRow {
  id: string
  club_id: string | null
  title: string
  description: string
  category: CampusEvent['category']
  event_date: string
  venue: string
  is_past: boolean
}
export interface EventRsvpRow {
  event_id: string
  user_id: string
}
export interface IdeaRow {
  id: string
  author_id: string
  club_id: string | null
  title: string
  description: string
  category: Idea['category']
  tags: string[] | null
  status: Idea['status']
  expected_impact: string | null
  created_at: string
  updated_at: string
}
export interface ProjectRow {
  id: string
  owner_id: string
  club_id: string | null
  title: string
  description: string
  domain: Project['domain']
  technologies: string[] | null
  required_skills: string[] | null
  team_size: number
  open_roles: string[] | null
  recruitment_status: Project['recruitmentStatus']
  timeline: string | null
  repo_url: string | null
  created_at: string
  updated_at: string
}
export interface ProjectMemberRow {
  project_id: string
  user_id: string
  role_title: string
  joined_at: string
}
export interface JoinRequestRow {
  id: string
  project_id: string
  applicant_id: string
  desired_role: string
  pitch: string
  portfolio_url: string | null
  status: ProjectJoinRequest['status']
  created_at: string
}
export interface ExperienceRow {
  id: string
  author_id: string
  club_id: string | null
  event_name: string
  organizer: string
  event_category: EventExperience['eventCategory']
  event_date: string
  title: string
  detailed_experience: string
  what_learned: string
  preparation_tips: string
  what_went_well: string
  what_could_improve: string
  advice_for_future: string
  attachments: ExperienceAttachment[] | null
  tags: string[] | null
  created_at: string
}
export interface DiscussionRow {
  id: string
  author_id: string
  club_id: string | null
  title: string
  body: string
  category: Discussion['category']
  tags: string[] | null
  is_resolved: boolean
  created_at: string
  updated_at: string
}
export interface CommentRow {
  id: string
  author_id: string
  target_type: PostType
  target_id: string
  parent_id: string | null
  body: string
  created_at: string
}
export interface BookmarkRow {
  id: string
  user_id: string
  target_type: PostType
  target_id: string
  created_at: string
}
export interface ClubApplicationRow {
  id: string
  club_id: string
  student_id: string
  student_name: string
  student_roll_id: string
  email: string
  department: string
  academic_year: string
  motivation: string
  skills_to_contribute: string
  interests: string
  previous_experience: string | null
  additional_info: string | null
  status: ClubApplication['status']
  interview: ClubInterviewDetails | null
  final_outcome: ClubApplication['finalOutcome'] | null
  result_published: boolean
  membership_confirmed: boolean
  membership_declined: boolean
  admin_remarks: string | null
  created_at: string
  updated_at: string
}
export interface NotificationRow {
  id: string
  user_id: string
  title: string
  message: string
  link: string
  type: NotificationItem['type']
  is_read: boolean
  created_at: string
}

/** Columns that exist for everyone. The `email` column is private and never selected. */
export const PROFILE_COLUMNS =
  'id, full_name, avatar_url, department, academic_year, bio, skills, interests, role, created_at'

// ---------------------------------------------------------------------------
// Row -> app model
// ---------------------------------------------------------------------------
export function profileFromRow(row: ProfileRow, clubIds: string[], email = ''): UserProfile {
  return {
    id: row.id,
    email,
    fullName: row.full_name,
    avatarUrl: row.avatar_url ?? undefined,
    department: row.department,
    academicYear: row.academic_year,
    bio: row.bio ?? '',
    skills: row.skills ?? [],
    interests: row.interests ?? [],
    clubIds,
    role: row.role,
    joinedAt: row.created_at,
  }
}

export function clubFromRow(row: ClubRow, members: ClubMemberRow[]): Club {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    category: row.category,
    domain: row.domain,
    description: row.description,
    logoCode: row.logo_code,
    accentColor: row.accent_color,
    foundedYear: row.founded_year,
    meetingSchedule: row.meeting_schedule ?? '',
    contactEmail: row.contact_email ?? '',
    coreTeam: members.filter((m) => m.is_core_team).map((m) => ({ userId: m.user_id, role: m.member_role })),
    memberIds: members.map((m) => m.user_id),
    activities: row.activities ?? [],
  }
}

export function eventFromRow(row: EventRow, rsvps: EventRsvpRow[]): CampusEvent {
  return {
    id: row.id,
    clubId: row.club_id ?? '',
    title: row.title,
    description: row.description,
    category: row.category,
    eventDate: row.event_date,
    venue: row.venue,
    isPast: row.is_past,
    rsvpUserIds: rsvps.map((r) => r.user_id),
  }
}

export function ideaFromRow(row: IdeaRow, upvoterIds: string[]): Idea {
  return {
    id: row.id,
    authorId: row.author_id,
    clubId: row.club_id ?? undefined,
    title: row.title,
    description: row.description,
    category: row.category,
    tags: row.tags ?? [],
    status: row.status,
    expectedImpact: row.expected_impact ?? undefined,
    upvoterIds,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function projectFromRow(row: ProjectRow, members: ProjectMemberRow[], upvoterIds: string[]): Project {
  const mappedMembers: ProjectMember[] = members.map((m) => ({
    userId: m.user_id,
    roleTitle: m.role_title,
    joinedAt: m.joined_at,
  }))
  return {
    id: row.id,
    ownerId: row.owner_id,
    clubId: row.club_id ?? undefined,
    title: row.title,
    description: row.description,
    domain: row.domain,
    technologies: row.technologies ?? [],
    requiredSkills: row.required_skills ?? [],
    teamSize: row.team_size,
    availablePositions: Math.max(0, row.team_size - mappedMembers.length),
    openRoles: row.open_roles ?? [],
    recruitmentStatus: row.recruitment_status,
    timeline: row.timeline ?? '',
    repoUrl: row.repo_url ?? undefined,
    members: mappedMembers,
    upvoterIds,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function joinRequestFromRow(row: JoinRequestRow): ProjectJoinRequest {
  return {
    id: row.id,
    projectId: row.project_id,
    applicantId: row.applicant_id,
    desiredRole: row.desired_role,
    pitch: row.pitch,
    portfolioUrl: row.portfolio_url ?? undefined,
    status: row.status,
    createdAt: row.created_at,
  }
}

export function experienceFromRow(row: ExperienceRow, upvoterIds: string[]): EventExperience {
  return {
    id: row.id,
    authorId: row.author_id,
    clubId: row.club_id ?? undefined,
    eventName: row.event_name,
    organizer: row.organizer,
    eventCategory: row.event_category,
    eventDate: row.event_date,
    title: row.title,
    detailedExperience: row.detailed_experience,
    whatLearned: row.what_learned,
    preparationTips: row.preparation_tips,
    whatWentWell: row.what_went_well,
    whatCouldImprove: row.what_could_improve,
    adviceForFuture: row.advice_for_future,
    attachments: row.attachments ?? [],
    tags: row.tags ?? [],
    upvoterIds,
    createdAt: row.created_at,
  }
}

export function discussionFromRow(row: DiscussionRow, upvoterIds: string[]): Discussion {
  return {
    id: row.id,
    authorId: row.author_id,
    clubId: row.club_id ?? undefined,
    title: row.title,
    body: row.body,
    category: row.category,
    tags: row.tags ?? [],
    isResolved: row.is_resolved,
    upvoterIds,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function commentFromRow(row: CommentRow, upvoterIds: string[]): Comment {
  return {
    id: row.id,
    authorId: row.author_id,
    targetType: row.target_type,
    targetId: row.target_id,
    parentId: row.parent_id ?? undefined,
    body: row.body,
    upvoterIds,
    createdAt: row.created_at,
  }
}

export function bookmarkFromRow(row: BookmarkRow): Bookmark {
  return {
    id: row.id,
    userId: row.user_id,
    targetType: row.target_type,
    targetId: row.target_id,
    createdAt: row.created_at,
  }
}

export function applicationFromRow(row: ClubApplicationRow): ClubApplication {
  return {
    id: row.id,
    clubId: row.club_id,
    studentId: row.student_id,
    studentName: row.student_name,
    studentRollId: row.student_roll_id,
    email: row.email,
    department: row.department,
    academicYear: row.academic_year,
    motivation: row.motivation,
    skillsToContribute: row.skills_to_contribute,
    interests: row.interests,
    previousExperience: row.previous_experience ?? undefined,
    additionalInfo: row.additional_info ?? undefined,
    status: row.status,
    interview: row.interview ?? undefined,
    finalOutcome: row.final_outcome ?? undefined,
    resultPublished: row.result_published,
    membershipConfirmed: row.membership_confirmed,
    membershipDeclined: row.membership_declined || undefined,
    adminRemarks: row.admin_remarks ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function notificationFromRow(row: NotificationRow): NotificationItem {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    message: row.message,
    link: row.link,
    type: row.type,
    isRead: row.is_read,
    createdAt: row.created_at,
  }
}

// ---------------------------------------------------------------------------
// App model -> row (only writable columns; server owns timestamps)
// ---------------------------------------------------------------------------
export function profileToRow(u: UserProfile) {
  return {
    full_name: u.fullName,
    avatar_url: u.avatarUrl ?? null,
    department: u.department,
    academic_year: u.academicYear,
    bio: u.bio,
    skills: u.skills,
    interests: u.interests,
  }
}

export function ideaToRow(i: Idea) {
  return {
    id: i.id,
    author_id: i.authorId,
    club_id: i.clubId ?? null,
    title: i.title,
    description: i.description,
    category: i.category,
    tags: i.tags,
    status: i.status,
    expected_impact: i.expectedImpact ?? null,
  }
}

export function projectToRow(p: Project) {
  return {
    id: p.id,
    owner_id: p.ownerId,
    club_id: p.clubId ?? null,
    title: p.title,
    description: p.description,
    domain: p.domain,
    technologies: p.technologies,
    required_skills: p.requiredSkills,
    team_size: Math.min(20, Math.max(2, p.teamSize)),
    open_roles: p.openRoles,
    recruitment_status: p.recruitmentStatus,
    timeline: p.timeline,
    repo_url: p.repoUrl ?? null,
  }
}

export function joinRequestToRow(r: ProjectJoinRequest) {
  return {
    id: r.id,
    project_id: r.projectId,
    applicant_id: r.applicantId,
    desired_role: r.desiredRole,
    pitch: r.pitch,
    portfolio_url: r.portfolioUrl ?? null,
  }
}

export function experienceToRow(e: EventExperience, attachments: ExperienceAttachment[] = e.attachments) {
  return {
    id: e.id,
    author_id: e.authorId,
    club_id: e.clubId ?? null,
    event_name: e.eventName,
    organizer: e.organizer,
    event_category: e.eventCategory,
    event_date: e.eventDate.slice(0, 10),
    title: e.title,
    detailed_experience: e.detailedExperience,
    what_learned: e.whatLearned,
    preparation_tips: e.preparationTips,
    what_went_well: e.whatWentWell,
    what_could_improve: e.whatCouldImprove,
    advice_for_future: e.adviceForFuture,
    attachments,
    tags: e.tags,
  }
}

export function discussionToRow(d: Discussion) {
  return {
    id: d.id,
    author_id: d.authorId,
    club_id: d.clubId ?? null,
    title: d.title,
    body: d.body,
    category: d.category,
    tags: d.tags,
    is_resolved: d.isResolved,
  }
}

export function commentToRow(c: Comment) {
  return {
    id: c.id,
    author_id: c.authorId,
    target_type: c.targetType,
    target_id: c.targetId,
    parent_id: c.parentId ?? null,
    body: c.body,
  }
}

export function applicationToRow(a: ClubApplication) {
  return {
    id: a.id,
    club_id: a.clubId,
    student_id: a.studentId,
    student_name: a.studentName,
    student_roll_id: a.studentRollId,
    email: a.email,
    department: a.department,
    academic_year: a.academicYear,
    motivation: a.motivation,
    skills_to_contribute: a.skillsToContribute,
    interests: a.interests,
    previous_experience: a.previousExperience ?? null,
    additional_info: a.additionalInfo ?? null,
    status: a.status,
    interview: a.interview ?? null,
    final_outcome: a.finalOutcome ?? null,
    result_published: a.resultPublished,
    membership_confirmed: a.membershipConfirmed,
    membership_declined: a.membershipDeclined ?? false,
    admin_remarks: a.adminRemarks ?? null,
  }
}
