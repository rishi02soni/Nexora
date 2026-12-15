
import {
  CalendarDays,
  Clock,
  Video,
  BookOpen,
  Users,
  Code2,
  MessageCircle,
  Trophy,
  ExternalLink,
} from "lucide-react"

import type {
  LucideIcon,
} from "lucide-react"

import type {
  Cohort,
} from "@/features/cohorts/types/cohort.types"

import type {
  Mentor,
} from "@/features/mentors/types/mentor.types"

import type {
  DashboardSession,
  SessionType,
} from "../types/dashboard.types"

import {
  getUpcomingSessions,
  formatDashboardDate,
  formatDashboardTime,
  getSafeExternalUrl,
} from "../services/dashboard.service"

interface UpcomingSessionsProps {
  sessions: DashboardSession[]
  cohorts: Cohort[]
  mentors: Mentor[]
  isPreview?: boolean
}

const sessionConfig: Record<
  SessionType,
  {
    label: string
    icon: LucideIcon
    color: string
    background: string
  }
> = {
  LECTURE: {
    label: "Lecture",
    icon: BookOpen,
    color: "text-indigo-400",
    background: "bg-indigo-500/10",
  },

  WORKSHOP: {
    label: "Workshop",
    icon: Code2,
    color: "text-sky-400",
    background: "bg-sky-500/10",
  },

  DOUBT_SESSION: {
    label: "Doubt Session",
    icon: MessageCircle,
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
  },

  MOCK_INTERVIEW: {
    label: "Mock Interview",
    icon: Users,
    color: "text-orange-400",
    background: "bg-orange-500/10",
  },

  MENTORSHIP: {
    label: "Mentorship",
    icon: Users,
    color: "text-violet-400",
    background: "bg-violet-500/10",
  },

  CONTEST: {
    label: "Contest",
    icon: Trophy,
    color: "text-amber-400",
    background: "bg-amber-500/10",
  },
}

function getSessionDuration(
  startTime: string,
  endTime: string
): string {
  const minutes = Math.round(
    (
      new Date(endTime).getTime() -
      new Date(startTime).getTime()
    ) / 60_000
  )

  if (
    !Number.isFinite(minutes) ||
    minutes <= 0
  ) {
    return "Duration unavailable"
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours === 0) {
    return `${minutes} min`
  }

  return remainingMinutes > 0
    ? `${hours}h ${remainingMinutes}m`
    : `${hours}h`
}

export default function UpcomingSessions({
  sessions,
  cohorts,
  mentors,
  isPreview = false,
}: UpcomingSessionsProps) {
  const upcomingSessions =
    getUpcomingSessions(sessions)

  return (
    <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6">

      {/* Header */}

      <div className="mb-6 flex items-start justify-between gap-3">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Upcoming Sessions
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Stay updated with your learning schedule.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10">
          <CalendarDays
            size={21}
            className="text-sky-400"
          />
        </div>

      </div>

      {/* Session Count */}

      <div className="mb-5 flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">

        <div className="flex items-center gap-3">
          <Video
            size={20}
            className="text-indigo-400"
          />

          <span className="text-sm text-zinc-300">
            Scheduled Sessions
          </span>
        </div>

        <span className="text-xl font-bold text-white">
          {upcomingSessions.length}
        </span>

      </div>

      {/* Empty State */}

      {upcomingSessions.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-700 p-9 text-center">

          <CalendarDays
            size={34}
            className="mx-auto mb-3 text-zinc-600"
          />

          <h3 className="text-sm font-semibold text-zinc-300">
            No upcoming sessions
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-zinc-500">
            Scheduled sessions for your enrolled cohorts
            will appear here.
          </p>

        </div>
      )}

      {/* Sessions */}

      <div className="space-y-3">

        {upcomingSessions.map((session) => {
          const config = sessionConfig[session.type]
          const Icon = config.icon

          const cohort = cohorts.find(
            (item) => item.id === session.cohortId
          )

          const mentor = mentors.find(
            (item) => item.id === session.mentorId
          )

          const meetingUrl = getSafeExternalUrl(
            session.meetingUrl
          )

          const isLive = session.status === "LIVE"

          return (
            <article
              key={session.id}
              className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4 transition-colors hover:border-zinc-700"
            >

              <div className="flex items-start gap-3">

                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.background}`}>
                  <Icon
                    size={20}
                    className={config.color}
                  />
                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">

                    <span className={`text-[10px] font-medium ${config.color}`}>
                      {config.label}
                    </span>

                    {isLive && (
                      <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-400">
                        Live
                      </span>
                    )}

                  </div>

                  <h3 className="mt-1 wrap-break-word text-sm font-semibold text-white">
                    {session.title}
                  </h3>

                  <p className="mt-1 text-xs text-zinc-500">
                    {cohort?.name ?? "Cohort unavailable"}
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {session.description}
                  </p>

                </div>

              </div>

              {/* Schedule */}

              <div className="mt-4 space-y-2 rounded-lg bg-zinc-900/60 p-3">

                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <CalendarDays size={14} />

                  {formatDashboardDate(
                    session.startTime
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                  <Clock size={14} />

                  {formatDashboardTime(session.startTime)}
                  {" â€” "}
                  {formatDashboardTime(session.endTime)}

                  <span className="text-zinc-600">
                    Â·
                  </span>

                  {getSessionDuration(
                    session.startTime,
                    session.endTime
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <Users size={14} />

                  {mentor?.fullName ?? "Mentor unavailable"}
                </div>

              </div>

              {/* Join Action */}

              <div className="mt-4">

                {!isPreview && isLive && meetingUrl ? (
                  <a
                    href={meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-indigo-500"
                  >
                    <Video size={15} />
                    Join Session
                    <ExternalLink size={13} />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs text-zinc-500"
                  >
                    <Video size={15} />

                    {isPreview
                      ? "Preview Session"
                      : "Session not available to join"}
                  </button>
                )}

              </div>

            </article>
          )
        })}

      </div>

      {isPreview && (
        <p className="mt-4 text-[11px] leading-relaxed text-zinc-600">
          Session schedules are illustrative.
          Live meeting integration is pending.
        </p>
      )}

    </section>
  )
}
