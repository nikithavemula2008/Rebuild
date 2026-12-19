/** Small pure helpers used by the Supabase sync layer. */

export interface ListDiff<T> {
  added: T[]
  removed: T[]
  changed: Array<{ prev: T; next: T }>
}

/** Compare two lists of entities by id. An entity counts as "changed" when its object identity differs. */
export function diffById<T extends { id: string }>(prev: T[], next: T[]): ListDiff<T> {
  const prevMap = new Map(prev.map((item) => [item.id, item]))
  const nextMap = new Map(next.map((item) => [item.id, item]))
  const added: T[] = []
  const changed: Array<{ prev: T; next: T }> = []
  for (const item of next) {
    const before = prevMap.get(item.id)
    if (!before) added.push(item)
    else if (before !== item) changed.push({ prev: before, next: item })
  }
  const removed = prev.filter((item) => !nextMap.has(item.id))
  return { added, removed, changed }
}

export function diffIds(prev: string[], next: string[]): { added: string[]; removed: string[] } {
  const prevSet = new Set(prev)
  const nextSet = new Set(next)
  return {
    added: next.filter((id) => !prevSet.has(id)),
    removed: prev.filter((id) => !nextSet.has(id)),
  }
}

/** True when two plain objects serialise differently (used to skip no-op updates). */
export function rowChanged(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) !== JSON.stringify(b)
}

export function groupVotes(
  rows: Array<{ target_type: string; target_id: string; user_id: string }>,
): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const row of rows) {
    const key = `${row.target_type}:${row.target_id}`
    const list = map.get(key)
    if (list) list.push(row.user_id)
    else map.set(key, [row.user_id])
  }
  return map
}

export function groupBy<T>(items: T[], keyOf: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const item of items) {
    const key = keyOf(item)
    const list = map.get(key)
    if (list) list.push(item)
    else map.set(key, [item])
  }
  return map
}
