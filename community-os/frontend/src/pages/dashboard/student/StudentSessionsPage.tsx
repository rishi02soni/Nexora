import { useMemo, useState } from "react"
import {
  CalendarDays,
  Clock,
  Video,
  Users,
  Search,
  BookOpen,
  CheckCircle2,
  XCircle,
  PlayCircle,
  ExternalLink,
  CalendarClock,
  GraduationCap,
} from "lucide-react"

import { useStudentStore } from "@/stores/student.store"
import { useCohortStore } from "@/stores/cohort.store"
import { useMentorSessionStore } from "@/stores/mentor-session.store"
import { useMentorStore } from "@/stores/mentor.store"

import type {
  MentorDashboardSession,
  MentorSessionStatus,
} from "@/features/mentor-dashboard/types/mentor-dashboard.types"

type SessionFilter =
  | "ALL"
  | "UPCOMING"
  | "LIVE"
  | "COMPLETED"
  | "CANCELLED"

const filters: SessionFilter[] = [
  "ALL",
  "UPCOMING",
  "LIVE",
  "COMPLETED",
  "CANCELLED",
]

const statusStyles: Record<
  MentorSessionStatus,
  string
> = {
  UPCOMING:
    "bg-blue-500/10 text-blue-600 border-blue-500/20",
  LIVE:
    "bg-red-500/10 text-red-600 border-red-500/20",
  COMPLETED:
    "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  CANCELLED:
    "bg-muted text-muted-foreground border-border",
}

const statusLabels: Record<
  MentorSessionStatus,
  string
> = {
  UPCOMING: "Upcoming",
  LIVE: "Live",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  )
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString(
    "en-IN",
    {
      hour: "2-digit",
      minute: "2-digit",
    }
  )
}

function getDuration(
  startTime: string,
  endTime: string
) {
  const minutes = Math.max(
    0,
    Math.round(
      (new Date(endTime).getTime() -
        new Date(startTime).getTime()) /
        60000
    )
  )

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours === 0) return `${remainingMinutes} min`

  if (remainingMinutes === 0) return `${hours} hr`

  return `${hours} hr ${remainingMinutes} min`
}

function getSessionType(type: string) {
  return type.replaceAll("_", " ")
}

function SessionCard({
  session,
  cohortName,
  mentorName,
}: {
  session: MentorDashboardSession
  cohortName: string
  mentorName: string
}) {
  const [expanded, setExpanded] = useState(false)

  const canJoin =
    session.status === "LIVE" ||
    session.status === "UPCOMING"

  return (
    <article className="rounded-2xl border border-border bg-card p-5 transition hover:border-primary/40">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Video size={20} />
          </div>

          <div>
            <h3 className="font-semibold text-foreground">
              {session.title}
            </h3>

            <p className="mt-1 text-xs text-muted-foreground">
              {getSessionType(session.type)}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[session.status]}`}
        >
          {statusLabels[session.status]}
        </span>
      </div>

      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        {session.description}
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays
            size={16}
            className="text-primary"
          />
          {formatDate(session.startTime)}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock
            size={16}
            className="text-primary"
          />
          {formatTime(session.startTime)} –{" "}
          {formatTime(session.endTime)}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <GraduationCap
            size={16}
            className="text-primary"
          />
          {cohortName}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users
            size={16}
            className="text-primary"
          />
          {session.attendeeCount}/
          {session.maxAttendees} attendees
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div>
          <p className="text-xs text-muted-foreground">
            Mentor
          </p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {mentorName}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setExpanded((value) => !value)
            }
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-muted"
          >
            {expanded ? "Hide details" : "Details"}
          </button>

          {canJoin && session.meetingUrl && (
            <a
              href={session.meetingUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
            >
              <Video size={15} />
              Join session
              <ExternalLink size={13} />
            </a>
          )}

          {session.status === "COMPLETED" &&
            session.recordingUrl && (
              <a
                href={session.recordingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
              >
                <PlayCircle size={15} />
                Recording
              </a>
            )}
        </div>
      </div>

      {expanded && (
        <div className="mt-4 rounded-xl bg-muted/50 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">
                Duration
              </p>
              <p className="mt-1 text-sm font-medium">
                {getDuration(
                  session.startTime,
                  session.endTime
                )}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                Session ID
              </p>
              <p className="mt-1 break-all text-sm font-medium">
                {session.id}
              </p>
            </div>
          </div>
        </div>
      )}
    </article>
  )
}

export default function StudentSessionsPage() {
  const students = useStudentStore(
    (state) => state.students
  )

  const cohorts = useCohortStore(
    (state) => state.cohorts
  )

  const sessions = useMentorSessionStore(
    (state) => state.sessions
  )

  const mentors = useMentorStore(
    (state) => state.mentors
  )

  const student = students.find(
    (item) => item.status === "ACTIVE"
  )

  const [filter, setFilter] =
    useState<SessionFilter>("ALL")

  const [search, setSearch] = useState("")

  const enrolledCohortIds =
    student?.cohortIds ?? []

  const enrolledCohorts = useMemo(
    () =>
      cohorts.filter((cohort) =>
        enrolledCohortIds.includes(cohort.id)
      ),
    [cohorts, enrolledCohortIds]
  )

  const studentSessions = useMemo(
    () =>
      sessions
        .filter((session) =>
          enrolledCohortIds.includes(
            session.cohortId
          )
        )
        .sort(
          (a, b) =>
            new Date(b.startTime).getTime() -
            new Date(a.startTime).getTime()
        ),
    [sessions, enrolledCohortIds]
  )

  const filteredSessions = useMemo(() => {
    const query = search.trim().toLowerCase()

    return studentSessions.filter((session) => {
      const matchesStatus =
        filter === "ALL" ||
        session.status === filter

      const cohort = cohorts.find(
        (item) => item.id === session.cohortId
      )

      const matchesSearch =
        !query ||
        session.title.toLowerCase().includes(query) ||
        session.description.toLowerCase().includes(query) ||
        (cohort?.name ?? "").toLowerCase().includes(query)

      return matchesStatus && matchesSearch
    })
  }, [
    studentSessions,
    filter,
    search,
    cohorts,
  ])

  const counts = useMemo(
    () => ({
      total: studentSessions.length,
      upcoming: studentSessions.filter(
        (item) => item.status === "UPCOMING"
      ).length,
      live: studentSessions.filter(
        (item) => item.status === "LIVE"
      ).length,
      completed: studentSessions.filter(
        (item) => item.status === "COMPLETED"
      ).length,
      cancelled: studentSessions.filter(
        (item) => item.status === "CANCELLED"
      ).length,
    }),
    [studentSessions]
  )

  if (!student) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <Users
            size={32}
            className="mx-auto text-muted-foreground"
          />
          <h2 className="mt-3 text-lg font-semibold">
            Student preview unavailable
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            No active student was found in the development store.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            Student Workspace
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            My Sessions
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            View your cohort sessions, schedules and recordings.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3">
          <CalendarClock
            size={19}
            className="text-primary"
          />
          <div>
            <p className="text-xs text-muted-foreground">
              Enrolled cohorts
            </p>
            <p className="text-lg font-semibold">
              {enrolledCohorts.length}
            </p>
          </div>
        </div>
      </div>

      {/* Statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Sessions"
          value={counts.total}
          icon={<BookOpen size={20} />}
        />

        <StatCard
          title="Upcoming"
          value={counts.upcoming}
          icon={<CalendarDays size={20} />}
        />

        <StatCard
          title="Live Now"
          value={counts.live}
          icon={<PlayCircle size={20} />}
        />

        <StatCard
          title="Completed"
          value={counts.completed}
          icon={<CheckCircle2 size={20} />}
        />
      </div>

      {/* Search and Filters */}

      <section className="rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search sessions..."
              className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  filter === item
                    ? "bg-primary text-primary-foreground"
                    : "border border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                {item === "ALL"
                  ? "All"
                  : statusLabels[item]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Session List */}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            Session Schedule
          </h2>

          <span className="text-sm text-muted-foreground">
            {filteredSessions.length} sessions
          </span>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <XCircle
              size={30}
              className="mx-auto text-muted-foreground"
            />

            <h3 className="mt-3 font-semibold text-foreground">
              No sessions found
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Try changing your filters or search.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {filteredSessions.map((session) => {
              const cohort = cohorts.find(
                (item) =>
                  item.id === session.cohortId
              )

              const mentor = mentors.find(
                (item) =>
                  item.id === session.mentorId
              )

              return (
                <SessionCard
                  key={session.id}
                  session={session}
                  cohortName={
                    cohort?.name ?? "Cohort"
                  }
                  mentorName={
                    mentor?.fullName ?? "Assigned Mentor"
                  }
                />
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {title}
        </p>

        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">
        {value}
      </p>
    </div>
  )
}