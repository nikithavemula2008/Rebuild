import { useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  MapPin,
  Sparkles,
  Video,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { getApplicationBadgeVariant } from '@/components/clubs/clubStatusUtils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { useCampus } from '@/context/campus-context'
import { formatShortDate } from '@/lib/utils'
import type { ClubApplication } from '@/types/campus'

const TIMELINE_STEPS = [
  'Applied',
  'Shortlisted',
  'Interview Scheduled',
  'Interview Completed',
  'Result Published',
  'Membership Confirmed',
]

function getCompletedStepIndex(app: ClubApplication): number {
  if (app.membershipConfirmed) return 5
  if (app.resultPublished) return 4
  if (app.status === 'Interview Completed') return 3
  if (app.status === 'Interview Scheduled') return 2
  if (app.status === 'Shortlisted') return 1
  return 0
}

export function MyClubApplications({ onBrowseClubs }: { onBrowseClubs: () => void }) {
  const { currentUser, clubs, clubApplications, respondToClubOffer } = useCampus()
  const [confirmOffer, setConfirmOffer] = useState<{
    appId: string
    clubName: string
    accept: boolean
  } | null>(null)

  if (!currentUser) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Sign in to view your club applications"
        description="Track your membership applications, interview schedules, and final selection offers here."
      />
    )
  }

  const myApps = clubApplications.filter((a) => a.studentId === currentUser.id)

  if (myApps.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No club applications yet"
        description="Explore clubs and chapters in the directory and click Apply Now to submit your first membership application."
        action={<Button onClick={onBrowseClubs}>Explore Clubs Directory</Button>}
      />
    )
  }

  return (
    <div className="space-y-4">
      {myApps.map((app) => {
        const club = clubs.find((c) => c.id === app.clubId)
        const activeStep = getCompletedStepIndex(app)
        const isRejected = app.resultPublished && app.finalOutcome === 'Rejected'
        const isWaitlisted = app.resultPublished && app.finalOutcome === 'Waitlisted'
        const isSelected = app.resultPublished && app.finalOutcome === 'Selected'

        return (
          <Card key={app.id}>
            <CardContent className="space-y-5 p-5 sm:p-6">
              {/* Header */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-center gap-3">
                  {club && (
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                      style={{ backgroundColor: club.accentColor }}
                    >
                      {club.logoCode}
                    </div>
                  )}
                  <div>
                    <Link
                      to={`/clubs/${app.clubId}`}
                      className="text-base font-semibold text-[#FFF8EC] hover:text-[#FFD54F]"
                    >
                      {club?.name ?? 'Campus Club'}
                    </Link>
                    <p className="text-xs text-[#958B83]">
                      Submitted on {formatShortDate(app.createdAt)} · ID: {app.studentRollId}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={getApplicationBadgeVariant(app.status)}>{app.status}</Badge>
                  {app.membershipConfirmed && <Badge variant="emerald">Active Member</Badge>}
                </div>
              </div>

              {/* Visual Application Progress Timeline */}
              <div className="rounded-xl border border-[rgba(255,213,79,0.12)] bg-[#190B12]/70 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                  Recruitment Progress
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                  {TIMELINE_STEPS.map((label, idx) => {
                    const reached = idx <= activeStep
                    const failedAtResult = idx >= 4 && isRejected
                    return (
                      <div key={label} className="flex items-center gap-2">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            failedAtResult
                              ? 'bg-red-500/20 text-red-300 border border-red-400/40'
                              : reached
                                ? 'bg-[#FFD54F] text-[#141008]'
                                : 'border border-white/15 bg-[#211719] text-[#958B83]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span
                          className={`text-xs ${
                            reached ? 'font-medium text-[#FFF8EC]' : 'text-[#958B83]'
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Interview Details (Read-Only for Students) */}
              {app.interview && (
                <div className="rounded-xl border border-[#FFD54F]/30 bg-[#FFD54F]/[0.06] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[#FFE082]">
                      <Calendar className="h-4 w-4 text-[#FFD54F]" />
                      Interview Schedule
                    </p>
                    <Badge variant={app.interview.mode === 'Online' ? 'sky' : 'default'}>
                      {app.interview.mode === 'Online' ? (
                        <Video className="h-3 w-3" />
                      ) : (
                        <MapPin className="h-3 w-3" />
                      )}
                      {app.interview.mode}
                    </Badge>
                  </div>

                  <div className="mt-3 grid gap-2 text-xs text-[#E7E0D6] sm:grid-cols-3">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#FFD54F]" />
                      <span>
                        <strong>Date:</strong> {app.interview.date}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#FFD54F]" />
                      <span>
                        <strong>Time:</strong> {app.interview.time}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#FFD54F]" />
                      <span className="truncate">
                        <strong>{app.interview.mode === 'Online' ? 'Link:' : 'Venue:'}</strong>{' '}
                        {app.interview.venueOrLink}
                      </span>
                    </p>
                  </div>

                  {app.interview.instructions && (
                    <p className="mt-2.5 border-t border-[#FFD54F]/15 pt-2.5 text-xs text-[#C8C0B8]">
                      <strong>Instructions:</strong> {app.interview.instructions}
                    </p>
                  )}
                </div>
              )}

              {/* Final Result Section (Hidden until explicitly published by admin) */}
              {!app.resultPublished ? (
                <p className="text-xs text-[#958B83]">
                  Final selection results will appear here once published by the club recruitment
                  team.
                </p>
              ) : (
                <>
                  {isSelected && (
                    <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/35 p-4">
                      <div className="flex items-start gap-3">
                        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                        <div className="flex-1 space-y-2">
                          <h4 className="text-sm font-semibold text-emerald-200">
                            Congratulations! You have been selected for {club?.name ?? 'this club'}.
                          </h4>
                          {app.membershipConfirmed ? (
                            <p className="flex items-center gap-1.5 text-xs text-emerald-300">
                              <CheckCircle2 className="h-4 w-4" />
                              Your membership is confirmed and active. Welcome aboard!
                            </p>
                          ) : app.membershipDeclined ? (
                            <p className="flex items-center gap-1.5 text-xs text-[#C8C0B8]">
                              <XCircle className="h-4 w-4 text-[#958B83]" />
                              You declined this membership offer.
                            </p>
                          ) : (
                            <>
                              <p className="text-xs text-[#E7E0D6]">
                                Please confirm whether you would like to accept this membership offer
                                to activate your club membership.
                              </p>
                              <div className="flex flex-wrap gap-2 pt-1">
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    setConfirmOffer({
                                      appId: app.id,
                                      clubName: club?.name ?? 'this club',
                                      accept: true,
                                    })
                                  }
                                >
                                  Accept Membership Offer
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    setConfirmOffer({
                                      appId: app.id,
                                      clubName: club?.name ?? 'this club',
                                      accept: false,
                                    })
                                  }
                                >
                                  Decline Offer
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {isRejected && (
                    <div className="rounded-xl border border-red-400/25 bg-red-950/25 p-4 text-xs text-red-200">
                      Thank you for applying to {club?.name ?? 'this club'}. Unfortunately, your
                      application was not selected in this recruitment cycle. We encourage you to
                      participate in upcoming open events and apply again next semester.
                    </div>
                  )}

                  {isWaitlisted && (
                    <div className="rounded-xl border border-amber-400/30 bg-amber-950/25 p-4 text-xs text-amber-200">
                      Your application to {club?.name ?? 'this club'} is currently on the{' '}
                      <strong>Waiting List</strong>. If a spot opens up, the club coordinators will
                      update your status and notify you.
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        )
      })}

      <ConfirmDialog
        open={Boolean(confirmOffer)}
        onOpenChange={(open) => !open && setConfirmOffer(null)}
        title={
          confirmOffer?.accept
            ? `Accept membership for ${confirmOffer.clubName}?`
            : `Decline offer for ${confirmOffer?.clubName}?`
        }
        description={
          confirmOffer?.accept
            ? 'Accepting this offer will immediately activate your official membership in this club.'
            : 'Declining this offer will close your selection for this recruitment cycle.'
        }
        confirmLabel={confirmOffer?.accept ? 'Accept & Join' : 'Decline Offer'}
        destructive={confirmOffer ? !confirmOffer.accept : false}
        onConfirm={() => {
          if (!confirmOffer) return
          respondToClubOffer(confirmOffer.appId, confirmOffer.accept)
          setConfirmOffer(null)
        }}
      />
    </div>
  )
}
