
import type { Cohort } from "@/features/cohorts/types/cohort.types";
import type {
  MentorDashboardOverview,
  MentorCohortPerformance,
} from "../types/mentor-dashboard.types";

interface MentorPerformanceProps {
  overview: MentorDashboardOverview;
  cohortPerformance: MentorCohortPerformance[];
  cohorts: Cohort[];
}

export default function MentorPerformance({
  overview,
  cohortPerformance,
  cohorts,
}: MentorPerformanceProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Performance Overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Your mentoring performance and cohort progress
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-500/10">
          <p className="text-sm text-slate-500">Attendance Rate</p>
          <p className="mt-2 text-2xl font-bold text-blue-700 dark:text-blue-400">
            {overview.attendancePercentage}%
          </p>
        </div>

        <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
          <p className="text-sm text-slate-500">Completion Rate</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {overview.completionRate}%
          </p>
        </div>

        <div className="rounded-xl bg-violet-50 p-4 dark:bg-violet-500/10">
          <p className="text-sm text-slate-500">Average Rating</p>
          <p className="mt-2 text-2xl font-bold text-violet-700 dark:text-violet-400">
            {overview.averageRating.toFixed(1)} / 5
          </p>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">
          Cohort Progress
        </h3>

        {cohortPerformance.length === 0 ? (
          <p className="text-sm text-slate-500">
            No cohort performance data available.
          </p>
        ) : (
          <div className="space-y-5">
            {cohortPerformance.map((item) => {
              const cohort = cohorts.find(
                (entry) => entry.id === item.cohortId,
              );

              const progress = Math.min(
                100,
                Math.max(0, item.averageProgress),
              );

              return (
                <div key={item.cohortId}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {cohort?.name ?? "Cohort"}
                    </span>

                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {progress}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {item.activeStudents}/{item.enrolledStudents} active
                    students · {item.completedSessions}/
                    {item.totalSessions} sessions completed
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
