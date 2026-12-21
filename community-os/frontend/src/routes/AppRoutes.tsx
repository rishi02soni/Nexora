
import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router-dom"

import PublicLayout from "@/layouts/PublicLayout"
import AuthLayout from "@/layouts/AuthLayout"
import DashboardLayout from "@/layouts/DashboardLayout"

import ProtectedRoute from "@/routes/ProtectedRoute"
import RoleRoute from "@/routes/RoleRoute"
import DashboardRedirect from "@/routes/DashboardRedirect"

import HomePage from "@/pages/public/HomePage"
import NotFoundPage from "@/pages/public/NotFoundPage"

import LoginPage from "@/pages/auth/LoginPage"
import RegisterPage from "@/pages/auth/RegisterPage"
import UnauthorizedPage from "@/pages/auth/UnauthorizedPage"
import AccountStatusPage from "@/pages/auth/AccountStatusPage"

// ========================================
// Admin Dashboard
// ========================================

const AdminDashboardPage = lazy(
  () => import("@/pages/dashboard/admin/AdminDashboard"),
)

// ========================================
// Admin Management Pages
// ========================================

const CohortsPage = lazy(
  () => import("@/pages/dashboard/admin/CohortsPage"),
)

const CohortDetailsPage = lazy(
  () => import("@/pages/dashboard/admin/CohortDetailsPage"),
)

const StudentsPage = lazy(
  () => import("@/pages/dashboard/admin/StudentsPage"),
)

const StudentDetailsPage = lazy(
  () => import("@/pages/dashboard/admin/StudentDetailsPage"),
)

const MentorsPage = lazy(
  () => import("@/pages/dashboard/admin/MentorsPage"),
)

const MentorDetailsPage = lazy(
  () => import("@/pages/dashboard/admin/MentorDetailsPage"),
)

const AdminCoursesPage = lazy(
  () => import("@/pages/dashboard/admin/AdminCoursesPage"),
)

const CourseCurriculumPage = lazy(
  () => import("@/pages/dashboard/admin/CourseCurriculumPage"),
)

// ========================================
// Development-only Dashboard Layout
// ========================================

const DevDashboardLayout = import.meta.env.DEV
  ? lazy(() => import("@/layouts/DevDashboardLayout"))
  : null

// ========================================
// Student Dashboard Preview
// ========================================

const StudentDashboardPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/student/StudentDashboardPage"))
  : null

// ========================================
// Mentor Dashboard Preview
// ========================================

const MentorDashboardPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/mentor/MentorDashboardPage"))
  : null

const MentorStudentsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/mentor/MentorStudentsPage"))
  : null

const MentorSessionsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/mentor/MentorSessionsPage"))
  : null

const MentorAssignmentsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/mentor/MentorAssignmentsPage"))
  : null

// ========================================
// Route Loading
// ========================================

function RouteLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  )
}

// ========================================
// Production Placeholders
// ========================================

function StudentDashboardPlaceholder() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Student Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Student dashboard is being connected to the backend.
      </p>
    </div>
  )
}

function MentorDashboardPlaceholder() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Mentor Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Mentor dashboard is being connected to the backend.
      </p>
    </div>
  )
}

// ========================================
// Application Routes
// ========================================

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoading />}>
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

        <Route
          path="/account-status"
          element={<AccountStatusPage />}
        />

        <Route
          path="/unauthorized"
          element={<UnauthorizedPage />}
        />

        {/* Protected Application Routes */}

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route
              path="/dashboard"
              element={<DashboardRedirect />}
            />

            {/* Admin Production Routes */}

            <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
              <Route
                path="/dashboard/admin"
                element={<AdminDashboardPage />}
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

              <Route
                path="/dashboard/admin/courses"
                element={<AdminCoursesPage />}
              />

              <Route
                path="/dashboard/admin/courses/:courseId/curriculum"
                element={<CourseCurriculumPage />}
              />
            </Route>

            {/* Student Production Route */}

            <Route element={<RoleRoute allowedRoles={["STUDENT"]} />}>
              <Route
                path="/dashboard/student"
                element={<StudentDashboardPlaceholder />}
              />
            </Route>

            {/* Mentor Production Route */}

            <Route element={<RoleRoute allowedRoles={["MENTOR"]} />}>
              <Route
                path="/dashboard/mentor"
                element={<MentorDashboardPlaceholder />}
              />
            </Route>
          </Route>
        </Route>

        {/* Development-only Preview Routes */}

        {import.meta.env.DEV &&
          DevDashboardLayout &&
          StudentDashboardPage &&
          MentorDashboardPage &&
          MentorStudentsPage &&
          MentorSessionsPage &&
          MentorAssignmentsPage && (
            <Route element={<DevDashboardLayout />}>
              <Route
                path="/dev/admin"
                element={<AdminDashboardPage />}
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

              <Route
                path="/dev/admin/courses"
                element={<AdminCoursesPage />}
              />

              <Route
                path="/dev/admin/courses/:courseId/curriculum"
                element={<CourseCurriculumPage />}
              />

              {/* Legacy Development Routes */}

              <Route
                path="/dev/cohorts"
                element={<CohortsPage />}
              />

              <Route
                path="/dev/cohorts/:cohortId"
                element={<CohortDetailsPage />}
              />

              <Route
                path="/dev/students"
                element={<StudentsPage />}
              />

              <Route
                path="/dev/students/:studentId"
                element={<StudentDetailsPage />}
              />

              <Route
                path="/dev/mentors"
                element={<MentorsPage />}
              />

              <Route
                path="/dev/mentors/:mentorId"
                element={<MentorDetailsPage />}
              />

              <Route
                path="/dev/student"
                element={<StudentDashboardPage />}
              />

              <Route
                path="/dev/mentor"
                element={<MentorDashboardPage />}
              />

              <Route
                path="/dev/mentor/students"
                element={<MentorStudentsPage />}
              />

              <Route
                path="/dev/mentor/sessions"
                element={<MentorSessionsPage />}
              />

              <Route
                path="/dev/mentor/assignments"
                element={<MentorAssignmentsPage />}
              />
            </Route>
          )}

        {/* Not Found */}

        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
