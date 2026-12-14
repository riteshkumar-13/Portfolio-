import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { PublicLayout } from '@/components/layout/Layout';
import { Skeleton } from '@/components/ui/Primitives';

const HomePage = lazy(() => import('@/pages/public/HomePage'));
const AboutPage = lazy(() => import('@/pages/public/AboutPage'));
const AcademicsPage = lazy(() => import('@/pages/public/AcademicsPage'));
const ExperiencePage = lazy(() => import('@/pages/public/ExperiencePage'));
const ProjectsPage = lazy(() => import('@/pages/public/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('@/pages/public/ProjectDetailPage'));
const CertificationsPage = lazy(() => import('@/pages/public/CertificationsPage'));
const ResumePage = lazy(() => import('@/pages/public/ResumePage'));
const ContactPage = lazy(() => import('@/pages/public/ContactPage'));

const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminAcademicsPage = lazy(() => import('@/pages/admin/AdminAcademicsPage'));
const AdminProjectsPage = lazy(() => import('@/pages/admin/AdminProjectsPage'));
const AdminExperiencePage = lazy(() => import('@/pages/admin/AdminExperiencePage'));
const AdminDocumentsPage = lazy(() => import('@/pages/admin/AdminDocumentsPage'));
const AdminMessagesPage = lazy(() => import('@/pages/admin/AdminMessagesPage'));

function PageLoader() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-14 sm:px-6">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-60 w-full" />
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="font-mono text-sm font-bold text-accent">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-ink">Page Not Found</h1>
      <p className="mt-2 text-sm text-ink-muted">
        The route you requested does not exist on this portfolio.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
      >
        Back to Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route
                path="/"
                element={
                  <PublicLayout>
                    <HomePage />
                  </PublicLayout>
                }
              />
              <Route
                path="/about"
                element={
                  <PublicLayout>
                    <AboutPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/academics"
                element={
                  <PublicLayout>
                    <AcademicsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/experience"
                element={
                  <PublicLayout>
                    <ExperiencePage />
                  </PublicLayout>
                }
              />
              <Route
                path="/projects"
                element={
                  <PublicLayout>
                    <ProjectsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/projects/:slug"
                element={
                  <PublicLayout>
                    <ProjectDetailPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/certifications"
                element={
                  <PublicLayout>
                    <CertificationsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/resume"
                element={
                  <PublicLayout>
                    <ResumePage />
                  </PublicLayout>
                }
              />
              <Route
                path="/contact"
                element={
                  <PublicLayout>
                    <ContactPage />
                  </PublicLayout>
                }
              />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="academics" element={<AdminAcademicsPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="experience" element={<AdminExperiencePage />} />
                <Route path="documents" element={<AdminDocumentsPage />} />
                <Route path="messages" element={<AdminMessagesPage />} />
              </Route>

              {/* Fallback */}
              <Route
                path="*"
                element={
                  <PublicLayout>
                    <NotFoundPage />
                  </PublicLayout>
                }
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
