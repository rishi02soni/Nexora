
import { useMemo, useState } from "react"
import {
  CalendarDays,
  Clock3,
  Users,
  Video,
  Plus,
  Search,
  Pencil,
  XCircle,
  CheckCircle2,
  PlayCircle,
  MoreHorizontal,
  RefreshCw,
  Filter,
  Eye,
  ExternalLink,
  Copy,
  Link2,
  X,
} from "lucide-react"

import type {
  MentorDashboardSession,
  MentorSessionType,
  MentorSessionStatus,
} from "@/features/mentor-dashboard/types/mentor-dashboard.types"

import { useMentorSessionStore } from "@/stores/mentor-session.store"
import { useCohortStore } from "@/stores/cohort.store"
import { useMentorStore } from "@/stores/mentor.store"

type SessionFormData = {
  title: string
  description: string
  cohortId: string
  mentorId: string
  type: MentorSessionType
  startTime: string
  endTime: string
  maxAttendees: number
  meetingUrl: string
}

const emptyForm: SessionFormData = {
  title: "",
  description: "",
  cohortId: "",
  mentorId: "",
  type: "LECTURE",
  startTime: "",
  endTime: "",
  maxAttendees: 30,
  meetingUrl: "",
}

const sessionTypes: MentorSessionType[] = [
  "LECTURE",
  "WORKSHOP",
  "DOUBT_SESSION",
  "MOCK_INTERVIEW",
  "MENTORSHIP",
  "CONTEST",
]

const statusOptions: Array<"ALL" | MentorSessionStatus> = [
  "ALL",
  "UPCOMING",
  "LIVE",
  "COMPLETED",
  "CANCELLED",
]

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatDate(value: string) {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function formatTime(value: string) {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

function toDateTimeLocal(value: string) {
  if (!value) return ""

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ""

  const offset = date.getTimezoneOffset() * 60000

  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function statusStyle(status: MentorSessionStatus) {
  const styles: Record<MentorSessionStatus, string> = {
    UPCOMING:
      "bg-blue-500/10 text-blue-500 border-blue-500/20",
    LIVE:
      "bg-green-500/10 text-green-500 border-green-500/20",
    COMPLETED:
      "bg-zinc-500/10 text-zinc-500 border-zinc-500/20",
    CANCELLED:
      "bg-red-500/10 text-red-500 border-red-500/20",
  }

  return styles[status]
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string
  value: number
  icon: typeof CalendarDays
  description: string
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[var(--muted-foreground)]">
            {title}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
            {value}
          </h3>
        </div>

        <div className="rounded-lg bg-indigo-500/10 p-3 text-indigo-500">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--muted-foreground)]">
        {description}
      </p>
    </div>
  )
}

export default function AdminSessionsPage() {
  const sessions = useMentorSessionStore((state) => state.sessions)
  const createSession = useMentorSessionStore(
    (state) => state.createSession,
  )
  const updateSession = useMentorSessionStore(
    (state) => state.updateSession,
  )
  const cancelSession = useMentorSessionStore(
    (state) => state.cancelSession,
  )
  const updateSessionStatus = useMentorSessionStore(
    (state) => state.updateSessionStatus,
  )

  const cohorts = useCohortStore((state) => state.cohorts)
  const mentors = useMentorStore((state) => state.mentors)

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [typeFilter, setTypeFilter] = useState("ALL")

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingSession, setEditingSession] =
    useState<MentorDashboardSession | null>(null)

  const [selectedSession, setSelectedSession] =
    useState<MentorDashboardSession | null>(null)

  const [openActionId, setOpenActionId] = useState<string | null>(null)

  const [form, setForm] = useState<SessionFormData>(emptyForm)
  const [error, setError] = useState("")

  const stats = useMemo(() => {
    return {
      total: sessions.length,
      upcoming: sessions.filter(
        (session) => session.status === "UPCOMING",
      ).length,
      live: sessions.filter(
        (session) => session.status === "LIVE",
      ).length,
      completed: sessions.filter(
        (session) => session.status === "COMPLETED",
      ).length,
      cancelled: sessions.filter(
        (session) => session.status === "CANCELLED",
      ).length,
    }
  }, [sessions])

  const filteredSessions = useMemo(() => {
    return [...sessions]
      .filter((session) => {
        const query = search.toLowerCase()

        const matchesSearch =
          session.title.toLowerCase().includes(query) ||
          session.description.toLowerCase().includes(query) ||
          session.id.toLowerCase().includes(query)

        const matchesStatus =
          statusFilter === "ALL" ||
          session.status === statusFilter

        const matchesType =
          typeFilter === "ALL" ||
          session.type === typeFilter

        return matchesSearch && matchesStatus && matchesType
      })
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() -
          new Date(b.startTime).getTime(),
      )
  }, [sessions, search, statusFilter, typeFilter])

  const availableMentors = mentors.filter((mentor) => {
    const selectedCohort = cohorts.find(
      (cohort) => cohort.id === form.cohortId,
    )

    return (
      selectedCohort?.mentorIds.includes(mentor.id) &&
      mentor.status === "ACTIVE"
    )
  })

  function openCreateModal() {
    setEditingSession(null)
    setForm(emptyForm)
    setError("")
    setIsFormOpen(true)
  }

  function openEditModal(session: MentorDashboardSession) {
    setEditingSession(session)

    setForm({
      title: session.title,
      description: session.description,
      cohortId: session.cohortId,
      mentorId: session.mentorId,
      type: session.type,
      startTime: toDateTimeLocal(session.startTime),
      endTime: toDateTimeLocal(session.endTime),
      maxAttendees: session.maxAttendees,
      meetingUrl: session.meetingUrl ?? "",
    })

    setError("")
    setOpenActionId(null)
    setIsFormOpen(true)
  }

  function closeFormModal() {
    setIsFormOpen(false)
    setEditingSession(null)
    setForm(emptyForm)
    setError("")
  }

  function handleFormChange(
    field: keyof SessionFormData,
    value: string | number,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "cohortId" ? { mentorId: "" } : {}),
    }))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (
      !form.title.trim() ||
      !form.cohortId ||
      !form.mentorId
    ) {
      setError("Please fill all required fields.")
      return
    }

    const cohort = cohorts.find(
      (item) => item.id === form.cohortId,
    )

    const mentor = mentors.find(
      (item) => item.id === form.mentorId,
    )

    if (!cohort || !mentor) {
      setError("Selected cohort or mentor does not exist.")
      return
    }

    if (!cohort.mentorIds.includes(mentor.id)) {
      setError("Selected mentor is not assigned to this cohort.")
      return
    }

    if (mentor.status !== "ACTIVE") {
      setError("Only active mentors can conduct sessions.")
      return
    }

    const startDate = new Date(form.startTime)
    const endDate = new Date(form.endTime)

    if (
      !form.startTime ||
      !form.endTime ||
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      setError("Please select valid session dates.")
      return
    }

    if (endDate <= startDate) {
      setError("End time must be after start time.")
      return
    }

    if (
      !Number.isInteger(Number(form.maxAttendees)) ||
      Number(form.maxAttendees) < 1
    ) {
      setError("Maximum attendees must be at least 1.")
      return
    }

    if (
      form.meetingUrl.trim() &&
      !/^https?:\/\/\S+$/i.test(form.meetingUrl.trim())
    ) {
      setError("Please enter a valid meeting URL starting with http:// or https://.")
      return
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      cohortId: form.cohortId,
      mentorId: form.mentorId,
      type: form.type,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
      maxAttendees: Number(form.maxAttendees),
      meetingUrl: form.meetingUrl.trim() || undefined,
    }

    try {
      if (editingSession) {
        updateSession(editingSession.id, payload)
      } else {
        createSession({
          ...payload,
          status: "UPCOMING",
          attendeeCount: 0,
        })
      }

      closeFormModal()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save session.",
      )
    }
  }

  function handleCancel(session: MentorDashboardSession) {
    setOpenActionId(null)

    if (
      session.status === "COMPLETED" ||
      session.status === "CANCELLED"
    ) {
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel "${session.title}"?`,
    )

    if (!confirmed) return

    try {
      cancelSession(session.id)
      setSelectedSession(null)
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Unable to cancel session.",
      )
    }
  }

  function handleStatusChange(
    session: MentorDashboardSession,
    status: MentorSessionStatus,
  ) {
    setOpenActionId(null)

    try {
      updateSessionStatus(session.id, status)
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Unable to update session status.",
      )
    }
  }

  function openDetails(session: MentorDashboardSession) {
    setSelectedSession(session)
    setOpenActionId(null)
  }

  function copySessionId(id: string) {
    void navigator.clipboard
      .writeText(id)
      .then(() => window.alert("Session ID copied."))
      .catch(() => window.alert("Unable to copy session ID."))
  }

  function getCohortName(cohortId: string) {
    return (
      cohorts.find((cohort) => cohort.id === cohortId)?.name ??
      "Unknown Cohort"
    )
  }

  function getMentorName(mentorId: string) {
    return (
      mentors.find((mentor) => mentor.id === mentorId)?.fullName ??
      "Unknown Mentor"
    )
  }

  const currentDetails = selectedSession
    ? sessions.find((item) => item.id === selectedSession.id) ??
      selectedSession
    : null

  return (
    <div className="space-y-6 pb-10">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="text-indigo-500" size={24} />
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">
              Sessions Management
            </h1>
          </div>

          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Create, manage and monitor mentor sessions across cohorts.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Session
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Sessions"
          value={stats.total}
          icon={CalendarDays}
          description="All scheduled sessions"
        />

        <StatCard
          title="Upcoming"
          value={stats.upcoming}
          icon={Clock3}
          description="Sessions scheduled"
        />

        <StatCard
          title="Live Now"
          value={stats.live}
          icon={Video}
          description="Currently running"
        />

        <StatCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          description="Successfully completed"
        />

        <StatCard
          title="Cancelled"
          value={stats.cancelled}
          icon={XCircle}
          description="Cancelled sessions"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search sessions..."
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-2.5 pl-10 pr-4 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Filter
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-2.5 pl-9 pr-8 text-sm text-[var(--foreground)] outline-none sm:w-44"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status === "ALL" ? "All Statuses" : formatLabel(status)}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none sm:w-48"
            >
              <option value="ALL">All Session Types</option>

              {sessionTypes.map((type) => (
                <option key={type} value={type}>
                  {formatLabel(type)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <div className="flex flex-col gap-2 border-b border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[var(--foreground)]">
              All Sessions
            </h2>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              Showing {filteredSessions.length} of {sessions.length} sessions
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearch("")
              setStatusFilter("ALL")
              setTypeFilter("ALL")
            }}
            className="inline-flex items-center gap-2 self-start text-sm text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
          >
            <RefreshCw size={15} />
            Reset Filters
          </button>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CalendarDays
              size={36}
              className="mx-auto text-[var(--muted-foreground)]"
            />

            <h3 className="mt-4 font-medium text-[var(--foreground)]">
              No sessions found
            </h3>

            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Create a session or change your filters.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Create Session
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[var(--background)]">
                <tr className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
                  <th className="px-5 py-4 font-medium">Session</th>
                  <th className="px-5 py-4 font-medium">Cohort</th>
                  <th className="px-5 py-4 font-medium">Mentor</th>
                  <th className="px-5 py-4 font-medium">Schedule</th>
                  <th className="px-5 py-4 font-medium">Attendance</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--border)]">
                {filteredSessions.map((session) => (
                  <tr
                    key={session.id}
                    className="transition hover:bg-[var(--background)]"
                  >
                    <td className="px-5 py-4">
                      <div className="max-w-[230px]">
                        <p className="truncate text-sm font-medium text-[var(--foreground)]">
                          {session.title}
                        </p>

                        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                          {formatLabel(session.type)}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-[var(--foreground)]">
                      {getCohortName(session.cohortId)}
                    </td>

                    <td className="px-5 py-4 text-sm text-[var(--foreground)]">
                      {getMentorName(session.mentorId)}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-[var(--foreground)]">
                        {formatDate(session.startTime)}
                      </p>

                      <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                        {formatTime(session.startTime)} – {formatTime(session.endTime)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                        <Users
                          size={15}
                          className="text-[var(--muted-foreground)]"
                        />
                        {session.attendeeCount}/{session.maxAttendees}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(session.status)}`}
                      >
                        {formatLabel(session.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="relative flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenActionId(
                              openActionId === session.id
                                ? null
                                : session.id,
                            )
                          }
                          className="rounded-lg p-2 text-[var(--muted-foreground)] transition hover:bg-[var(--background)] hover:text-[var(--foreground)]"
                          aria-label="Open session actions"
                          aria-expanded={openActionId === session.id}
                        >
                          <MoreHorizontal size={19} />
                        </button>

                        {openActionId === session.id && (
                          <>
                            <button
                              type="button"
                              aria-label="Close actions menu"
                              className="fixed inset-0 z-10 cursor-default"
                              onClick={() => setOpenActionId(null)}
                            />

                            <div className="absolute right-0 top-10 z-20 w-48 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-xl">
                              <button
                                type="button"
                                onClick={() => openDetails(session)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-[var(--foreground)] hover:bg-[var(--background)]"
                              >
                                <Eye size={16} />
                                View Details
                              </button>

                              {session.status !== "COMPLETED" &&
                                session.status !== "CANCELLED" && (
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(session)}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-[var(--foreground)] hover:bg-[var(--background)]"
                                  >
                                    <Pencil size={16} />
                                    Edit Session
                                  </button>
                                )}

                              {session.status === "UPCOMING" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(session, "LIVE")
                                  }
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-green-500 hover:bg-[var(--background)]"
                                >
                                  <PlayCircle size={16} />
                                  Mark as Live
                                </button>
                              )}

                              {session.status === "LIVE" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(session, "COMPLETED")
                                  }
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-green-500 hover:bg-[var(--background)]"
                                >
                                  <CheckCircle2 size={16} />
                                  Mark Completed
                                </button>
                              )}

                              {session.status !== "COMPLETED" &&
                                session.status !== "CANCELLED" && (
                                  <button
                                    type="button"
                                    onClick={() => handleCancel(session)}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-red-500 hover:bg-[var(--background)]"
                                  >
                                    <XCircle size={16} />
                                    Cancel Session
                                  </button>
                                )}

                              <div className="my-1 border-t border-[var(--border)]" />

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionId(null)
                                  copySessionId(session.id)
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-[var(--muted-foreground)] hover:bg-[var(--background)]"
                              >
                                <Copy size={15} />
                                Copy Session ID
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[var(--foreground)]">
                  {editingSession ? "Edit Session" : "Create New Session"}
                </h2>

                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  Configure the session details and schedule.
                </p>
              </div>

              <button
                type="button"
                onClick={closeFormModal}
                className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--background)]"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Session Title *
                </label>

                <input
                  required
                  value={form.title}
                  onChange={(event) =>
                    handleFormChange("title", event.target.value)
                  }
                  placeholder="Enter session title"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    handleFormChange("description", event.target.value)
                  }
                  placeholder="Describe the session..."
                  className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Cohort *
                  </label>

                  <select
                    required
                    value={form.cohortId}
                    onChange={(event) =>
                      handleFormChange("cohortId", event.target.value)
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                  >
                    <option value="">Select cohort</option>

                    {cohorts
                      .filter((cohort) => cohort.status !== "ARCHIVED")
                      .map((cohort) => (
                        <option key={cohort.id} value={cohort.id}>
                          {cohort.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Mentor *
                  </label>

                  <select
                    required
                    value={form.mentorId}
                    disabled={!form.cohortId}
                    onChange={(event) =>
                      handleFormChange("mentorId", event.target.value)
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500 disabled:opacity-50"
                  >
                    <option value="">Select mentor</option>

                    {availableMentors.map((mentor) => (
                      <option key={mentor.id} value={mentor.id}>
                        {mentor.fullName}
                      </option>
                    ))}
                  </select>

                  {form.cohortId && availableMentors.length === 0 && (
                    <p className="mt-1 text-xs text-amber-500">
                      No active mentor assigned to this cohort.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Session Type *
                </label>

                <select
                  value={form.type}
                  onChange={(event) =>
                    handleFormChange(
                      "type",
                      event.target.value as MentorSessionType,
                    )
                  }
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                >
                  {sessionTypes.map((type) => (
                    <option key={type} value={type}>
                      {formatLabel(type)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Start Date & Time *
                  </label>

                  <input
                    required
                    type="datetime-local"
                    value={form.startTime}
                    onChange={(event) =>
                      handleFormChange("startTime", event.target.value)
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    End Date & Time *
                  </label>

                  <input
                    required
                    type="datetime-local"
                    value={form.endTime}
                    onChange={(event) =>
                      handleFormChange("endTime", event.target.value)
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Maximum Attendees *
                  </label>

                  <input
                    required
                    type="number"
                    min={1}
                    step={1}
                    value={form.maxAttendees}
                    onChange={(event) =>
                      handleFormChange(
                        "maxAttendees",
                        Number(event.target.value),
                      )
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Meeting URL
                  </label>

                  <input
                    type="url"
                    value={form.meetingUrl}
                    onChange={(event) =>
                      handleFormChange("meetingUrl", event.target.value)
                    }
                    placeholder="https://meet.google.com/..."
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--background)]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  {editingSession ? "Save Changes" : "Create Session"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Session Details Modal */}
      {currentDetails && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl">
            <div className="flex items-start justify-between border-b border-[var(--border)] px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <CalendarDays size={19} className="text-indigo-500" />
                  <h2 className="text-lg font-semibold text-[var(--foreground)]">
                    Session Details
                  </h2>
                </div>

                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  Complete session information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--background)]"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(currentDetails.status)}`}
                  >
                    {formatLabel(currentDetails.status)}
                  </span>

                  <span className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--muted-foreground)]">
                    {formatLabel(currentDetails.type)}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-semibold text-[var(--foreground)]">
                  {currentDetails.title}
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--muted-foreground)]">
                  {currentDetails.description || "No description provided."}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Cohort
                  </p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {getCohortName(currentDetails.cohortId)}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Mentor
                  </p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {getMentorName(currentDetails.mentorId)}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Session Date
                  </p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {formatDate(currentDetails.startTime)}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Session Time
                  </p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {formatTime(currentDetails.startTime)} – {formatTime(currentDetails.endTime)}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Attendance
                  </p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {currentDetails.attendeeCount} / {currentDetails.maxAttendees}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Session ID
                  </p>
                  <p className="mt-2 break-all text-xs font-medium text-[var(--foreground)]">
                    {currentDetails.id}
                  </p>
                </div>
              </div>

              {currentDetails.meetingUrl && (
                <a
                  href={currentDetails.meetingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-4 text-sm text-indigo-500 transition hover:bg-indigo-500/10"
                >
                  <span className="flex items-center gap-2">
                    <Video size={17} />
                    Open Meeting Link
                  </span>
                  <ExternalLink size={16} />
                </a>
              )}

              {currentDetails.recordingUrl && (
                <a
                  href={currentDetails.recordingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] p-4 text-sm text-[var(--foreground)] transition hover:bg-[var(--background)]"
                >
                  <span className="flex items-center gap-2">
                    <Link2 size={17} />
                    View Session Recording
                  </span>
                  <ExternalLink size={16} />
                </a>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--border)] pt-5">
                {currentDetails.status !== "COMPLETED" &&
                  currentDetails.status !== "CANCELLED" && (
                    <button
                      type="button"
                      onClick={() => {
                        const session = currentDetails
                        setSelectedSession(null)
                        openEditModal(session)
                      }}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--background)]"
                    >
                      <Pencil size={16} />
                      Edit Session
                    </button>
                  )}

                <button
                  type="button"
                  onClick={() => setSelectedSession(null)}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

