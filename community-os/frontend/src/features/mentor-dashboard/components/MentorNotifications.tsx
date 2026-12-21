
import type { MentorNotification } from "../types/mentor-dashboard.types";

interface MentorNotificationsProps {
  notifications: MentorNotification[];
  isPreview?: boolean;
}

export default function MentorNotifications({
  notifications,
  isPreview = false,
}: MentorNotificationsProps) {
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const sortedNotifications = [...notifications].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime(),
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Notifications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Important updates and reminders
          </p>
        </div>

        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
          {unreadCount} Unread
        </span>
      </div>

      {sortedNotifications.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          You are all caught up!
        </p>
      ) : (
        <div className="space-y-3">
          {sortedNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`rounded-xl border p-4 ${
                notification.read
                  ? "border-slate-100 dark:border-slate-800"
                  : "border-blue-200 bg-blue-50/50 dark:border-blue-500/20 dark:bg-blue-500/5"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {notification.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(notification.createdAt).toLocaleString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    )}
                  </p>
                </div>

                {!notification.read && (
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-blue-600" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {isPreview && (
        <p className="mt-4 text-xs text-amber-600 dark:text-amber-400">
          Demo preview · Notifications are illustrative.
        </p>
      )}
    </section>
  );
}
