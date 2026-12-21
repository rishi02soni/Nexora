
import type { MentorAvailabilitySlot } from "@/features/mentors/types/mentor.types";

interface MentorAvailabilityProps {
  availability: MentorAvailabilitySlot[];
  timezone: string;
  isPreview?: boolean;
}

const days = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

export default function MentorAvailability({
  availability,
  timezone,
  isPreview = false,
}: MentorAvailabilityProps) {
  const activeSlots = availability.filter((slot) => slot.enabled);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          My Availability
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Your weekly mentoring schedule
        </p>
      </div>

      <div className="mb-4 rounded-xl bg-blue-50 p-3 dark:bg-blue-500/10">
        <p className="text-xs text-slate-500">Timezone</p>
        <p className="mt-1 text-sm font-semibold text-blue-700 dark:text-blue-400">
          {timezone}
        </p>
      </div>

      <div className="space-y-3">
        {days.map((day) => {
          const daySlots = activeSlots.filter((slot) => slot.day === day);

          return (
            <div
              key={day}
              className="flex flex-col gap-2 rounded-xl border border-slate-100 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
            >
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {day.charAt(0) + day.slice(1).toLowerCase()}
              </span>

              {daySlots.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {daySlots.map((slot) => (
                    <span
                      key={slot.id}
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                    >
                      {slot.startTime} - {slot.endTime}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-slate-400">
                  Not available
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        {activeSlots.length} active availability slots
      </p>

      {isPreview && (
        <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
          Demo preview · Availability is illustrative.
        </p>
      )}
    </section>
  );
}
