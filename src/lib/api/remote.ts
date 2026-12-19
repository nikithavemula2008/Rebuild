import type { SupabaseClient } from '@supabase/supabase-js'
import type { PostType } from '@/types/campus'
import { diffById, diffIds, groupBy, groupVotes, rowChanged } from './diff'
import {
  PROFILE_COLUMNS,
  applicationFromRow,
  applicationToRow,
  bookmarkFromRow,
  clubFromRow,
  commentFromRow,
  commentToRow,
  discussionFromRow,
  discussionToRow,
  eventFromRow,
  experienceFromRow,
  experienceToRow,
  ideaFromRow,
  ideaToRow,
  joinRequestFromRow,
  joinRequestToRow,
  notificationFromRow,
  profileFromRow,
  profileToRow,
  projectFromRow,
  projectToRow,
  type BookmarkRow,
  type ClubApplicationRow,
  type ClubMemberRow,
  type ClubRow,
  type CommentRow,
  type DiscussionRow,
  type EventRow,
  type EventRsvpRow,
  type ExperienceRow,
  type IdeaRow,
  type JoinRequestRow,
  type NotificationRow,
  type ProfileRow,
  type ProjectMemberRow,
  type ProjectRow,
} from './mappers'
import { isDataUrl, resolveAttachments, uploadDataUrl, AVATAR_BUCKET } from './storage'
import type { CampusData } from './types'

/** Newest rows loaded per table. Older posts need paging, which the UI does not do yet. */
export const PAGE_LIMIT = 500
const VOTE_LIMIT = 10000

type Result<T> = { data: T | null; error: { message: string } | null }

function rows<T>(res: Result<T[]>, label: string): T[] {
  if (res.error) throw new Error(`${label}: ${res.error.message}`)
  return res.data ?? []
}

// ---------------------------------------------------------------------------
// Load
// ---------------------------------------------------------------------------
export async function loadRemoteData(
  client: SupabaseClient,
  me: { id: string; email: string } | null,
): Promise<CampusData> {
  const newest = { ascending: false }
  const [
    profiles, clubs, clubMembers, events, rsvps, ideas, projects, projectMembers, joinRequests,
    experiences, discussions, comments, votes, bookmarks, applications, notifications,
  ] = await Promise.all([
    client.from('profiles').select(PROFILE_COLUMNS).limit(2000),
    client.from('clubs').select('*').limit(PAGE_LIMIT),
    client.from('club_members').select('club_id, user_id, member_role, is_core_team').limit(VOTE_LIMIT),
    client.from('events').select('*').order('event_date', newest).limit(PAGE_LIMIT),
    client.from('event_rsvps').select('event_id, user_id').limit(VOTE_LIMIT),
    client.from('ideas').select('*').order('created_at', newest).limit(PAGE_LIMIT),
    client.from('projects').select('*').order('created_at', newest).limit(PAGE_LIMIT),
    client.from('project_members').select('project_id, user_id, role_title, joined_at').limit(VOTE_LIMIT),
    client.from('project_join_requests').select('*').order('created_at', newest).limit(PAGE_LIMIT),
    client.from('event_experiences').select('*').order('created_at', newest).limit(PAGE_LIMIT),
    client.from('discussions').select('*').order('created_at', newest).limit(PAGE_LIMIT),
    client.from('comments').select('*').order('created_at', { ascending: true }).limit(VOTE_LIMIT),
    client.from('votes').select('target_type, target_id, user_id').limit(VOTE_LIMIT),
    client.from('bookmarks').select('*').order('created_at', newest).limit(PAGE_LIMIT),
    client.from('club_applications').select('*').order('created_at', newest).limit(PAGE_LIMIT),
    client.from('notifications').select('*').order('created_at', newest).limit(100),
  ])

  const memberRows = rows<ClubMemberRow>(clubMembers as Result<ClubMemberRow[]>, 'club_members')
  const membersByClub = groupBy(memberRows, (m) => m.club_id)
  const clubsByUser = groupBy(memberRows, (m) => m.user_id)
  const voteMap = groupVotes(rows(votes as Result<Array<{ target_type: string; target_id: string; user_id: string }>>, 'votes'))
  const votesFor = (type: string, id: string) => voteMap.get(`${type}:${id}`) ?? []
  const rsvpsByEvent = groupBy(rows<EventRsvpRow>(rsvps as Result<EventRsvpRow[]>, 'event_rsvps'), (r) => r.event_id)
  const projectMembersBy = groupBy(
    rows<ProjectMemberRow>(projectMembers as Result<ProjectMemberRow[]>, 'project_members'),
    (m) => m.project_id,
  )

  return {
    users: rows<ProfileRow>(profiles as Result<ProfileRow[]>, 'profiles').map((row) =>
      profileFromRow(row, (clubsByUser.get(row.id) ?? []).map((m) => m.club_id), me?.id === row.id ? me.email : ''),
    ),
    clubs: rows<ClubRow>(clubs as Result<ClubRow[]>, 'clubs').map((row) => clubFromRow(row, membersByClub.get(row.id) ?? [])),
    events: rows<EventRow>(events as Result<EventRow[]>, 'events').map((row) => eventFromRow(row, rsvpsByEvent.get(row.id) ?? [])),
    ideas: rows<IdeaRow>(ideas as Result<IdeaRow[]>, 'ideas').map((row) => ideaFromRow(row, votesFor('idea', row.id))),
    projects: rows<ProjectRow>(projects as Result<ProjectRow[]>, 'projects').map((row) =>
      projectFromRow(row, projectMembersBy.get(row.id) ?? [], votesFor('project', row.id)),
    ),
    joinRequests: rows<JoinRequestRow>(joinRequests as Result<JoinRequestRow[]>, 'project_join_requests').map(joinRequestFromRow),
    experiences: rows<ExperienceRow>(experiences as Result<ExperienceRow[]>, 'event_experiences').map((row) =>
      experienceFromRow(row, votesFor('experience', row.id)),
    ),
    discussions: rows<DiscussionRow>(discussions as Result<DiscussionRow[]>, 'discussions').map((row) =>
      discussionFromRow(row, votesFor('discussion', row.id)),
    ),
    comments: rows<CommentRow>(comments as Result<CommentRow[]>, 'comments').map((row) =>
      commentFromRow(row, votesFor('comment', row.id)),
    ),
    bookmarks: rows<BookmarkRow>(bookmarks as Result<BookmarkRow[]>, 'bookmarks').map(bookmarkFromRow),
    clubApplications: rows<ClubApplicationRow>(applications as Result<ClubApplicationRow[]>, 'club_applications').map(applicationFromRow),
    notifications: rows<NotificationRow>(notifications as Result<NotificationRow[]>, 'notifications').map(notificationFromRow),
  }
}

// ---------------------------------------------------------------------------
// Push (diff previous in-memory state against the next one and write the changes)
// ---------------------------------------------------------------------------
type Op = () => PromiseLike<{ error: { message: string } | null }>

/** Builds the ordered list of writes needed to turn `prev` into `next` for the signed-in user. */
export function planChanges(client: SupabaseClient, prev: CampusData, next: CampusData, userId: string): Op[] {
  const ops: Op[] = []

  /** A user can only vote as themselves; other people's votes arrive via loadRemoteData. */
  const voteOps = (type: PostType | 'comment', id: string, before: string[], after: string[]) => {
    const { added, removed } = diffIds(before, after)
    if (added.includes(userId)) {
      ops.push(() => client.from('votes').insert({ user_id: userId, target_type: type, target_id: id }))
    }
    if (removed.includes(userId)) {
      ops.push(() =>
        client.from('votes').delete().eq('user_id', userId).eq('target_type', type).eq('target_id', id),
      )
    }
  }

  // Profile (own only)
  const meBefore = prev.users.find((u) => u.id === userId)
  const meAfter = next.users.find((u) => u.id === userId)
  if (meBefore && meAfter && meBefore !== meAfter && rowChanged(profileToRow(meBefore), profileToRow(meAfter))) {
    ops.push(async () => {
      const row = profileToRow(meAfter)
      if (isDataUrl(row.avatar_url)) {
        row.avatar_url = await uploadDataUrl(client, AVATAR_BUCKET, userId, row.avatar_url)
      }
      return client.from('profiles').update(row).eq('id', userId)
    })
  }

  // Club membership (own only)
  for (const club of next.clubs) {
    const before = prev.clubs.find((c) => c.id === club.id)
    if (!before) continue
    const { added, removed } = diffIds(before.memberIds, club.memberIds)
    if (added.includes(userId)) {
      ops.push(() => client.from('club_members').insert({ club_id: club.id, user_id: userId }))
    }
    if (removed.includes(userId)) {
      ops.push(() => client.from('club_members').delete().eq('club_id', club.id).eq('user_id', userId))
    }
  }

  // Event RSVPs (own only)
  for (const event of next.events) {
    const before = prev.events.find((e) => e.id === event.id)
    if (!before) continue
    const { added, removed } = diffIds(before.rsvpUserIds, event.rsvpUserIds)
    if (added.includes(userId)) {
      ops.push(() => client.from('event_rsvps').insert({ event_id: event.id, user_id: userId }))
    }
    if (removed.includes(userId)) {
      ops.push(() => client.from('event_rsvps').delete().eq('event_id', event.id).eq('user_id', userId))
    }
  }

  // Ideas
  const ideas = diffById(prev.ideas, next.ideas)
  for (const idea of ideas.added) {
    ops.push(() => client.from('ideas').insert(ideaToRow(idea)))
    voteOps('idea', idea.id, [], idea.upvoterIds)
  }
  for (const { prev: before, next: after } of ideas.changed) {
    if (rowChanged(ideaToRow(before), ideaToRow(after))) {
      const { id: _id, author_id: _author, ...fields } = ideaToRow(after)
      ops.push(() => client.from('ideas').update(fields).eq('id', after.id))
    }
    voteOps('idea', after.id, before.upvoterIds, after.upvoterIds)
  }
  for (const idea of ideas.removed) ops.push(() => client.from('ideas').delete().eq('id', idea.id))

  // Projects (+ members)
  const projects = diffById(prev.projects, next.projects)
  for (const project of projects.added) {
    ops.push(() => client.from('projects').insert(projectToRow(project)))
    for (const m of project.members) {
      ops.push(() =>
        client.from('project_members').insert({ project_id: project.id, user_id: m.userId, role_title: m.roleTitle }),
      )
    }
    voteOps('project', project.id, [], project.upvoterIds)
  }
  for (const { prev: before, next: after } of projects.changed) {
    if (rowChanged(projectToRow(before), projectToRow(after))) {
      const { id: _id, owner_id: _owner, ...fields } = projectToRow(after)
      ops.push(() => client.from('projects').update(fields).eq('id', after.id))
    }
    const members = diffIds(before.members.map((m) => m.userId), after.members.map((m) => m.userId))
    for (const uid of members.added) {
      const m = after.members.find((x) => x.userId === uid)
      if (!m) continue
      ops.push(() =>
        client.from('project_members').insert({ project_id: after.id, user_id: uid, role_title: m.roleTitle }),
      )
    }
    for (const uid of members.removed) {
      ops.push(() => client.from('project_members').delete().eq('project_id', after.id).eq('user_id', uid))
    }
    voteOps('project', after.id, before.upvoterIds, after.upvoterIds)
  }
  for (const project of projects.removed) ops.push(() => client.from('projects').delete().eq('id', project.id))

  // Join requests
  const requests = diffById(prev.joinRequests, next.joinRequests)
  for (const req of requests.added) {
    if (req.applicantId !== userId) continue
    ops.push(() => client.from('project_join_requests').insert(joinRequestToRow(req)))
  }
  for (const { prev: before, next: after } of requests.changed) {
    if (before.status !== after.status) {
      ops.push(() =>
        client
          .from('project_join_requests')
          .update({ status: after.status, reviewed_at: new Date().toISOString() })
          .eq('id', after.id),
      )
    }
  }

  // Experiences (attachments are moved to Storage before the row is written)
  const experiences = diffById(prev.experiences, next.experiences)
  for (const exp of experiences.added) {
    ops.push(async () =>
      client.from('event_experiences').insert(experienceToRow(exp, await resolveAttachments(client, userId, exp.attachments))),
    )
    voteOps('experience', exp.id, [], exp.upvoterIds)
  }
  for (const { prev: before, next: after } of experiences.changed) {
    if (rowChanged(experienceToRow(before), experienceToRow(after))) {
      ops.push(async () => {
        const { id: _id, author_id: _author, ...fields } = experienceToRow(
          after,
          await resolveAttachments(client, userId, after.attachments),
        )
        return client.from('event_experiences').update(fields).eq('id', after.id)
      })
    }
    voteOps('experience', after.id, before.upvoterIds, after.upvoterIds)
  }
  for (const exp of experiences.removed) ops.push(() => client.from('event_experiences').delete().eq('id', exp.id))

  // Discussions
  const discussions = diffById(prev.discussions, next.discussions)
  for (const d of discussions.added) {
    ops.push(() => client.from('discussions').insert(discussionToRow(d)))
    voteOps('discussion', d.id, [], d.upvoterIds)
  }
  for (const { prev: before, next: after } of discussions.changed) {
    if (rowChanged(discussionToRow(before), discussionToRow(after))) {
      const { id: _id, author_id: _author, ...fields } = discussionToRow(after)
      ops.push(() => client.from('discussions').update(fields).eq('id', after.id))
    }
    voteOps('discussion', after.id, before.upvoterIds, after.upvoterIds)
  }
  for (const d of discussions.removed) ops.push(() => client.from('discussions').delete().eq('id', d.id))

  // Comments (inserted after the posts they belong to; parents before replies)
  const comments = diffById(prev.comments, next.comments)
  const byParentDepth = [...comments.added].sort((a, b) => Number(!!a.parentId) - Number(!!b.parentId))
  for (const c of byParentDepth) {
    ops.push(() => client.from('comments').insert(commentToRow(c)))
    voteOps('comment', c.id, [], c.upvoterIds)
  }
  for (const { prev: before, next: after } of comments.changed) {
    voteOps('comment', after.id, before.upvoterIds, after.upvoterIds)
  }
  for (const c of comments.removed) ops.push(() => client.from('comments').delete().eq('id', c.id))

  // Bookmarks
  const bookmarks = diffById(prev.bookmarks, next.bookmarks)
  for (const b of bookmarks.added) {
    if (b.userId !== userId) continue
    ops.push(() =>
      client.from('bookmarks').insert({ id: b.id, user_id: userId, target_type: b.targetType, target_id: b.targetId }),
    )
  }
  for (const b of bookmarks.removed) ops.push(() => client.from('bookmarks').delete().eq('id', b.id))

  // Club applications
  const applications = diffById(prev.clubApplications, next.clubApplications)
  for (const app of applications.added) {
    if (app.studentId !== userId) continue
    ops.push(() => client.from('club_applications').insert(applicationToRow(app)))
  }
  for (const { prev: before, next: after } of applications.changed) {
    if (rowChanged(applicationToRow(before), applicationToRow(after))) {
      const { id: _id, club_id: _club, student_id: _student, ...fields } = applicationToRow(after)
      ops.push(() => client.from('club_applications').update(fields).eq('id', after.id))
    }
  }

  // Notifications: the database creates them; the client may only mark its own as read.
  for (const { prev: before, next: after } of diffById(prev.notifications, next.notifications).changed) {
    if (before.isRead !== after.isRead && after.userId === userId) {
      ops.push(() => client.from('notifications').update({ is_read: after.isRead }).eq('id', after.id))
    }
  }

  return ops
}

/** Runs the writes one after another and stops at the first error. */
export async function pushChanges(client: SupabaseClient, prev: CampusData, next: CampusData, userId: string) {
  for (const op of planChanges(client, prev, next, userId)) {
    const { error } = await op()
    if (error) throw new Error(error.message)
  }
}
