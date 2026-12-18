import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ToastViewport } from '@/components/ui/toast-viewport'
import { CampusProvider } from '@/context/CampusContext'
import { AuthPage } from '@/pages/AuthPage'
import { ClubDetailPage } from '@/pages/ClubDetailPage'
import { ClubsPage } from '@/pages/ClubsPage'
import { CreatePostPage } from '@/pages/CreatePostPage'
import { DiscoverPage } from '@/pages/DiscoverPage'
import { DiscussionDetailPage } from '@/pages/DiscussionDetailPage'
import { DiscussionsPage } from '@/pages/DiscussionsPage'
import { ExperienceDetailPage } from '@/pages/ExperienceDetailPage'
import { ExperiencesPage } from '@/pages/ExperiencesPage'
import { HomePage } from '@/pages/HomePage'
import { IdeaDetailPage } from '@/pages/IdeaDetailPage'
import { IdeasPage } from '@/pages/IdeasPage'
import { LandingPage } from '@/pages/LandingPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { ProjectDetailPage } from '@/pages/ProjectDetailPage'
import { ProjectsPage } from '@/pages/ProjectsPage'
import { SavedPage } from '@/pages/SavedPage'

function AppRoutes() {
  const location = useLocation()

  return (
    <div key={location.pathname} className="animate-page-enter">
      <Routes location={location}>
      <Route
        path="/"
        element={
          <>
            <LandingPage />
            <ToastViewport />
          </>
        }
      />
      <Route
        path="/discover"
        element={
          <>
            <DiscoverPage />
            <ToastViewport />
          </>
        }
      />
      <Route
        path="/login"
        element={
          <>
            <AuthPage />
            <ToastViewport />
          </>
        }
      />
      <Route
        path="*"
        element={
          <AppLayout>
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
          </AppLayout>
        }
      />
    </Routes>
    </div>
  )
}

export function App() {
  return (
    <CampusProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </CampusProvider>
  )
}

export default App
