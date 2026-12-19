import { useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import type { Club } from '@/types/campus'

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

interface ClubApplicationModalProps {
  club: Club | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmitted?: () => void
}

export function ClubApplicationModal({
  club,
  open,
  onOpenChange,
  onSubmitted,
}: ClubApplicationModalProps) {
  const { currentUser, submitClubApplication } = useCampus()

  const [studentName, setStudentName] = useState('')
  const [studentRollId, setStudentRollId] = useState('')
  const [email, setEmail] = useState('')
  const [department, setDepartment] = useState(DEPARTMENTS[0])
  const [academicYear, setAcademicYear] = useState('2nd Year')
  const [motivation, setMotivation] = useState('')
  const [skillsToContribute, setSkillsToContribute] = useState('')
  const [interests, setInterests] = useState('')
  const [previousExperience, setPreviousExperience] = useState('')
  const [additionalInfo, setAdditionalInfo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  // Prefill from the profile each time the dialog opens.
  const openKey = open && currentUser ? `${club?.id ?? ''}:${currentUser.id}` : null
  const [prefilledFor, setPrefilledFor] = useState<string | null>(null)
  if (openKey !== prefilledFor) {
    setPrefilledFor(openKey)
    if (openKey && currentUser) {
    setStudentName(currentUser.fullName)
    setStudentRollId('')
    setEmail(currentUser.email)
    setDepartment(currentUser.department || DEPARTMENTS[0])
    setAcademicYear(currentUser.academicYear || '2nd Year')
    setSkillsToContribute(currentUser.skills.join(', '))
    setInterests(currentUser.interests.join(', '))
    setMotivation('')
    setPreviousExperience('')
    setAdditionalInfo('')
    setError(null)
    }
  }

  if (!club) return null

  const validateAndConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (
      !studentName.trim() ||
      !studentRollId.trim() ||
      !email.trim() ||
      !department.trim() ||
      !academicYear.trim() ||
      motivation.trim().length < 15 ||
      !skillsToContribute.trim() ||
      !interests.trim()
    ) {
      setError(
        'Please complete all required fields (and write at least 15 characters on why you want to join).',
      )
      return
    }
    setConfirmOpen(true)
  }

  const handleConfirmSubmit = () => {
    const res = submitClubApplication({
      clubId: club.id,
      studentName,
      studentRollId,
      email,
      department,
      academicYear,
      motivation,
      skillsToContribute,
      interests,
      previousExperience,
      additionalInfo,
    })
    if (!res.ok) {
      setError(res.error ?? 'Could not submit application.')
      return
    }
    onOpenChange(false)
    onSubmitted?.()
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Apply to {club.name}</DialogTitle>
            <DialogDescription>
              Submit your membership application for {club.name}. Fields marked with * are required.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={validateAndConfirm} className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                  Student Name <span className="text-[#FFD54F]">*</span>
                </label>
                <Input
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Full name"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                  Student ID <span className="text-[#FFD54F]">*</span>
                </label>
                <Input
                  required
                  value={studentRollId}
                  onChange={(e) => setStudentRollId(e.target.value)}
                  placeholder="e.g. 22CS041"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                  Email Address <span className="text-[#FFD54F]">*</span>
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@campus.edu"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                  Department <span className="text-[#FFD54F]">*</span>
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
                  Current Year of Study <span className="text-[#FFD54F]">*</span>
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

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Why do you want to join this club? <span className="text-[#FFD54F]">*</span>
              </label>
              <Textarea
                required
                rows={3}
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                placeholder="Share what excites you about this club and what you hope to learn or build..."
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                  What skills can you contribute? <span className="text-[#FFD54F]">*</span>
                </label>
                <Input
                  required
                  value={skillsToContribute}
                  onChange={(e) => setSkillsToContribute(e.target.value)}
                  placeholder="e.g. React, Python, Design, Event Ops"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                  What are your interests? <span className="text-[#FFD54F]">*</span>
                </label>
                <Input
                  required
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="e.g. Hackathons, AI, Robotics"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Previous projects or relevant experience{' '}
                <span className="text-[#958B83]">(Optional)</span>
              </label>
              <Textarea
                rows={2}
                value={previousExperience}
                onChange={(e) => setPreviousExperience(e.target.value)}
                placeholder="Links or brief summary of past projects, workshops, or volunteering..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Additional information <span className="text-[#958B83]">(Optional)</span>
              </label>
              <Input
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Availability, portfolio URL, or anything else you'd like to share"
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-400/30 bg-red-950/50 px-3 py-2 text-xs text-red-200">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">
                <Send className="h-4 w-4" />
                Submit Application
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Submit application to ${club.name}?`}
        description="Once submitted, you cannot edit or resubmit a duplicate application for this club. You can track all updates in My Applications."
        confirmLabel="Confirm & Submit"
        onConfirm={handleConfirmSubmit}
      />
    </>
  )
}
