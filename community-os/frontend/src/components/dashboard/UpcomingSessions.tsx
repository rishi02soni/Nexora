
import {
  CalendarDays,
  Clock,
  Video,
  UserRound,
} from "lucide-react"

import type {
  SessionSummary,
} from "@/features/dashboard/types/dashboard.types"

interface UpcomingSessionsProps {
  sessions: SessionSummary[]
}

export default function UpcomingSessions({
  sessions,
}: UpcomingSessionsProps) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">

      <div className="mb-6 flex items-center gap-3">
        <CalendarDays
          size={21}
          className="text-indigo-400"
        />

        <div>
          <h2 className="text-lg font-semibold text-white">
            Upcoming Sessions
          </h2>

          <p className="mt-1 text-xs text-zinc-400">
            Scheduled learning activities
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {sessions.map((session) => (
          <article
            key={session.id}
            className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-4 transition hover:border-indigo-500/30"
          >
            <div className="flex items-start gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10">
                <Video
                  size={19}
                  className="text-indigo-400"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-white">
                  {session.title}
                </h3>

                <p className="mt-1 text-xs text-zinc-400">
                  {session.cohort}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-500">

                  <span className="flex items-center gap-1">
                    <CalendarDays size={13} />

                    {new Date(
                      `${session.date}T00:00:00`
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>

                  <span className="flex items-center gap-1">
                    <Clock size={13} />
                    {session.time}
                  </span>

                  <span className="flex items-center gap-1">
                    <UserRound size={13} />
                    {session.mentor}
                  </span>

                </div>

                <span className="mt-3 inline-block rounded-full bg-indigo-500/10 px-2 py-1 text-[10px] font-medium text-indigo-400">
                  {session.type}
                </span>
              </div>

            </div>
          </article>
        ))}

        {sessions.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            No upcoming sessions.
          </p>
        )}
      </div>

    </section>
  )
}
