import { useCallback } from 'react'
import { newId, isLive, type ActionDeps } from '@/context/store'
import { checkDemoPassword, saveDemoPassword } from '@/lib/demoAuth'
import { getSupabase } from '@/lib/supabase'
import type { AuthResult } from '@/context/campus-context'
import type { UserProfile } from '@/types/campus'

/** Sign-in, sign-up, sign-out and profile edits (demo and Supabase). */
export function useAuthActions(deps: ActionDeps) {
  const { state, setState, requireAuth, showToast, sync, refresh } = deps

  const loginDemoUser = useCallback(
    (userId: string) => {
      if (isLive) {
        showToast('Demo profiles are off', 'Sign in with your college email instead.', 'error')
        return
      }
      const user = state.users.find((u) => u.id === userId)
      if (!user) return
      setState((prev) => ({ ...prev, currentUserId: userId }))
      showToast(`Signed in as ${user.fullName}`, `${user.department} · ${user.academicYear}`, 'success')
    },
    [setState, showToast, state.users],
  )

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase()
      if (!normalized || !password) {
        return { ok: false, error: 'Please enter both college email and password.' }
      }
      const clientPromise = getSupabase()
      if (clientPromise) {
        const supabase = await clientPromise
        const { data, error } = await supabase.auth.signInWithPassword({ email: normalized, password })
        if (error) return { ok: false, error: error.message }
        setState((prev) => ({ ...prev, currentUserId: data.user?.id ?? null }))
        await refresh()
        showToast('Signed in successfully', undefined, 'success')
        return { ok: true }
      }

      const existing = state.users.find((u) => u.email.toLowerCase() === normalized)
      if (!existing) {
        return {
          ok: false,
          error: 'No student account found for that email. Register a new account or pick a demo student.',
        }
      }
      const check = await checkDemoPassword(normalized, password)
      if (check === 'no-password') {
        return {
          ok: false,
          error: 'This is a sample profile. Use the "Instant Demo Student Login" buttons to open it.',
        }
      }
      if (check === 'wrong') {
        return { ok: false, error: 'Incorrect password.' }
      }
      setState((prev) => ({ ...prev, currentUserId: existing.id }))
      showToast(`Welcome back, ${existing.fullName}`, undefined, 'success')
      return { ok: true }
    },
    [refresh, setState, showToast, state.users],
  )

  const registerAccount = useCallback(
    async (input: {
      fullName: string
      email: string
      password: string
      department: string
      academicYear: string
    }): Promise<AuthResult> => {
      const email = input.email.trim().toLowerCase()
      if (!input.fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || input.password.length < 8) {
        return {
          ok: false,
          error: 'Enter your full name, a valid college email, and a password of at least 8 characters.',
        }
      }

      const clientPromise = getSupabase()
      if (clientPromise) {
        const supabase = await clientPromise
        const { data, error } = await supabase.auth.signUp({
          email,
          password: input.password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: input.fullName.trim(),
              department: input.department,
              academic_year: input.academicYear,
            },
          },
        })
        if (error) return { ok: false, error: error.message }
        if (!data.session) {
          return {
            ok: true,
            notice: `We sent a confirmation link to ${email}. Open it, then sign in here.`,
          }
        }
        setState((prev) => ({ ...prev, currentUserId: data.user?.id ?? null }))
        await refresh()
        showToast('Account created!', 'Welcome to REBUILT.', 'success')
        return { ok: true }
      }

      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this college email already exists.' }
      }

      const newUser: UserProfile = {
        id: newId(),
        email,
        fullName: input.fullName.trim(),
        department: input.department,
        academicYear: input.academicYear,
        bio: 'Excited to collaborate on campus projects and share ideas.',
        skills: [],
        interests: [],
        clubIds: [],
        role: 'student',
        joinedAt: new Date().toISOString(),
      }
      await saveDemoPassword(email, input.password)
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUserId: newUser.id,
      }))
      showToast('Student account created!', `Signed in as ${newUser.fullName}`, 'success')
      return { ok: true }
    },
    [refresh, setState, showToast, state.users],
  )

  const logout = useCallback(async () => {
    const clientPromise = getSupabase()
    if (clientPromise) {
      await (await clientPromise).auth.signOut()
    }
    setState((prev) => ({ ...prev, currentUserId: null }))
    showToast('Signed out', 'You can sign back in anytime.')
  }, [setState, showToast])

  const updateProfile = useCallback(
    (updates: Partial<Omit<UserProfile, 'id' | 'email' | 'joinedAt' | 'role'>>) => {
      const user = requireAuth()
      if (!user) return
      // Never let the client change identity or role fields.
      const safe = { ...updates } as Partial<UserProfile>
      delete safe.id
      delete safe.email
      delete safe.role
      delete safe.joinedAt
      delete safe.clubIds
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === user.id ? { ...u, ...safe } : u)),
      }))
      sync((r) => r.updateProfile(user.id, safe))
      showToast('Profile updated', 'Your changes have been saved.', 'success')
    },
    [requireAuth, setState, showToast, sync],
  )

  return { loginDemoUser, loginWithEmail, registerAccount, logout, updateProfile }
}
