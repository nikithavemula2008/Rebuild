import { ClubsSection } from '@/components/landing/ClubsSection'
import { LandingSubpageLayout } from '@/components/landing/LandingShell'

export function AboutClubsPage() {
  return (
    <LandingSubpageLayout title="Clubs" pageTitle="Clubs · REBUILT">
      <ClubsSection />
    </LandingSubpageLayout>
  )
}
