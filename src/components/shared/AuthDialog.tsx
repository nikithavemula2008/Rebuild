import { useState } from 'react'
import { GraduationCap, LogIn, UserPlus } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input, Select } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'

interface AuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Artificial Intelligence & Data Science',
  'Electronics & Communication',
  'Information Technology',
  'Mechanical Engineering',
  'Civil Engineering',
  'Biotechnology',
]

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate']

export function AuthDialog({ open, onOpenChange }: AuthDialogProps) {
  const { users, currentUser, loginDemoUser, loginWithEmail, registerAccount, isSupabaseReady } =
    useCampus()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [department, setDepartment] = useState(DEPARTMENTS[0])
  const [academicYear, setAcademicYear] = useState('2nd Year')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)
    try {
      const result =
        mode === 'login'
          ? await loginWithEmail(email, password)
          : await registerAccount({
              fullName,
              email,
              password,
              department,
              academicYear,
            })

      if (!result.ok) {
        setError(result.error ?? 'Authentication failed.')
        return
      }
      if (result.notice) {
        setNotice(result.notice)
        setMode('login')
        setPassword('')
        return
      }
      onOpenChange(false)
      setEmail('')
      setPassword('')
      setFullName('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFD54F] text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>
                {mode === 'login' ? 'Sign in to REBUILT' : 'Create Student Account'}
              </DialogTitle>
              <DialogDescription>
                {isSupabaseReady
                  ? 'Connected to Supabase Authentication'
                  : 'Local demo mode · Instant campus profile persistence'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-4 grid grid-cols-2 rounded-lg bg-[#2A1D1B] p-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError(null)
            }}
            className={`rounded-md py-1.5 transition-colors ${
              mode === 'login' ? 'bg-[#211719] text-[#FFF8EC] shadow-xs' : 'text-[#C8C0B8]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError(null)
            }}
            className={`rounded-md py-1.5 transition-colors ${
              mode === 'register' ? 'bg-[#211719] text-[#FFF8EC] shadow-xs' : 'text-[#C8C0B8]'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Full Name</label>
                <Input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Priya Deshmukh"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                    Department
                  </label>
                  <Select value={department} onChange={(e) => setDepartment(e.target.value)}>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                    Academic Year
                  </label>
                  <Select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">College Email</label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@campus.edu"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Password</label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter password'}
            />
          </div>

          {notice && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              {notice}
            </p>
          )}
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {mode === 'login' ? (
              <>
                <LogIn className="h-4 w-4" />
                {submitting ? 'Signing in...' : 'Sign In'}
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Creating account...' : 'Create Account'}
              </>
            )}
          </Button>
        </form>

        <div className="mt-5 border-t border-[rgba(255,213,79,0.18)] pt-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#958B83]">
            Quick Demo Student Switcher
          </p>
          <div className="mt-2.5 grid max-h-44 gap-1.5 overflow-y-auto pr-1">
            {users.slice(0, 6).map((user) => {
              const active = currentUser?.id === user.id
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => {
                    loginDemoUser(user.id)
                    onOpenChange(false)
                  }}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-left transition-colors ${
                    active
                      ? 'border-[#FFD54F]/30 bg-[#FFD54F]/15'
                      : 'border-[rgba(255,213,79,0.18)] bg-[#211719] hover:bg-[#190B12]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#FFF8EC]">
                        {user.fullName}
                      </p>
                      <p className="truncate text-[11px] text-[#958B83]">
                        {user.department} · {user.academicYear}
                      </p>
                    </div>
                  </div>
                  {active && (
                    <span className="shrink-0 rounded-full bg-[#FFD54F] px-2 py-0.5 text-[10px] font-medium text-white">
                      Active
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

