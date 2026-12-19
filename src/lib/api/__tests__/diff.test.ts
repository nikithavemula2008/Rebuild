import { describe, expect, it } from 'vitest'
import { diffById, diffIds, groupVotes, rowChanged } from '../diff'

describe('diffById', () => {
  it('detects added, removed and changed entities', () => {
    const a = { id: '1', v: 1 }
    const b = { id: '2', v: 1 }
    const b2 = { id: '2', v: 2 }
    const c = { id: '3', v: 1 }
    const result = diffById([a, b], [a, b2, c])
    expect(result.added).toEqual([c])
    expect(result.removed).toEqual([])
    expect(result.changed).toEqual([{ prev: b, next: b2 }])
    expect(diffById([a, b], [a]).removed).toEqual([b])
  })
})

describe('diffIds', () => {
  it('returns ids that were added or removed', () => {
    expect(diffIds(['a', 'b'], ['b', 'c'])).toEqual({ added: ['c'], removed: ['a'] })
  })
})

describe('groupVotes / rowChanged', () => {
  it('groups voter ids by target', () => {
    const map = groupVotes([
      { target_type: 'idea', target_id: '1', user_id: 'u1' },
      { target_type: 'idea', target_id: '1', user_id: 'u2' },
      { target_type: 'project', target_id: '1', user_id: 'u1' },
    ])
    expect(map.get('idea:1')).toEqual(['u1', 'u2'])
    expect(map.get('project:1')).toEqual(['u1'])
  })
  it('compares rows structurally', () => {
    expect(rowChanged({ a: 1 }, { a: 1 })).toBe(false)
    expect(rowChanged({ a: 1 }, { a: 2 })).toBe(true)
  })
})
