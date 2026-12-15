import { lazy, Suspense } from "react"
import { Routes, Route } from "react-router-dom"
import { LoaderCircle } from "lucide-react"

// Layouts
import PublicLayout from "@/layouts/PublicLayout"
import AuthLayout from "@/layouts/AuthLayout"
import DashboardLayout from "@/layouts/DashboardLayout"

// Public Pages
import HomePage from "@/pages/public/HomePage"
import NotFoundPage from "@/pages/public/NotFoundPage"

// Authentication Pages
import LoginPage from "@/pages/auth/LoginPage"
import RegisterPage from "@/pages/auth/RegisterPage"
import UnauthorizedPage from "@/pages/auth/UnauthorizedPage"
import AccountStatusPage from "@/pages/auth/AccountStatusPage"

// Route Guards
import ProtectedRoute from "@/routes/ProtectedRoute"
import RoleRoute from "@/routes/RoleRoute"
import DashboardRedirect from "@/routes/DashboardRedirect"

// ========================================
// Lazy Loaded Admin Pages
// ========================================

const AdminDashboard = lazy(
  () => import("@/pages/dashboard/admin/AdminDashboard")
)

const CohortsPage = lazy(
  () => import("@/pages/dashboard/admin/CohortsPage")
)

const CohortDetailsPage = lazy(
  () => import("@/pages/dashboard/admin/CohortDetailsPage")
)

const StudentsPage = lazy(
  () => import("@/pages/dashboard/admin/StudentsPage")
)

const StudentDetailsPage = lazy(
  () => import("@/pages/dashboard/admin/StudentDetailsPage")
)

const MentorsPage = lazy(
  () => import("@/pages/dashboard/admin/MentorsPage")
)

const MentorDetailsPage = lazy(
  () => import("@/pages/dashboard/admin/MentorDetailsPage")
)

// ========================================
// Student Development Dashboard
// ========================================

const StudentDashboardPage = import.meta.env.DEV
  ? lazy(
      () =>
        import("@/pages/dashboard/student/StudentDashboardPage")
    )
  : null

// ========================================
// Development Layout
// ========================================

const DevDashboardLayout = import.meta.env.DEV
  ? lazy(() => import("@/layouts/DevDashboardLayout"))
  : null

// ========================================
// Global Page Loader
// ========================================

function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-screen items-center justify-center bg-zinc-950 text-white"
    >
      <div className="flex flex-col items-center gap-4">
        <LoaderCircle
          size={36}
          className="animate-spin text-indigo-500"
        />

        <h2 className="text-lg font-bold tracking-widest">
          NEXORA
        </h2>

        <p className="text-sm text-zinc-400">
          Loading your workspace...
        </p>
      </div>
    </div>
  )
}

// ========================================
// Pending Workspace
// ========================================

function WorkspacePending({
  title,
  message,
}: {
  title: string
  message: string
}) {
  return (
    <div className="flex min-h-100 items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
        <h1 className="text-xl font-bold text-white">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          {message}
        </p>
      </div>
    </div>
  )
}

// ========================================
// Application Routes
// ========================================

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>

        {/* Public Routes */}

        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
        </Route>

        {/* Authentication Routes */}

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected Routes */}

        <Route element={<ProtectedRoute />}>

          <Route
            path="/dashboard"
            element={<DashboardRedirect />}
          />

          <Route
            path="/unauthorized"
            element={<UnauthorizedPage />}
          />

          <Route
            path="/account-status"
            element={<AccountStatusPage />}
          />

          {/* Protected Admin Routes */}

          <Route
            element={<RoleRoute allowedRoles={["ADMIN"]} />}
          >
            <Route element={<DashboardLayout />}>

              <Route
                path="/dashboard/admin"
                element={<AdminDashboard />}
              />

              <Route
                path="/dashboard/admin/cohorts"
                element={<CohortsPage />}
              />

              <Route
                path="/dashboard/admin/cohorts/:cohortId"
                element={<CohortDetailsPage />}
              />

              <Route
                path="/dashboard/admin/students"
                element={<StudentsPage />}
              />

              <Route
                path="/dashboard/admin/students/:studentId"
                element={<StudentDetailsPage />}
              />

              <Route
                path="/dashboard/admin/mentors"
                element={<MentorsPage />}
              />

              <Route
                path="/dashboard/admin/mentors/:mentorId"
                element={<MentorDetailsPage />}
              />

            </Route>
          </Route>

          {/* Protected Student Routes */}

          <Route
            element={<RoleRoute allowedRoles={["STUDENT"]} />}
          >
            <Route element={<DashboardLayout />}>

              <Route
                path="/dashboard/student"
                element={
                  <WorkspacePending
                    title="Student Workspace"
                    message="Secure student dashboard access requires backend authentication and API integration."
                  />
                }
              />

            </Route>
          </Route>

          {/* Protected Mentor Routes */}

          <Route
            element={<RoleRoute allowedRoles={["MENTOR"]} />}
          >
            <Route element={<DashboardLayout />}>

              <Route
                path="/dashboard/mentor"
                element={
                  <WorkspacePending
                    title="Mentor Workspace"
                    message="The mentor dashboard is currently under development."
                  />
                }
              />

            </Route>
          </Route>

        </Route>

        {/* Development Preview Routes */}

        {import.meta.env.DEV &&
          DevDashboardLayout &&
          StudentDashboardPage && (
            <Route element={<DevDashboardLayout />}>

              {/* Admin Preview */}

              <Route
                path="/dev/admin"
                element={<AdminDashboard />}
              />

              <Route
                path="/dev/admin/cohorts"
                element={<CohortsPage />}
              />

              <Route
                path="/dev/admin/cohorts/:cohortId"
                element={<CohortDetailsPage />}
              />

              <Route
                path="/dev/admin/students"
                element={<StudentsPage />}
              />

              <Route
                path="/dev/admin/students/:studentId"
                element={<StudentDetailsPage />}
              />

              <Route
                path="/dev/admin/mentors"
                element={<MentorsPage />}
              />

              <Route
                path="/dev/admin/mentors/:mentorId"
                element={<MentorDetailsPage />}
              />

              {/* Student Preview */}

              <Route
                path="/dev/student"
                element={<StudentDashboardPage />}
              />

              {/* Mentor Preview Placeholder */}

              <Route
                path="/dev/mentor"
                element={
                  <WorkspacePending
                    title="Mentor Dashboard"
                    message="The mentor workspace will be implemented in Phase 10, including assigned cohorts, students, sessions, assignments and performance analytics."
                  />
                }
              />

            </Route>
          )}

        {/* 404 Not Found */}

        <Route path="*" element={<NotFoundPage />} />

      </Routes>
    </Suspense>
  )
}