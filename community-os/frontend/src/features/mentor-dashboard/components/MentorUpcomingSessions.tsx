
import type { Cohort } from "@/features/cohorts/types/cohort.types";
import type { MentorDashboardSession } from "../types/mentor-dashboard.types";

interface MentorUpcomingSessionsProps {
  sessions: MentorDashboardSession[];
  cohorts: Cohort[];
  isPreview?: boolean;
}

export default function MentorUpcomingSessions({
  sessions,
  cohorts,
  isPreview = false,
}: MentorUpcomingSessionsProps) {
  const upcomingSessions = sessions
    .filter((session) => session.status === "UPCOMING")
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() -
        new Date(b.startTime).getTime(),
    );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Upcoming Sessions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your scheduled mentoring sessions
          </p>
        </div>

        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
          {upcomingSessions.length} Upcoming
        </span>
      </div>

      {upcomingSessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
          <p className="text-sm text-slate-500">
            No upcoming sessions scheduled.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {upcomingSessions.map((session) => {
            const cohort = cohorts.find(
              (item) => item.id === session.cohortId,
            );

            return (
              <div
                key={session.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
              >
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {session.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {cohort?.name ?? "Cohort"}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    {new Date(session.startTime).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      },
                    )}
                    {" · "}
                    {new Date(session.startTime).toLocaleTimeString(
                      "en-IN",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    )}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {session.attendeeCount}/{session.maxAttendees} attendees
                  </p>
                </div>

                <span className="w-fit rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                  {session.status}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {isPreview && (
        <p className="mt-4 text-xs text-amber-600 dark:text-amber-400">
          Demo preview · Session data is illustrative.
        </p>
      )}
    </section>
  );
}
