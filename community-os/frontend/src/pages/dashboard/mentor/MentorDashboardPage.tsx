
import MentorDashboard from "./MentorDashboard";

import { useMentorDashboard } from "@/features/mentor-dashboard/hooks/useMentorDashboard";

export default function MentorDashboardPage() {
  const {
    data,
    isLoading,
    isAvailable,
    isPreview,
  } = useMentorDashboard();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto size-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-sm text-slate-500">
            Loading mentor dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!isAvailable || !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-50 text-2xl dark:bg-amber-500/10">
            !
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
            Mentor Dashboard Unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            No active mentor account is currently available.
            Please check your mentor account or contact the administrator.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isPreview && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          Development Preview: Displaying illustrative mentor dashboard data.
          This is not production account data.
        </div>
      )}

      <MentorDashboard data={data} />
    </div>
  );
}
