/**
 * Password check for demo mode (no Supabase keys).
 *
 * Accounts registered in demo mode keep a salted SHA-256 hash of their password
 * in this browser only. This stops "type any email and you're in", but it is not
 * real security: anyone with the browser can clear storage. Real accounts need
 * Supabase (see README).
 */
const CREDENTIALS_KEY = 'rebuilt_demo_credentials_v1'

type CredentialStore = Record<string, { salt: string; hash: string }>

function readStore(): CredentialStore {
  try {
    const raw = localStorage.getItem(CREDENTIALS_KEY)
    return raw ? (JSON.parse(raw) as CredentialStore) : {}
  } catch {
    return {}
  }
}

function writeStore(store: CredentialStore) {
  try {
    localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(store))
  } catch {
    // Storage full or blocked: the account works until the tab closes.
  }
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  return toHex(await crypto.subtle.digest('SHA-256', data))
}

export async function saveDemoPassword(email: string, password: string): Promise<void> {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)).buffer)
  const store = readStore()
  store[email.toLowerCase()] = { salt, hash: await hashPassword(password, salt) }
  writeStore(store)
}

/** 'ok' | 'wrong' | 'no-password' (sample profiles, which use the quick-login buttons) */
export async function checkDemoPassword(email: string, password: string): Promise<'ok' | 'wrong' | 'no-password'> {
  const entry = readStore()[email.toLowerCase()]
  if (!entry) return 'no-password'
  return (await hashPassword(password, entry.salt)) === entry.hash ? 'ok' : 'wrong'
}

export function clearDemoPasswords() {
  try {
    localStorage.removeItem(CREDENTIALS_KEY)
  } catch {
    // ignore
  }
}
