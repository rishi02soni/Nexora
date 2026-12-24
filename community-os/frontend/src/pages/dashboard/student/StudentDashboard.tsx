
import {
  LayoutDashboard,
  Clock3,
  Info,
} from "lucide-react";

import type {
  StudentDashboardData,
} from "@/features/student-dashboard/types/dashboard.types";

import {
  formatDashboardDate,
  formatDashboardTime,
} from "@/features/student-dashboard/services/dashboard.service";

// Dashboard Components

import WelcomeBanner from "@/features/student-dashboard/components/WelcomeBanner";
import StudentOverviewStats from "@/features/student-dashboard/components/StudentOverviewStats";
import CodingActivityHeatmap from "@/features/student-dashboard/components/CodingActivityHeatmap";
import CodingPerformanceChart from "@/features/student-dashboard/components/CodingPerformanceChart";
import CodingPlatformsOverview from "@/features/student-dashboard/components/CodingPlatformsOverview";
import MyCohorts from "@/features/student-dashboard/components/MyCohorts";
import UpcomingSessions from "@/features/student-dashboard/components/UpcomingSessions";
import PendingAssignments from "@/features/student-dashboard/components/PendingAssignments";
import LeaderboardPreview from "@/features/student-dashboard/components/LeaderboardPreview";
import RecentActivity from "@/features/student-dashboard/components/RecentActivity";
import DailyGoals from "@/features/student-dashboard/components/DailyGoals";
import Achievements from "@/features/student-dashboard/components/Achievements";
import StudentAttendanceHistory from "@/features/student-dashboard/components/StudentAttendanceHistory";

// ========================================
// Component Props
// ========================================

interface StudentDashboardProps {
  data: StudentDashboardData;
}

// ========================================
// Student Dashboard
// ========================================

export default function StudentDashboard({
  data,
}: StudentDashboardProps) {
  const {
    student,
    overview,
    cohorts,
    mentors,
    cohortProgress,
    codingActivity,
    codingPerformance,
    platforms,
    sessions,
    leaderboard,
    recentActivity,
    goals,
    achievements,
    isPreview,
    lastUpdatedAt,
  } = data;

  return (
    <div className="mx-auto w-full min-w-0 max-w-400 space-y-6 pb-8">

      {/* ========================================
          Dashboard Header
      ======================================== */}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10">
            <LayoutDashboard
              size={22}
              className="text-indigo-400"
            />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-white md:text-2xl">
              Student Dashboard
            </h1>

            <p className="mt-1 text-xs text-zinc-500 md:text-sm">
              Track your learning, coding and career growth.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <Clock3 size={14} />

          <span>
            Updated {formatDashboardDate(lastUpdatedAt)}
            {" · "}
            {formatDashboardTime(lastUpdatedAt)}
          </span>
        </div>
      </header>

      {/* ========================================
          Development Preview Notice
      ======================================== */}

      {isPreview && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">

          <Info
            size={17}
            className="mt-0.5 shrink-0 text-amber-400"
          />

          <div>
            <p className="text-xs font-semibold text-amber-400">
              Student Dashboard Preview
            </p>

            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              You are viewing an interactive frontend preview.
              Some learning and coding records are illustrative.
              Live platform synchronization and secure
              authentication require backend integration.
            </p>
          </div>
        </div>
      )}

      {/* ========================================
          Welcome Banner
      ======================================== */}

      <section aria-label="Welcome">
        <WelcomeBanner
          student={student}
          overview={overview}
          isPreview={isPreview}
        />
      </section>

      {/* ========================================
          Overview Statistics
      ======================================== */}

      <section aria-label="Student statistics">
        <StudentOverviewStats
          overview={overview}
        />
      </section>

      {/* ========================================
          Attendance History
      ======================================== */}

      <section aria-label="Student attendance">
        <StudentAttendanceHistory
          studentId={student.id}
          cohorts={cohorts}
        />
      </section>

      {/* ========================================
          Coding Activity Heatmap
      ======================================== */}

      <section
        aria-label="Coding activity"
        className="min-w-0"
      >
        <CodingActivityHeatmap
          activity={codingActivity}
          isPreview={isPreview}
        />
      </section>

      {/* ========================================
          Coding Performance and Goals
      ======================================== */}

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 2xl:grid-cols-12">

        <section
          aria-label="Coding performance"
          className="min-w-0 2xl:col-span-8"
        >
          <CodingPerformanceChart
            performance={codingPerformance}
            isPreview={isPreview}
          />
        </section>

        <section
          aria-label="Learning goals"
          className="min-w-0 2xl:col-span-4"
        >
          <DailyGoals
            goals={goals}
            isPreview={isPreview}
          />
        </section>
      </div>

      {/* ========================================
          Coding Platforms
      ======================================== */}

      <section
        aria-label="Connected coding platforms"
        className="min-w-0"
      >
        <CodingPlatformsOverview
          platforms={platforms}
          isPreview={isPreview}
        />
      </section>

      {/* ========================================
          Learning Workspace
      ======================================== */}

      <div className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Learning Workspace
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Manage your cohorts, sessions and assignments.
          </p>
        </div>

        {/* My Cohorts */}

        <section
          aria-label="My cohorts"
          className="min-w-0"
        >
          <MyCohorts
            cohorts={cohorts}
            cohortProgress={cohortProgress}
            mentors={mentors}
          />
        </section>

        {/* Sessions and Assignments */}

        <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-2">

          <section
            aria-label="Upcoming sessions"
            className="min-w-0"
          >
            <UpcomingSessions
              sessions={sessions}
              cohorts={cohorts}
              mentors={mentors}
              isPreview={isPreview}
            />
          </section>

          <section
            aria-label="Pending assignments"
            className="min-w-0"
          >
            <PendingAssignments
              cohorts={cohorts}
              studentId={student.id}
              isPreview={isPreview}
            />
          </section>
        </div>
      </div>

      {/* ========================================
          Community and Engagement
      ======================================== */}

      <div className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Community & Engagement
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Compete, stay consistent and celebrate your progress.
          </p>
        </div>

        {/* Community Leaderboard */}

        <section
          aria-label="Community leaderboard"
          className="min-w-0"
        >
          <LeaderboardPreview
            leaderboard={leaderboard}
            isPreview={isPreview}
          />
        </section>

        {/* Recent Activity and Achievements */}

        <div className="grid min-w-0 grid-cols-1 items-start gap-6 2xl:grid-cols-12">

          <section
            aria-label="Recent activity"
            className="min-w-0 2xl:col-span-5"
          >
            <RecentActivity
              activities={recentActivity}
              isPreview={isPreview}
            />
          </section>

          <section
            aria-label="Achievements"
            className="min-w-0 2xl:col-span-7"
          >
            <Achievements
              achievements={achievements}
              isPreview={isPreview}
            />
          </section>
        </div>
      </div>

      {/* ========================================
          Dashboard Footer
      ======================================== */}

      <footer className="border-t border-zinc-800 pt-5 text-center">

        <p className="text-xs font-medium tracking-wide text-zinc-400">
          NEXORA — Learn. Build. Compete. Grow.
        </p>

        <p className="mt-2 text-[11px] text-zinc-600">
          Your unified learning and developer workspace.
        </p>
      </footer>

    </div>
  );
}
