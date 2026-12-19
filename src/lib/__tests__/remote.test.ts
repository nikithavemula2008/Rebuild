import { describe, expect, it } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { loadRemoteState, mapEvent, mapProfile } from '@/lib/remote'

/** Minimal stand-in for the Supabase client: from(table).select().order().limit() */
function fakeClient(tables: Record<string, Record<string, unknown>[]>): SupabaseClient {
  return {
    from(table: string) {
      const rows = tables[table] ?? []
      const query = {
        select: () => query,
        order: () => query,
        limit: async () => ({ data: rows, error: null }),
      }
      return query
    },
  } as unknown as SupabaseClient
}

const A = '11111111-1111-1111-1111-111111111111'
const B = '22222222-2222-2222-2222-222222222222'
const CLUB = 'cccccccc-cccc-cccc-cccc-cccccccccccc'
const IDEA = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'

describe('row mappers', () => {
  it('maps a profile and keeps unknown roles as student', () => {
    const user = mapProfile({ id: A, email: 'a@x.edu', full_name: 'Asha', role: 'hacker', skills: ['Go'] }, [CLUB])
    expect(user).toMatchObject({ id: A, fullName: 'Asha', role: 'student', skills: ['Go'], clubIds: [CLUB] })
  })

  it('marks events in the past from their date', () => {
    const now = Date.parse('2027-01-10T00:00:00Z')
    expect(mapEvent({ id: '1', event_date: '2027-01-01T10:00:00Z' }, [], now).isPast).toBe(true)
    expect(mapEvent({ id: '2', event_date: '2027-02-01T10:00:00Z' }, [], now).isPast).toBe(false)
  })
})

describe('loadRemoteState', () => {
  it('joins votes, club members and project members onto their parents', async () => {
    const state = await loadRemoteState(
      fakeClient({
        profiles: [
          { id: A, email: 'a@x.edu', full_name: 'Asha', role: 'club_lead' },
          { id: B, email: 'b@x.edu', full_name: 'Bala' },
        ],
        clubs: [{ id: CLUB, slug: 'acm', name: 'ACM' }],
        club_members: [
          { club_id: CLUB, user_id: A, member_role: 'President', is_core_team: true },
          { club_id: CLUB, user_id: B, member_role: 'Member', is_core_team: false },
        ],
        ideas: [{ id: IDEA, author_id: A, title: 'Idea', status: 'Proposed' }],
        post_votes: [
          { user_id: A, target_type: 'idea', target_id: IDEA },
          { user_id: B, target_type: 'idea', target_id: IDEA },
          { user_id: B, target_type: 'project', target_id: IDEA },
        ],
      }),
    )
    expect(state.ideas[0].upvoterIds).toEqual([A, B])
    expect(state.clubs[0].coreTeam).toEqual([{ userId: A, role: 'President' }])
    expect(state.clubs[0].memberIds).toEqual([A, B])
    expect(state.users.find((u) => u.id === B)?.clubIds).toEqual([CLUB])
  })

  it('reports which table failed', async () => {
    const client = {
      from: (table: string) => {
        const query = {
          select: () => query,
          order: () => query,
          limit: async () =>
            table === 'ideas' ? { data: null, error: { message: 'permission denied' } } : { data: [], error: null },
        }
        return query
      },
    } as unknown as SupabaseClient
    await expect(loadRemoteState(client)).rejects.toThrow('ideas: permission denied')
  })
})
