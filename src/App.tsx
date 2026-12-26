import { lazy, Suspense, type ReactNode } from 'react'
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LandingLayout } from '@/components/landing/LandingShell'
import { AppLayout } from '@/components/layout/AppLayout'
import { ToastViewport } from '@/components/ui/toast-viewport'
import { CampusProvider } from '@/context/CampusContext'

// Each page is loaded only when it is first opened, so the first visit downloads less JavaScript.
const LandingPage = lazy(() => import('@/pages/LandingPage').then((m) => ({ default: m.LandingPage })))
const AboutFeaturesPage = lazy(() =>
  import('@/pages/about/AboutFeaturesPage').then((m) => ({ default: m.AboutFeaturesPage })),
)
const AboutHowItWorksPage = lazy(() =>
  import('@/pages/about/AboutHowItWorksPage').then((m) => ({ default: m.AboutHowItWorksPage })),
)
const AboutClubsPage = lazy(() =>
  import('@/pages/about/AboutClubsPage').then((m) => ({ default: m.AboutClubsPage })),
)
const AboutFaqPage = lazy(() =>
  import('@/pages/about/AboutFaqPage').then((m) => ({ default: m.AboutFaqPage })),
)
const DiscoverPage = lazy(() => import('@/pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage })))
const AdminPage = lazy(() => import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage })))
const AuthPage = lazy(() => import('@/pages/AuthPage').then((m) => ({ default: m.AuthPage })))
const HomePage = lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })))
const IdeasPage = lazy(() => import('@/pages/IdeasPage').then((m) => ({ default: m.IdeasPage })))
const IdeaDetailPage = lazy(() => import('@/pages/IdeaDetailPage').then((m) => ({ default: m.IdeaDetailPage })))
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })))
const ProjectDetailPage = lazy(() =>
  import('@/pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })),
)
const ExperiencesPage = lazy(() => import('@/pages/ExperiencesPage').then((m) => ({ default: m.ExperiencesPage })))
const ExperienceDetailPage = lazy(() =>
  import('@/pages/ExperienceDetailPage').then((m) => ({ default: m.ExperienceDetailPage })),
)
const DiscussionsPage = lazy(() => import('@/pages/DiscussionsPage').then((m) => ({ default: m.DiscussionsPage })))
const DiscussionDetailPage = lazy(() =>
  import('@/pages/DiscussionDetailPage').then((m) => ({ default: m.DiscussionDetailPage })),
)
const ClubsPage = lazy(() => import('@/pages/ClubsPage').then((m) => ({ default: m.ClubsPage })))
const ClubDetailPage = lazy(() => import('@/pages/ClubDetailPage').then((m) => ({ default: m.ClubDetailPage })))
const SavedPage = lazy(() => import('@/pages/SavedPage').then((m) => ({ default: m.SavedPage })))
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const CreatePostPage = lazy(() => import('@/pages/CreatePostPage').then((m) => ({ default: m.CreatePostPage })))

function PageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-live="polite">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#FFD54F]/30 border-t-[#FFD54F]" />
      <span className="sr-only">Loading page…</span>
    </div>
  )
}

function Standalone({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<PageFallback />}>{children}</Suspense>
      <ToastViewport />
    </>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Standalone><LandingLayout /></Standalone>}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about/features" element={<AboutFeaturesPage />} />
        <Route path="/about/how-it-works" element={<AboutHowItWorksPage />} />
        <Route path="/about/clubs" element={<AboutClubsPage />} />
        <Route path="/about/faq" element={<AboutFaqPage />} />
      </Route>
      <Route path="/discover" element={<Standalone><DiscoverPage /></Standalone>} />
      <Route path="/login" element={<Standalone><AuthPage /></Standalone>} />
      <Route path="/admin/*" element={<Standalone><AdminPage /></Standalone>} />
      <Route
        path="*"
        element={
          <AppLayout>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/dashboard" element={<HomePage />} />
                <Route path="/ideas" element={<IdeasPage />} />
                <Route path="/ideas/:id" element={<IdeaDetailPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:id" element={<ProjectDetailPage />} />
                <Route path="/experiences" element={<ExperiencesPage />} />
                <Route path="/experiences/:id" element={<ExperienceDetailPage />} />
                <Route path="/discussions" element={<DiscussionsPage />} />
                <Route path="/discussions/:id" element={<DiscussionDetailPage />} />
                <Route path="/clubs" element={<ClubsPage />} />
                <Route path="/clubs/:id" element={<ClubDetailPage />} />
                <Route path="/saved" element={<SavedPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/create" element={<CreatePostPage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Suspense>
          </AppLayout>
        }
      />
    </Routes>
  )
}

// Hash routing (/#/ideas) is only for static previews that can't rewrite URLs.
const Router = import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter

export function App() {
  return (
    <CampusProvider>
      <Router>
        <AppRoutes />
      </Router>
    </CampusProvider>
  )
}

export default App
