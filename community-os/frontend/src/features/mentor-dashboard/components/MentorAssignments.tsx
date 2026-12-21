
import type { Cohort } from "@/features/cohorts/types/cohort.types";
import type { MentorDashboardAssignment } from "../types/mentor-dashboard.types";

interface MentorAssignmentsProps {
  assignments: MentorDashboardAssignment[];
  cohorts: Cohort[];
  isPreview?: boolean;
}

export default function MentorAssignments({
  assignments,
  cohorts,
  isPreview = false,
}: MentorAssignmentsProps) {
  const pendingCount = assignments.reduce(
    (total, assignment) => total + assignment.pendingReviews,
    0,
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Assignments
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track student submissions and reviews
          </p>
        </div>

        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
          {pendingCount} Pending Reviews
        </span>
      </div>

      {assignments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No assignments available.
        </p>
      ) : (
        <div className="space-y-3">
          {assignments.map((assignment) => {
            const cohort = cohorts.find(
              (item) => item.id === assignment.cohortId,
            );

            return (
              <div
                key={assignment.id}
                className="rounded-xl border border-slate-100 p-4 dark:border-slate-800"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {assignment.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {cohort?.name ?? "Cohort"}
                    </p>
                  </div>

                  <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {assignment.status}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span>
                    Total submissions: {assignment.totalSubmissions}
                  </span>

                  <span>
                    Pending reviews: {assignment.pendingReviews}
                  </span>

                  <span>
                    Reviewed: {assignment.reviewedSubmissions}
                  </span>

                  <span>
                    Due:{" "}
                    {new Date(assignment.dueDate).toLocaleDateString(
                      "en-IN",
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isPreview && (
        <p className="mt-4 text-xs text-amber-600 dark:text-amber-400">
          Demo preview · Assignment data is illustrative.
        </p>
      )}
    </section>
  );
}
