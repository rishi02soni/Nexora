
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import PublicLayout from "@/layouts/PublicLayout";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";

import ProtectedRoute from "@/routes/ProtectedRoute";
import RoleRoute from "@/routes/RoleRoute";
import DashboardRedirect from "@/routes/DashboardRedirect";

import HomePage from "@/pages/public/HomePage";
import NotFoundPage from "@/pages/public/NotFoundPage";

import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import UnauthorizedPage from "@/pages/auth/UnauthorizedPage";
import AccountStatusPage from "@/pages/auth/AccountStatusPage";

import ComingSoonPage from "@/pages/dashboard/ComingSoonPage";

// ========================================
// Admin Dashboard
// ========================================

const AdminDashboardPage = lazy(
  () => import("@/pages/dashboard/admin/AdminDashboard")
);

// ========================================
// Admin Management Pages
// ========================================

const AdminCoursesPage = lazy(
  () => import("@/pages/dashboard/admin/AdminCoursesPage")
);

const CohortsPage = lazy(
  () => import("@/pages/dashboard/admin/CohortsPage")
);

const CohortDetailsPage = lazy(
  () => import("@/pages/dashboard/admin/CohortDetailsPage")
);

const StudentsPage = lazy(
  () => import("@/pages/dashboard/admin/StudentsPage")
);

const StudentDetailsPage = lazy(
  () => import("@/pages/dashboard/admin/StudentDetailsPage")
);

const MentorsPage = lazy(
  () => import("@/pages/dashboard/admin/MentorsPage")
);

const MentorDetailsPage = lazy(
  () => import("@/pages/dashboard/admin/MentorDetailsPage")
);

const AdminSessionsPage = lazy(
  () => import("@/pages/dashboard/admin/AdminSessionsPage")
);

const AdminAssignmentsPage = lazy(
  () => import("@/pages/dashboard/admin/AdminAssignmentsPage")
);

const AdminCodingProfilesPage = lazy(
  () => import("@/pages/dashboard/admin/AdminCodingProfilesPage")
);

const AdminLeaderboardPage = lazy(
  () => import("@/pages/dashboard/admin/AdminLeaderboardPage")
);

const AdminAchievementsPage = lazy(
  () => import("@/pages/dashboard/admin/AdminAchievementsPage")
);

// ========================================
// Development Dashboard Layout
// ========================================

const DevDashboardLayout = import.meta.env.DEV
  ? lazy(() => import("@/layouts/DevDashboardLayout"))
  : null;

// ========================================
// Development Student Pages
// ========================================

const StudentDashboardPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/student/StudentDashboardPage"))
  : null;

const StudentAssignmentsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/student/StudentAssignmentsPage"))
  : null;

const StudentCohortsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/student/StudentCohortsPage"))
  : null;

const StudentSessionsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/student/StudentSessionsPage"))
  : null;

const StudentLearningPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/student/StudentLearningPage"))
  : null;

const StudentCourseLearningPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/student/StudentCourseLearningPage"))
  : null;

const StudentProgressPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/student/StudentProgressPage"))
  : null;

// ========================================
// Development Mentor Pages
// ========================================

const MentorDashboardPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/mentor/MentorDashboardPage"))
  : null;

const MentorCohortsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/mentor/MentorCohortsPage"))
  : null;

const MentorStudentsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/mentor/MentorStudentsPage"))
  : null;

const MentorSessionsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/mentor/MentorSessionsPage"))
  : null;

const MentorAssignmentsPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dashboard/mentor/MentorAssignmentsPage"))
  : null;

// ========================================
// Route Loading
// ========================================

function RouteLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  );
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
  );
}

function MentorDashboardPlaceholder() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Mentor Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Mentor dashboard is being connected to the backend.
      </p>
    </div>
  );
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

        {/* Protected Production Routes */}

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route
              path="/dashboard"
              element={<DashboardRedirect />}
            />

            {/* Admin Routes */}

            <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
              <Route
                path="/dashboard/admin"
                element={<AdminDashboardPage />}
              />

              <Route
                path="/dashboard/admin/courses"
                element={<AdminCoursesPage />}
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
                path="/dashboard/admin/sessions"
                element={<AdminSessionsPage />}
              />

              <Route
                path="/dashboard/admin/assignments"
                element={<AdminAssignmentsPage />}
              />

              <Route
                path="/dashboard/admin/profiles"
                element={<AdminCodingProfilesPage />}
              />

              <Route
                path="/dashboard/admin/leaderboard"
                element={<AdminLeaderboardPage />}
              />

              <Route
                path="/dashboard/admin/achievements"
                element={<AdminAchievementsPage />}
              />

              <Route
                path="/dashboard/admin/coming-soon"
                element={<ComingSoonPage />}
              />
            </Route>

            {/* Student Routes */}

            <Route element={<RoleRoute allowedRoles={["STUDENT"]} />}>
              <Route
                path="/dashboard/student"
                element={<StudentDashboardPlaceholder />}
              />

              <Route
                path="/dashboard/student/coming-soon"
                element={<ComingSoonPage />}
              />
            </Route>

            {/* Mentor Routes */}

            <Route element={<RoleRoute allowedRoles={["MENTOR"]} />}>
              <Route
                path="/dashboard/mentor"
                element={<MentorDashboardPlaceholder />}
              />

              <Route
                path="/dashboard/mentor/coming-soon"
                element={<ComingSoonPage />}
              />
            </Route>
          </Route>
        </Route>

        {/* Development Preview Routes */}

        {import.meta.env.DEV &&
          DevDashboardLayout &&
          StudentDashboardPage &&
          StudentAssignmentsPage &&
          StudentCohortsPage &&
          StudentSessionsPage &&
          StudentLearningPage &&
          StudentCourseLearningPage &&
          StudentProgressPage &&
          MentorDashboardPage &&
          MentorCohortsPage &&
          MentorStudentsPage &&
          MentorSessionsPage &&
          MentorAssignmentsPage && (
            <Route element={<DevDashboardLayout />}>
              {/* Admin Preview */}

              <Route
                path="/dev/admin"
                element={<AdminDashboardPage />}
              />

              <Route
                path="/dev/admin/courses"
                element={<AdminCoursesPage />}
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
                path="/dev/admin/sessions"
                element={<AdminSessionsPage />}
              />

              <Route
                path="/dev/admin/assignments"
                element={<AdminAssignmentsPage />}
              />

              <Route
                path="/dev/admin/profiles"
                element={<AdminCodingProfilesPage />}
              />

              <Route
                path="/dev/admin/leaderboard"
                element={<AdminLeaderboardPage />}
              />

              <Route
                path="/dev/admin/achievements"
                element={<AdminAchievementsPage />}
              />

              <Route
                path="/dev/admin/coming-soon"
                element={<ComingSoonPage />}
              />

              {/* Student Preview */}

              <Route
                path="/dev/student"
                element={<StudentDashboardPage />}
              />

              <Route
                path="/dev/student/assignments"
                element={<StudentAssignmentsPage />}
              />

              <Route
                path="/dev/student/cohorts"
                element={<StudentCohortsPage />}
              />

              <Route
                path="/dev/student/sessions"
                element={<StudentSessionsPage />}
              />

              <Route
                path="/dev/student/learning"
                element={<StudentLearningPage />}
              />

              <Route
                path="/dev/student/learning/:courseId"
                element={<StudentCourseLearningPage />}
              />

              <Route
                path="/dev/student/progress"
                element={<StudentProgressPage />}
              />

              <Route
                path="/dev/student/coming-soon"
                element={<ComingSoonPage />}
              />

              {/* Mentor Preview */}

              <Route
                path="/dev/mentor"
                element={<MentorDashboardPage />}
              />

              <Route
                path="/dev/mentor/cohorts"
                element={<MentorCohortsPage />}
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

              <Route
                path="/dev/mentor/coming-soon"
                element={<ComingSoonPage />}
              />
            </Route>
          )}

        {/* Not Found */}

        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
