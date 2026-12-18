import type { ClubApplication, ClubApplicationStatus } from '@/types/campus'

export function getApplicationBadgeVariant(
  status: ClubApplicationStatus,
): 'default' | 'emerald' | 'amber' | 'sky' | 'slate' | 'red' {
  switch (status) {
    case 'Pending Review':
      return 'amber'
    case 'Shortlisted':
      return 'sky'
    case 'Interview Scheduled':
      return 'default'
    case 'Interview Completed':
      return 'slate'
    case 'Selected':
      return 'emerald'
    case 'Rejected':
      return 'red'
    case 'Waitlisted':
      return 'amber'
  }
}

export interface ClubCardActionState {
  label: string
  variant: 'default' | 'secondary' | 'outline' | 'soft'
  canApply: boolean
}

export function getClubActionState(
  isMember: boolean,
  application: ClubApplication | undefined,
): ClubCardActionState {
  if (isMember || application?.membershipConfirmed) {
    return { label: 'Member', variant: 'secondary', canApply: false }
  }
  if (!application) {
    return { label: 'Apply Now', variant: 'default', canApply: true }
  }
  switch (application.status) {
    case 'Pending Review':
      return { label: 'Application Submitted', variant: 'soft', canApply: false }
    case 'Shortlisted':
      return { label: 'Shortlisted', variant: 'soft', canApply: false }
    case 'Interview Scheduled':
    case 'Interview Completed':
      return { label: 'Interview Scheduled', variant: 'soft', canApply: false }
    case 'Selected':
      return { label: 'Selected', variant: 'secondary', canApply: false }
    case 'Rejected':
      return { label: 'Application Closed', variant: 'outline', canApply: false }
    case 'Waitlisted':
      return { label: 'Waitlisted', variant: 'outline', canApply: false }
  }
}
