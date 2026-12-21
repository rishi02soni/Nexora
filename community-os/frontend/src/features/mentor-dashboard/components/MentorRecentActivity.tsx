
import type { MentorActivity } from "../types/mentor-dashboard.types";

interface MentorRecentActivityProps {
  activities: MentorActivity[];
  isPreview?: boolean;
}

export default function MentorRecentActivity({
  activities,
  isPreview = false,
}: MentorRecentActivityProps) {
  const sortedActivities = [...activities].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime(),
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Recent Activity
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Latest updates from your mentoring workspace
        </p>
      </div>

      {sortedActivities.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No recent activity available.
        </p>
      ) : (
        <div className="space-y-4">
          {sortedActivities.map((activity) => (
            <div
              key={activity.id}
              className="flex gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 dark:border-slate-800"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                {activity.type
                  .split("_")
                  .map((word) => word[0])
                  .join("")
                  .slice(0, 2)}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {activity.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {activity.description}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {new Date(activity.createdAt).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>

              {typeof activity.points === "number" && (
                <span className="shrink-0 text-xs font-semibold text-emerald-600">
                  +{activity.points} pts
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {isPreview && (
        <p className="mt-4 text-xs text-amber-600 dark:text-amber-400">
          Demo preview · Activity is illustrative.
        </p>
      )}
    </section>
  );
}
