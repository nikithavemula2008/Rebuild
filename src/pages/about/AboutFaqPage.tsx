import { FaqSection } from '@/components/landing/FaqSection'
import { LandingSubpageLayout } from '@/components/landing/LandingShell'

export function AboutFaqPage() {
  return (
    <LandingSubpageLayout title="Frequently asked questions" pageTitle="FAQ · REBUILT">
      <FaqSection />
    </LandingSubpageLayout>
  )
}
