import { describe, expect, it } from 'vitest'
import { hashPassword } from '@/lib/demoAuth'

describe('demo password hashing', () => {
  it('is deterministic for the same salt and differs by salt', async () => {
    const a = await hashPassword('secret123', 'salt-1')
    expect(a).toHaveLength(64)
    expect(await hashPassword('secret123', 'salt-1')).toBe(a)
    expect(await hashPassword('secret123', 'salt-2')).not.toBe(a)
    expect(await hashPassword('secret124', 'salt-1')).not.toBe(a)
  })
})
