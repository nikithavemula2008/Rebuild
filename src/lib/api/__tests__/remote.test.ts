import { describe, expect, it } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { planChanges } from '../remote'
import { ideaFromRow, ideaToRow, profileFromRow, projectFromRow, projectToRow } from '../mappers'
import { emptyCampusData, type CampusData } from '../types'
import type { Idea, Project } from '@/types/campus'

const ME = '11111111-1111-1111-1111-111111111111'
const OTHER = '22222222-2222-2222-2222-222222222222'

/** A fake client that records which table/operation each planned write hits. */
function recorder() {
  const calls: string[] = []
  const builder = (table: string) => {
    const chain = (op: string): Record<string, unknown> => {
      const result = { error: null } as { error: null } & Record<string, unknown>
      const fn = (..._args: unknown[]) => result
      Object.assign(result, { eq: (..._a: unknown[]) => result, then: undefined })
      calls.push(`${table}.${op}`)
      return Object.assign(fn, result)
    }
    return {
      insert: (_row: unknown) => chain('insert'),
      update: (_row: unknown) => chain('update'),
      delete: () => chain('delete'),
    }
  }
  const client = { from: (table: string) => builder(table) } as unknown as SupabaseClient
  return { client, calls }
}

async function run(prev: CampusData, next: CampusData) {
  const { client, calls } = recorder()
  for (const op of planChanges(client, prev, next, ME)) await op()
  return calls
}

const idea = (over: Partial<Idea> = {}): Idea => ({
  id: 'i1', authorId: ME, title: 't', description: 'd', category: 'Technical Clubs', tags: [],
  status: 'Proposed', upvoterIds: [], createdAt: '', updatedAt: '', ...over,
})

const project = (over: Partial<Project> = {}): Project => ({
  id: 'p1', ownerId: ME, title: 't', description: 'd', domain: 'Web Development', technologies: [],
  requiredSkills: [], teamSize: 3, availablePositions: 2, openRoles: ['dev'], recruitmentStatus: 'Recruiting',
  timeline: '', members: [{ userId: ME, roleTitle: 'Owner', joinedAt: '' }], upvoterIds: [], createdAt: '', updatedAt: '', ...over,
})

describe('planChanges', () => {
  it('does nothing when state is unchanged', async () => {
    const data = { ...emptyCampusData(), ideas: [idea()] }
    expect(await run(data, { ...data })).toEqual([])
  })

  it('inserts a new idea and its own vote, in that order', async () => {
    const prev = emptyCampusData()
    const next = { ...prev, ideas: [idea({ upvoterIds: [ME] })] }
    expect(await run(prev, next)).toEqual(['ideas.insert', 'votes.insert'])
  })

  it('turns a vote toggle into a single votes write and no idea update', async () => {
    const base = idea()
    const prev = { ...emptyCampusData(), ideas: [base] }
    const next = { ...prev, ideas: [{ ...base, upvoterIds: [ME] }] }
    expect(await run(prev, next)).toEqual(['votes.insert'])
    expect(await run(next, prev)).toEqual(['votes.delete'])
  })

  it('ignores votes by other people', async () => {
    const base = idea()
    const prev = { ...emptyCampusData(), ideas: [base] }
    const next = { ...prev, ideas: [{ ...base, upvoterIds: [OTHER] }] }
    expect(await run(prev, next)).toEqual([])
  })

  it('updates an idea status', async () => {
    const base = idea()
    const prev = { ...emptyCampusData(), ideas: [base] }
    const next = { ...prev, ideas: [{ ...base, status: 'Approved' as const }] }
    expect(await run(prev, next)).toEqual(['ideas.update'])
  })

  it('inserts a project before its members', async () => {
    const prev = emptyCampusData()
    const next = { ...prev, projects: [project()] }
    expect(await run(prev, next)).toEqual(['projects.insert', 'project_members.insert'])
  })

  it('writes a member when a join request is accepted', async () => {
    const base = project()
    const prev = { ...emptyCampusData(), projects: [base] }
    const next = {
      ...prev,
      projects: [{ ...base, members: [...base.members, { userId: OTHER, roleTitle: 'dev', joinedAt: '' }] }],
    }
    expect(await run(prev, next)).toEqual(['project_members.insert'])
  })

  it('never inserts notifications, only marks own as read', async () => {
    const n = { id: 'n1', userId: ME, title: '', message: '', link: '/', type: 'vote' as const, isRead: false, createdAt: '' }
    const prev = { ...emptyCampusData(), notifications: [n] }
    expect(await run(prev, { ...prev, notifications: [n, { ...n, id: 'n2', userId: OTHER }] })).toEqual([])
    expect(await run(prev, { ...prev, notifications: [{ ...n, isRead: true }] })).toEqual(['notifications.update'])
  })
})

describe('mappers', () => {
  it('round-trips an idea', () => {
    const row = { ...ideaToRow(idea({ expectedImpact: 'x' })), created_at: 'c', updated_at: 'u' }
    expect(ideaFromRow(row, ['a'])).toMatchObject({ id: 'i1', expectedImpact: 'x', upvoterIds: ['a'] })
  })
  it('clamps team size to the database range', () => {
    expect(projectToRow(project({ teamSize: 1 })).team_size).toBe(2)
    expect(projectToRow(project({ teamSize: 99 })).team_size).toBe(20)
  })
  it('derives open positions from members', () => {
    const p = projectFromRow(
      { ...projectToRow(project({ teamSize: 4 })), created_at: '', updated_at: '' },
      [{ project_id: 'p1', user_id: ME, role_title: 'Owner', joined_at: '' }],
      [],
    )
    expect(p.availablePositions).toBe(3)
  })
  it('never carries an e-mail for other users', () => {
    const u = profileFromRow(
      { id: OTHER, full_name: 'X', avatar_url: null, department: 'd', academic_year: 'y', bio: null, skills: null, interests: null, role: 'student', created_at: '' },
      [],
    )
    expect(u.email).toBe('')
  })
})


