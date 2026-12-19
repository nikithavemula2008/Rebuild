import { useMemo, useState } from 'react'
import { Calendar, CheckCircle2, Eye, ShieldCheck } from 'lucide-react'
import { getApplicationBadgeVariant } from '@/components/clubs/clubStatusUtils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { formatShortDate } from '@/lib/utils'
import type { ClubApplication } from '@/types/campus'

export function ClubAdminRecruitmentPanel({ initialClubId }: { initialClubId?: string }) {
  const {
    clubs,
    clubApplications,
    isClubAdmin,
    shortlistClubApplication,
    scheduleClubInterview,
    markClubInterviewCompleted,
    updateClubApplicationDecision,
    publishClubApplicationResult,
  } = useCampus()

  const managedClubs = useMemo(
    () => clubs.filter((c) => isClubAdmin(c.id)),
    [clubs, isClubAdmin],
  )

  const [selectedClubId, setSelectedClubId] = useState<string>(() => {
    if (initialClubId && managedClubs.some((c) => c.id === initialClubId)) {
      return initialClubId
    }
    return managedClubs[0]?.id ?? ''
  })

  const [reviewApp, setReviewApp] = useState<ClubApplication | null>(null)
  const [remarksDraft, setRemarksDraft] = useState('')

  const [interviewApp, setInterviewApp] = useState<ClubApplication | null>(null)
  const [ivDate, setIvDate] = useState('')
  const [ivTime, setIvTime] = useState('')
  const [ivMode, setIvMode] = useState<'Online' | 'Offline'>('Online')
  const [ivVenue, setIvVenue] = useState('')
  const [ivInstructions, setIvInstructions] = useState('')

  const [confirmAction, setConfirmAction] = useState<{
    title: string
    description: string
    confirmLabel: string
    destructive?: boolean
    run: () => void
  } | null>(null)

  if (managedClubs.length === 0) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Club Administrator Access Required"
        description="Only authorized club coordinators can view and manage recruitment applications for their clubs."
      />
    )
  }

  const activeClub = managedClubs.find((c) => c.id === selectedClubId) ?? managedClubs[0]
  const apps = clubApplications.filter((a) => a.clubId === activeClub.id)

  const stats = [
    { label: 'Total Applications', value: apps.length },
    { label: 'Pending Review', value: apps.filter((a) => a.status === 'Pending Review').length },
    { label: 'Shortlisted', value: apps.filter((a) => a.status === 'Shortlisted').length },
    {
      label: 'Scheduled Interviews',
      value: apps.filter((a) => a.status === 'Interview Scheduled').length,
    },
    {
      label: 'Selected',
      value: apps.filter((a) => a.finalOutcome === 'Selected' || a.status === 'Selected').length,
    },
    {
      label: 'Rejected',
      value: apps.filter((a) => a.finalOutcome === 'Rejected' || a.status === 'Rejected').length,
    },
  ]

  const openReview = (app: ClubApplication) => {
    setReviewApp(app)
    setRemarksDraft(app.adminRemarks ?? '')
  }

  const openInterviewScheduler = (app: ClubApplication) => {
    setInterviewApp(app)
    setIvDate(app.interview?.date ?? '')
    setIvTime(app.interview?.time ?? '')
    setIvMode(app.interview?.mode ?? 'Online')
    setIvVenue(app.interview?.venueOrLink ?? '')
    setIvInstructions(app.interview?.instructions ?? '')
  }

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!interviewApp || !ivDate || !ivTime || !ivVenue.trim()) return
    scheduleClubInterview(interviewApp.id, {
      date: ivDate,
      time: ivTime,
      mode: ivMode,
      venueOrLink: ivVenue.trim(),
      instructions: ivInstructions.trim() || undefined,
    })
    setInterviewApp(null)
  }

  return (
    <div className="space-y-6">
      {/* Club Selector for Authorized Admin */}
      <div className="flex flex-col gap-3 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#FFF8EC]">
            Club Recruitment Dashboard · {activeClub.name}
          </h2>
          <p className="text-xs text-[#958B83]">
            Review applications, schedule interviews, and publish final selection results.
          </p>
        </div>

        {managedClubs.length > 1 && (
          <div className="sm:w-64">
            <Select
              value={activeClub.id}
              onChange={(e) => setSelectedClubId(e.target.value)}
              aria-label="Select managed club"
            >
              {managedClubs.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.name}
                </option>
              ))}
            </Select>
          </div>
        )}
      </div>

      {/* Application Overview Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-[#FFF8EC]">{item.value}</p>
              <p className="mt-0.5 text-xs text-[#958B83]">{item.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Applicant Management Table */}
      {apps.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={`No applications for ${activeClub.name} yet`}
          description="Submitted student applications will appear here for review, shortlisting, and interview scheduling."
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(255,213,79,0.16)] bg-[#190B12]/70 text-xs uppercase tracking-wider text-[#958B83]">
                  <th className="px-4 py-3 font-semibold">Student Name</th>
                  <th className="px-4 py-3 font-semibold">Student ID</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Year</th>
                  <th className="px-4 py-3 font-semibold">Applied On</th>
                  <th className="px-4 py-3 font-semibold">Current Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(255,213,79,0.1)]">
                {apps.map((app) => (
                  <tr key={app.id} className="hover:bg-[#2A1D1B]/50">
                    <td className="px-4 py-3 font-medium text-[#FFF8EC]">{app.studentName}</td>
                    <td className="px-4 py-3 text-xs text-[#C8C0B8]">{app.studentRollId}</td>
                    <td className="px-4 py-3 text-xs text-[#C8C0B8]">{app.department}</td>
                    <td className="px-4 py-3 text-xs text-[#C8C0B8]">{app.academicYear}</td>
                    <td className="px-4 py-3 text-xs text-[#958B83]">
                      {formatShortDate(app.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={getApplicationBadgeVariant(app.status)}>{app.status}</Badge>
                        {app.finalOutcome && !app.resultPublished && (
                          <Badge variant="outline">Draft: {app.finalOutcome}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openReview(app)}>
                          <Eye className="h-3.5 w-3.5" />
                          Review
                        </Button>
                        {(app.status === 'Shortlisted' || app.status === 'Interview Scheduled') && (
                          <Button
                            size="sm"
                            variant="soft"
                            onClick={() => openInterviewScheduler(app)}
                          >
                            <Calendar className="h-3.5 w-3.5" />
                            {app.interview ? 'Reschedule' : 'Schedule'}
                          </Button>
                        )}
                        {app.finalOutcome && !app.resultPublished && (
                          <Button
                            size="sm"
                            onClick={() =>
                              setConfirmAction({
                                title: `Publish result for ${app.studentName}?`,
                                description: `This will reveal the final outcome (${app.finalOutcome}) to ${app.studentName} and send a notification.`,
                                confirmLabel: 'Publish Result',
                                run: () => publishClubApplicationResult(app.id),
                              })
                            }
                          >
                            Publish
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Application Review & Decision Modal */}
      <Dialog open={Boolean(reviewApp)} onOpenChange={(open) => !open && setReviewApp(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {reviewApp && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <DialogTitle>{reviewApp.studentName}</DialogTitle>
                  <Badge variant={getApplicationBadgeVariant(reviewApp.status)}>
                    {reviewApp.status}
                  </Badge>
                </div>
                <DialogDescription>
                  {reviewApp.studentRollId} · {reviewApp.department} · {reviewApp.academicYear} ·{' '}
                  {reviewApp.email}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-lg border border-[rgba(255,213,79,0.14)] bg-[#190B12]/70 p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                    Why they want to join
                  </p>
                  <p className="mt-1 text-[#FFF8EC]">{reviewApp.motivation}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[rgba(255,213,79,0.14)] bg-[#190B12]/70 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                      Skills to Contribute
                    </p>
                    <p className="mt-1 text-[#E7E0D6]">{reviewApp.skillsToContribute}</p>
                  </div>
                  <div className="rounded-lg border border-[rgba(255,213,79,0.14)] bg-[#190B12]/70 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                      Interests
                    </p>
                    <p className="mt-1 text-[#E7E0D6]">{reviewApp.interests}</p>
                  </div>
                </div>

                {reviewApp.previousExperience && (
                  <div className="rounded-lg border border-[rgba(255,213,79,0.14)] bg-[#190B12]/70 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                      Previous Projects / Experience
                    </p>
                    <p className="mt-1 text-[#E7E0D6]">{reviewApp.previousExperience}</p>
                  </div>
                )}

                {reviewApp.additionalInfo && (
                  <div className="rounded-lg border border-[rgba(255,213,79,0.14)] bg-[#190B12]/70 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                      Additional Information
                    </p>
                    <p className="mt-1 text-[#E7E0D6]">{reviewApp.additionalInfo}</p>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                    Internal Administrator Remarks (Private — never shown to student)
                  </label>
                  <Textarea
                    rows={2}
                    value={remarksDraft}
                    onChange={(e) => setRemarksDraft(e.target.value)}
                    placeholder="Private notes from screening or interview..."
                  />
                </div>
              </div>

              {/* Admin Action Buttons */}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-[rgba(255,213,79,0.14)] pt-4">
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() =>
                    setConfirmAction({
                      title: `Shortlist ${reviewApp.studentName}?`,
                      description: 'The applicant will be notified that they are shortlisted.',
                      confirmLabel: 'Shortlist',
                      run: () => {
                        shortlistClubApplication(reviewApp.id, remarksDraft)
                        setReviewApp(null)
                      },
                    })
                  }
                >
                  Shortlist
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const target = reviewApp
                    setReviewApp(null)
                    openInterviewScheduler(target)
                  }}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  {reviewApp.interview ? 'Reschedule Interview' : 'Schedule Interview'}
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    markClubInterviewCompleted(reviewApp.id, remarksDraft)
                    setReviewApp(null)
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Interview Completed
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setConfirmAction({
                      title: `Select & Publish for ${reviewApp.studentName}?`,
                      description:
                        'Publishes "Selected" to the student and sends a membership confirmation offer.',
                      confirmLabel: 'Publish Selected',
                      run: () => {
                        updateClubApplicationDecision(reviewApp.id, 'Selected', true, remarksDraft)
                        setReviewApp(null)
                      },
                    })
                  }
                >
                  Publish Selected
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setConfirmAction({
                      title: `Waitlist ${reviewApp.studentName}?`,
                      description: 'Publishes "Waitlisted" status to the student.',
                      confirmLabel: 'Publish Waitlisted',
                      run: () => {
                        updateClubApplicationDecision(
                          reviewApp.id,
                          'Waitlisted',
                          true,
                          remarksDraft,
                        )
                        setReviewApp(null)
                      },
                    })
                  }
                >
                  Waitlist
                </Button>

                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() =>
                    setConfirmAction({
                      title: `Reject ${reviewApp.studentName}?`,
                      description:
                        'Publishes the rejection result to the student and closes their application.',
                      confirmLabel: 'Reject Application',
                      destructive: true,
                      run: () => {
                        updateClubApplicationDecision(reviewApp.id, 'Rejected', true, remarksDraft)
                        setReviewApp(null)
                      },
                    })
                  }
                >
                  Reject
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Interview Scheduling Modal */}
      <Dialog open={Boolean(interviewApp)} onOpenChange={(open) => !open && setInterviewApp(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {interviewApp?.interview ? 'Reschedule Interview' : 'Schedule Interview'}
            </DialogTitle>
            <DialogDescription>
              Set interview details for {interviewApp?.studentName}. The student will be notified
              immediately.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleScheduleSubmit} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                  Interview Date <span className="text-[#FFD54F]">*</span>
                </label>
                <Input
                  type="date"
                  required
                  value={ivDate}
                  onChange={(e) => setIvDate(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                  Interview Time <span className="text-[#FFD54F]">*</span>
                </label>
                <Input
                  type="time"
                  required
                  value={ivTime}
                  onChange={(e) => setIvTime(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Interview Mode <span className="text-[#FFD54F]">*</span>
              </label>
              <Select
                value={ivMode}
                onChange={(e) => setIvMode(e.target.value as 'Online' | 'Offline')}
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                {ivMode === 'Online' ? 'Meeting Link' : 'Interview Venue'}{' '}
                <span className="text-[#FFD54F]">*</span>
              </label>
              <Input
                required
                value={ivVenue}
                onChange={(e) => setIvVenue(e.target.value)}
                placeholder={
                  ivMode === 'Online'
                    ? 'https://meet.google.com/...'
                    : 'CS Block Seminar Room 204'
                }
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Additional Instructions (Optional)
              </label>
              <Textarea
                rows={2}
                value={ivInstructions}
                onChange={(e) => setIvInstructions(e.target.value)}
                placeholder="Bring your portfolio or join 5 minutes early..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setInterviewApp(null)}>
                Cancel
              </Button>
              <Button type="submit">
                {interviewApp?.interview ? 'Update & Notify Student' : 'Schedule & Notify Student'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => !open && setConfirmAction(null)}
        title={confirmAction?.title ?? ''}
        description={confirmAction?.description ?? ''}
        confirmLabel={confirmAction?.confirmLabel ?? 'Confirm'}
        destructive={confirmAction?.destructive}
        onConfirm={() => {
          confirmAction?.run()
          setConfirmAction(null)
        }}
      />
    </div>
  )
}
