/**
 * Supabase data layer.
 *
 * - loadRemoteState() reads every table and maps rows into the same shapes the
 *   demo (localStorage) mode uses, so pages don't need to know where data came from.
 * - The write helpers below are called by CampusContext after it updates local
 *   state, so the UI stays instant. If a write fails, the context reloads from
 *   the database and shows an error toast.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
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

type Row = Record<string, unknown>
type VoteTarget = PostType | 'comment'

export interface RemoteState {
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

const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback)
const optStr = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined)
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
const num = (v: unknown, fallback = 0): number => (typeof v === 'number' ? v : fallback)

function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const item of items) {
    const k = key(item)
    const list = map.get(k)
    if (list) list.push(item)
    else map.set(k, [item])
  }
  return map
}

// ───────────────────────── Row → app type mappers ─────────────────────────

export function mapProfile(row: Row, clubIds: string[]): UserProfile {
  const role = str(row.role, 'student')
  return {
    id: str(row.id),
    email: str(row.email),
    fullName: str(row.full_name, 'Campus Student'),
    avatarUrl: optStr(row.avatar_url),
    department: str(row.department),
    academicYear: str(row.academic_year),
    bio: str(row.bio),
    skills: strArr(row.skills),
    interests: strArr(row.interests),
    clubIds,
    role: role === 'club_lead' || role === 'admin' ? role : 'student',
    joinedAt: str(row.created_at),
  }
}

export function mapClub(row: Row, members: Row[]): Club {
  return {
    id: str(row.id),
    slug: str(row.slug),
    name: str(row.name),
    tagline: str(row.tagline),
    category: str(row.category) as Club['category'],
    domain: str(row.domain),
    description: str(row.description),
    logoCode: str(row.logo_code),
    accentColor: str(row.accent_color, '#FFD54F'),
    foundedYear: num(row.founded_year, 2020),
    meetingSchedule: str(row.meeting_schedule),
    contactEmail: str(row.contact_email),
    coreTeam: members
      .filter((m) => m.is_core_team === true)
      .map((m) => ({ userId: str(m.user_id), role: str(m.member_role, 'Core Team') })),
    memberIds: members.map((m) => str(m.user_id)),
    activities: strArr(row.activities),
  }
}

export function mapIdea(row: Row, upvoterIds: string[]): Idea {
  return {
    id: str(row.id),
    authorId: str(row.author_id),
    clubId: optStr(row.club_id),
    title: str(row.title),
    description: str(row.description),
    category: str(row.category) as Idea['category'],
    tags: strArr(row.tags),
    status: str(row.status, 'Proposed') as Idea['status'],
    expectedImpact: optStr(row.expected_impact),
    upvoterIds,
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  }
}

export function mapProject(row: Row, members: Row[], upvoterIds: string[]): Project {
  return {
    id: str(row.id),
    ownerId: str(row.owner_id),
    clubId: optStr(row.club_id),
    title: str(row.title),
    description: str(row.description),
    domain: str(row.domain) as Project['domain'],
    technologies: strArr(row.technologies),
    requiredSkills: strArr(row.required_skills),
    teamSize: num(row.team_size, 2),
    availablePositions: num(row.available_positions),
    openRoles: strArr(row.open_roles),
    recruitmentStatus: str(row.recruitment_status, 'Recruiting') as Project['recruitmentStatus'],
    timeline: str(row.timeline),
    repoUrl: optStr(row.repo_url),
    members: members.map((m) => ({
      userId: str(m.user_id),
      roleTitle: str(m.role_title, 'Contributor'),
      joinedAt: str(m.joined_at),
    })),
    upvoterIds,
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  }
}

export function mapJoinRequest(row: Row): ProjectJoinRequest {
  return {
    id: str(row.id),
    projectId: str(row.project_id),
    applicantId: str(row.applicant_id),
    desiredRole: str(row.desired_role),
    pitch: str(row.pitch),
    portfolioUrl: optStr(row.portfolio_url),
    status: str(row.status, 'Pending') as ProjectJoinRequest['status'],
    createdAt: str(row.created_at),
  }
}

export function mapExperience(row: Row, upvoterIds: string[]): EventExperience {
  return {
    id: str(row.id),
    authorId: str(row.author_id),
    clubId: optStr(row.club_id),
    eventName: str(row.event_name),
    organizer: str(row.organizer),
    eventCategory: str(row.event_category) as EventExperience['eventCategory'],
    eventDate: str(row.event_date),
    title: str(row.title),
    detailedExperience: str(row.detailed_experience),
    whatLearned: str(row.what_learned),
    preparationTips: str(row.preparation_tips),
    whatWentWell: str(row.what_went_well),
    whatCouldImprove: str(row.what_could_improve),
    adviceForFuture: str(row.advice_for_future),
    attachments: Array.isArray(row.attachments) ? (row.attachments as EventExperience['attachments']) : [],
    tags: strArr(row.tags),
    upvoterIds,
    createdAt: str(row.created_at),
  }
}

export function mapDiscussion(row: Row, upvoterIds: string[]): Discussion {
  return {
    id: str(row.id),
    authorId: str(row.author_id),
    clubId: optStr(row.club_id),
    title: str(row.title),
    body: str(row.body),
    category: str(row.category) as Discussion['category'],
    tags: strArr(row.tags),
    isResolved: row.is_resolved === true,
    upvoterIds,
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  }
}

export function mapComment(row: Row, upvoterIds: string[]): Comment {
  return {
    id: str(row.id),
    authorId: str(row.author_id),
    targetType: str(row.target_type) as PostType,
    targetId: str(row.target_id),
    parentId: optStr(row.parent_id),
    body: str(row.body),
    upvoterIds,
    createdAt: str(row.created_at),
  }
}

export function mapEvent(row: Row, rsvpUserIds: string[], now = Date.now()): CampusEvent {
  const eventDate = str(row.event_date)
  return {
    id: str(row.id),
    clubId: str(row.club_id),
    title: str(row.title),
    description: str(row.description),
    category: str(row.category) as CampusEvent['category'],
    eventDate,
    venue: str(row.venue),
    isPast: new Date(eventDate).getTime() < now,
    rsvpUserIds,
  }
}

export function mapClubApplication(row: Row): ClubApplication {
  return {
    id: str(row.id),
    clubId: str(row.club_id),
    studentId: str(row.student_id),
    studentName: str(row.student_name),
    studentRollId: str(row.student_roll_id),
    email: str(row.email),
    department: str(row.department),
    academicYear: str(row.academic_year),
    motivation: str(row.motivation),
    skillsToContribute: str(row.skills_to_contribute),
    interests: str(row.interests),
    previousExperience: optStr(row.previous_experience),
    additionalInfo: optStr(row.additional_info),
    status: str(row.status, 'Pending Review') as ClubApplication['status'],
    interview: (row.interview as ClubApplication['interview']) ?? undefined,
    finalOutcome: (optStr(row.final_outcome) as ClubApplication['finalOutcome']) ?? undefined,
    resultPublished: row.result_published === true,
    membershipConfirmed: row.membership_confirmed === true,
    membershipDeclined: row.membership_declined === true,
    adminRemarks: optStr(row.admin_remarks),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  }
}

export function mapNotification(row: Row): NotificationItem {
  return {
    id: str(row.id),
    userId: str(row.user_id),
    title: str(row.title),
    message: str(row.message),
    link: str(row.link, '/'),
    type: str(row.type, 'club') as NotificationItem['type'],
    isRead: row.is_read === true,
    createdAt: str(row.created_at),
  }
}

// ───────────────────────── Load ─────────────────────────

async function selectAll(client: SupabaseClient, table: string, order?: string): Promise<Row[]> {
  let query = client.from(table).select('*')
  if (order) query = query.order(order, { ascending: false })
  const { data, error } = await query.limit(5000)
  if (error) throw new Error(`${table}: ${error.message}`)
  return (data ?? []) as Row[]
}

/** Reads all community data. Private tables only return the signed-in user's rows (RLS). */
export async function loadRemoteState(client: SupabaseClient): Promise<RemoteState> {
  const [
    profiles,
    clubs,
    clubMembers,
    events,
    rsvps,
    ideas,
    projects,
    projectMembers,
    joinRequests,
    experiences,
    discussions,
    comments,
    votes,
    bookmarks,
    clubApplications,
    notifications,
  ] = await Promise.all([
    selectAll(client, 'profiles'),
    selectAll(client, 'clubs'),
    selectAll(client, 'club_members'),
    selectAll(client, 'events'),
    selectAll(client, 'event_rsvps'),
    selectAll(client, 'ideas', 'created_at'),
    selectAll(client, 'projects', 'created_at'),
    selectAll(client, 'project_members'),
    selectAll(client, 'project_join_requests', 'created_at'),
    selectAll(client, 'event_experiences', 'created_at'),
    selectAll(client, 'discussions', 'created_at'),
    selectAll(client, 'comments'),
    selectAll(client, 'post_votes'),
    selectAll(client, 'bookmarks', 'created_at'),
    selectAll(client, 'club_applications', 'created_at'),
    selectAll(client, 'notifications', 'created_at'),
  ])

  const votesByTarget = groupBy(votes, (v) => `${str(v.target_type)}:${str(v.target_id)}`)
  const votersOf = (type: VoteTarget, id: unknown) =>
    (votesByTarget.get(`${type}:${str(id)}`) ?? []).map((v) => str(v.user_id))
  const membersByClub = groupBy(clubMembers, (m) => str(m.club_id))
  const clubsByUser = groupBy(clubMembers, (m) => str(m.user_id))
  const membersByProject = groupBy(projectMembers, (m) => str(m.project_id))
  const rsvpsByEvent = groupBy(rsvps, (r) => str(r.event_id))

  return {
    users: profiles.map((p) => mapProfile(p, (clubsByUser.get(str(p.id)) ?? []).map((m) => str(m.club_id)))),
    clubs: clubs.map((c) => mapClub(c, membersByClub.get(str(c.id)) ?? [])),
    ideas: ideas.map((i) => mapIdea(i, votersOf('idea', i.id))),
    projects: projects.map((p) => mapProject(p, membersByProject.get(str(p.id)) ?? [], votersOf('project', p.id))),
    joinRequests: joinRequests.map(mapJoinRequest),
    experiences: experiences.map((e) => mapExperience(e, votersOf('experience', e.id))),
    discussions: discussions.map((d) => mapDiscussion(d, votersOf('discussion', d.id))),
    comments: comments.map((c) => mapComment(c, votersOf('comment', c.id))),
    bookmarks: bookmarks.map((b) => ({
      id: str(b.id),
      userId: str(b.user_id),
      targetType: str(b.target_type) as PostType,
      targetId: str(b.target_id),
      createdAt: str(b.created_at),
    })),
    events: events.map((e) => mapEvent(e, (rsvpsByEvent.get(str(e.id)) ?? []).map((r) => str(r.user_id)))),
    clubApplications: clubApplications.map(mapClubApplication),
    notifications: notifications.map(mapNotification),
  }
}

// ───────────────────────── Writes ─────────────────────────

type Result = PromiseLike<{ error: { message: string } | null }>

async function check(result: Result): Promise<void> {
  const { error } = await result
  if (error) throw new Error(error.message)
}

export function createRemote(client: SupabaseClient) {
  return {
    updateProfile: (userId: string, u: Partial<UserProfile>) =>
      check(
        client
          .from('profiles')
          .update({
            ...(u.fullName !== undefined && { full_name: u.fullName }),
            ...(u.avatarUrl !== undefined && { avatar_url: u.avatarUrl || null }),
            ...(u.department !== undefined && { department: u.department }),
            ...(u.academicYear !== undefined && { academic_year: u.academicYear }),
            ...(u.bio !== undefined && { bio: u.bio }),
            ...(u.skills !== undefined && { skills: u.skills }),
            ...(u.interests !== undefined && { interests: u.interests }),
          })
          .eq('id', userId),
      ),

    setVote: (userId: string, targetType: VoteTarget, targetId: string, on: boolean) =>
      on
        ? check(client.from('post_votes').insert({ user_id: userId, target_type: targetType, target_id: targetId }))
        : check(
            client
              .from('post_votes')
              .delete()
              .match({ user_id: userId, target_type: targetType, target_id: targetId }),
          ),

    setBookmark: (b: Bookmark, on: boolean) =>
      on
        ? check(
            client.from('bookmarks').insert({
              id: b.id,
              user_id: b.userId,
              target_type: b.targetType,
              target_id: b.targetId,
            }),
          )
        : check(
            client
              .from('bookmarks')
              .delete()
              .match({ user_id: b.userId, target_type: b.targetType, target_id: b.targetId }),
          ),

    createIdea: (i: Idea) =>
      check(
        client.from('ideas').insert({
          id: i.id,
          author_id: i.authorId,
          club_id: i.clubId ?? null,
          title: i.title,
          description: i.description,
          category: i.category,
          tags: i.tags,
          expected_impact: i.expectedImpact ?? null,
        }),
      ),
    updateIdeaStatus: (id: string, status: Idea['status']) =>
      check(client.from('ideas').update({ status }).eq('id', id)),

    createProject: async (p: Project) => {
      await check(
        client.from('projects').insert({
          id: p.id,
          owner_id: p.ownerId,
          club_id: p.clubId ?? null,
          title: p.title,
          description: p.description,
          domain: p.domain,
          technologies: p.technologies,
          required_skills: p.requiredSkills,
          team_size: p.teamSize,
          available_positions: p.availablePositions,
          open_roles: p.openRoles,
          timeline: p.timeline,
          repo_url: p.repoUrl ?? null,
        }),
      )
      await check(
        client.from('project_members').insert(
          p.members.map((m) => ({ project_id: p.id, user_id: m.userId, role_title: m.roleTitle })),
        ),
      )
    },
    updateProject: (p: Project) =>
      check(
        client
          .from('projects')
          .update({
            recruitment_status: p.recruitmentStatus,
            available_positions: p.availablePositions,
            open_roles: p.openRoles,
          })
          .eq('id', p.id),
      ),
    addProjectMember: (projectId: string, userId: string, roleTitle: string) =>
      check(client.from('project_members').insert({ project_id: projectId, user_id: userId, role_title: roleTitle })),
    createJoinRequest: (r: ProjectJoinRequest) =>
      check(
        client.from('project_join_requests').insert({
          id: r.id,
          project_id: r.projectId,
          applicant_id: r.applicantId,
          desired_role: r.desiredRole,
          pitch: r.pitch,
          portfolio_url: r.portfolioUrl ?? null,
        }),
      ),
    setJoinRequestStatus: (id: string, status: ProjectJoinRequest['status']) =>
      check(
        client
          .from('project_join_requests')
          .update({ status, reviewed_at: new Date().toISOString() })
          .eq('id', id),
      ),

    createExperience: (e: EventExperience) =>
      check(
        client.from('event_experiences').insert({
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
          attachments: e.attachments,
          tags: e.tags,
        }),
      ),

    createDiscussion: (d: Discussion) =>
      check(
        client.from('discussions').insert({
          id: d.id,
          author_id: d.authorId,
          club_id: d.clubId ?? null,
          title: d.title,
          body: d.body,
          category: d.category,
          tags: d.tags,
        }),
      ),
    setDiscussionResolved: (id: string, isResolved: boolean) =>
      check(client.from('discussions').update({ is_resolved: isResolved }).eq('id', id)),

    deletePost: (type: PostType, id: string) => {
      const table = { idea: 'ideas', project: 'projects', experience: 'event_experiences', discussion: 'discussions' }[type]
      return check(client.from(table).delete().eq('id', id))
    },

    createComment: (c: Comment) =>
      check(
        client.from('comments').insert({
          id: c.id,
          author_id: c.authorId,
          target_type: c.targetType,
          target_id: c.targetId,
          parent_id: c.parentId ?? null,
          body: c.body,
        }),
      ),
    deleteComment: (id: string) => check(client.from('comments').delete().eq('id', id)),

    setClubMembership: (clubId: string, userId: string, on: boolean) =>
      on
        ? check(client.from('club_members').insert({ club_id: clubId, user_id: userId }))
        : check(client.from('club_members').delete().match({ club_id: clubId, user_id: userId })),
    setRsvp: (eventId: string, userId: string, on: boolean) =>
      on
        ? check(client.from('event_rsvps').insert({ event_id: eventId, user_id: userId }))
        : check(client.from('event_rsvps').delete().match({ event_id: eventId, user_id: userId })),

    createClubApplication: (a: ClubApplication) =>
      check(
        client.from('club_applications').insert({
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
        }),
      ),
    updateClubApplication: (a: ClubApplication) =>
      check(
        client
          .from('club_applications')
          .update({
            status: a.status,
            interview: a.interview ?? null,
            final_outcome: a.finalOutcome ?? null,
            result_published: a.resultPublished,
            membership_confirmed: a.membershipConfirmed,
            membership_declined: a.membershipDeclined ?? false,
            admin_remarks: a.adminRemarks ?? null,
          })
          .eq('id', a.id),
      ),
    respondToClubOffer: (a: ClubApplication) =>
      check(
        client
          .from('club_applications')
          .update({
            membership_confirmed: a.membershipConfirmed,
            membership_declined: a.membershipDeclined ?? false,
          })
          .eq('id', a.id),
      ),

    notify: (n: Pick<NotificationItem, 'userId' | 'title' | 'message' | 'link' | 'type'>) =>
      check(
        client.rpc('notify', {
          p_user_id: n.userId,
          p_title: n.title,
          p_message: n.message,
          p_link: n.link,
          p_type: n.type,
        }),
      ),
    createOwnNotification: (n: NotificationItem) =>
      check(
        client.from('notifications').insert({
          id: n.id,
          user_id: n.userId,
          title: n.title,
          message: n.message,
          link: n.link,
          type: n.type,
        }),
      ),
    markNotificationsRead: (userId: string, ids?: string[]) => {
      let query = client.from('notifications').update({ is_read: true }).eq('user_id', userId)
      if (ids) query = query.in('id', ids)
      return check(query)
    },
  }
}

export type Remote = ReturnType<typeof createRemote>
