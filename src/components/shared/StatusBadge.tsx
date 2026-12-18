import { Badge } from '@/components/ui/badge'
import type { IdeaStatus, RecruitmentStatus } from '@/types/campus'

export function IdeaStatusBadge({ status }: { status: IdeaStatus }) {
  const variantMap: Record<
    IdeaStatus,
    'slate' | 'sky' | 'amber' | 'default' | 'emerald'
  > = {
    Proposed: 'slate',
    'Under Discussion': 'sky',
    'Under Review': 'amber',
    Approved: 'default',
    Implemented: 'emerald',
  }
  return <Badge variant={variantMap[status]}>{status}</Badge>
}

export function ProjectStatusBadge({ status }: { status: RecruitmentStatus }) {
  const variantMap: Record<
    RecruitmentStatus,
    'emerald' | 'default' | 'slate' | 'sky'
  > = {
    Recruiting: 'emerald',
    'In Progress': 'default',
    'Team Full': 'slate',
    Completed: 'sky',
  }
  return <Badge variant={variantMap[status]}>{status}</Badge>
}

