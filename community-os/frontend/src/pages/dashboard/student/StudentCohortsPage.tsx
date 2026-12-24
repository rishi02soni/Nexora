
import { useMemo, useState } from "react"
import {
  Search,
  Layers,
  CalendarDays,
  Users,
  GraduationCap,
  BookOpen,
  Clock,
  CheckCircle2,
  X,
} from "lucide-react"

import { useStudentStore } from "@/stores/student.store"
import { useCohortStore } from "@/stores/cohort.store"
import { useMentorStore } from "@/stores/mentor.store"

import type {
  Cohort,
  CohortStatus,
} from "@/features/cohorts/types/cohort.types"

const statusStyles: Record<CohortStatus, string> = {
  UPCOMING: "bg-blue-500/10 text-blue-500",
  ACTIVE: "bg-emerald-500/10 text-emerald-500",
  COMPLETED: "bg-purple-500/10 text-purple-500",
  ARCHIVED: "bg-slate-500/10 text-slate-500",
}

const statusLabels: Record<CohortStatus, string> = {
  UPCOMING: "Upcoming",
  ACTIVE: "Active",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
}

function formatDate(date: string) {
  if (!date) return "Not scheduled"

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function getDuration(start: string, end: string) {
  const startDate = new Date(start).getTime()
  const endDate = new Date(end).getTime()

  if (!Number.isFinite(startDate) || !Number.isFinite(endDate)) {
    return "Duration unavailable"
  }

  const days = Math.ceil(
    (endDate - startDate) / (1000 * 60 * 60 * 24)
  )

  return days >= 0 ? `${days} days` : "Dates unavailable"
}

export default function StudentCohortsPage() {
  const students = useStudentStore((state) => state.students)
  const cohorts = useCohortStore((state) => state.cohorts)
  const mentors = useMentorStore((state) => state.mentors)

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [selectedCohort, setSelectedCohort] =
    useState<Cohort | null>(null)

  // Development preview: identify the student from
  // the currently available development student data.
  const student = students.find(
    (item) => item.status === "ACTIVE"
  )

  const enrolledCohorts = useMemo(() => {
    if (!student) return []

    return cohorts.filter((cohort) =>
      student.cohortIds.includes(cohort.id)
    )
  }, [cohorts, student])

  const filteredCohorts = useMemo(() => {
    const query = search.toLowerCase().trim()

    return enrolledCohorts.filter((cohort) => {
      const matchesSearch =
        cohort.name.toLowerCase().includes(query) ||
        cohort.category.toLowerCase().includes(query) ||
        cohort.description.toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === "ALL" ||
        cohort.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [enrolledCohorts, search, statusFilter])

  const activeCount = enrolledCohorts.filter(
    (cohort) => cohort.status === "ACTIVE"
  ).length

  const completedCount = enrolledCohorts.filter(
    (cohort) => cohort.status === "COMPLETED"
  ).length

  const averageProgress =
    enrolledCohorts.length === 0
      ? 0
      : Math.round(
          enrolledCohorts.reduce(
            (sum, cohort) => sum + cohort.progress,
            0
          ) / enrolledCohorts.length
        )

  const getMentorNames = (cohort: Cohort) => {
    const assignedMentors = mentors.filter((mentor) =>
      cohort.mentorIds.includes(mentor.id)
    )

    return assignedMentors
  }

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <section>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Layers size={16} />
          Student / My Cohorts
        </div>

        <h1 className="mt-2 text-2xl font-bold md:text-3xl">
          My Cohorts
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Track your enrolled cohorts, learning progress and assigned mentors.
        </p>
      </section>

      {/* Development Notice */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-600">
        Development Preview: Cohort information is loaded from local development stores.
      </div>

      {!student && (
        <div className="rounded-xl border border-border bg-card p-6">
          <p className="font-semibold">Student profile not available</p>
          <p className="mt-2 text-sm text-muted-foreground">
            No active development student was found.
          </p>
        </div>
      )}

      {student && (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Enrolled Cohorts"
              value={enrolledCohorts.length}
              icon={<Layers size={20} />}
            />

            <SummaryCard
              title="Active Cohorts"
              value={activeCount}
              icon={<CheckCircle2 size={20} />}
            />

            <SummaryCard
              title="Completed Cohorts"
              value={completedCount}
              icon={<GraduationCap size={20} />}
            />

            <SummaryCard
              title="Average Progress"
              value={`${averageProgress}%`}
              icon={<BookOpen size={20} />}
            />
          </div>

          {/* Filters */}
          <section className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold">
                  Your Learning Cohorts
                </h2>
                <p className="text-sm text-muted-foreground">
                  {filteredCohorts.length} cohorts found
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search cohorts..."
                  className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="h-11 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </section>

          {/* Cohort Cards */}
          {filteredCohorts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16 text-center">
              <Layers
                size={36}
                className="mb-3 text-muted-foreground/40"
              />

              <h3 className="font-semibold">
                No cohorts found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                You are not enrolled in any matching cohorts yet.
                Contact your administrator for enrollment.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {filteredCohorts.map((cohort) => {
                const assignedMentors = getMentorNames(cohort)

                return (
                  <article
                    key={cohort.id}
                    className="overflow-hidden rounded-xl border border-border bg-card"
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                          <Layers size={23} />
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[cohort.status]}`}
                        >
                          {statusLabels[cohort.status]}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-semibold">
                        {cohort.name}
                      </h3>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {cohort.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-md bg-muted px-2.5 py-1">
                          {cohort.category}
                        </span>

                        <span className="rounded-md bg-muted px-2.5 py-1">
                          {cohort.level}
                        </span>
                      </div>

                      {/* Progress */}
                      <div className="mt-6">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            Cohort Progress
                          </span>

                          <span className="font-semibold">
                            {cohort.progress}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-indigo-500 transition-all"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, cohort.progress)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>

                      {/* Details */}
                      <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                        <DetailItem
                          icon={<CalendarDays size={16} />}
                          label="Start Date"
                          value={formatDate(cohort.startDate)}
                        />

                        <DetailItem
                          icon={<Clock size={16} />}
                          label="Duration"
                          value={getDuration(
                            cohort.startDate,
                            cohort.endDate
                          )}
                        />

                        <DetailItem
                          icon={<Users size={16} />}
                          label="Enrollment"
                          value={`${cohort.enrolledStudents}/${cohort.capacity}`}
                        />

                        <DetailItem
                          icon={<GraduationCap size={16} />}
                          label="Mentors"
                          value={String(assignedMentors.length)}
                        />
                      </div>

                      {/* Mentors */}
                      <div className="mt-5 border-t border-border pt-4">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Assigned Mentors
                        </p>

                        {assignedMentors.length > 0 ? (
                          <div className="space-y-2">
                            {assignedMentors.map((mentor) => (
                              <div
                                key={mentor.id}
                                className="flex items-center gap-3"
                              >
                                <div className="flex size-9 items-center justify-center rounded-full bg-indigo-500/10 text-xs font-bold text-indigo-500">
                                  {mentor.fullName
                                    .split(" ")
                                    .map((part) => part[0])
                                    .slice(0, 2)
                                    .join("")}
                                </div>

                                <div className="min-w-0">
                                  <p className="text-sm font-medium">
                                    {mentor.fullName}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {mentor.specialization}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            No mentor assigned yet.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border bg-muted/20 px-5 py-3">
                      <span className="text-xs text-muted-foreground">
                        Ends {formatDate(cohort.endDate)}
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedCohort(cohort)}
                        className="rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-muted"
                      >
                        View Details
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* Cohort Details Modal */}
      {selectedCohort && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCohort(null)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cohort details"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-indigo-500">
                  Cohort Details
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  {selectedCohort.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCohort(null)}
                aria-label="Close details"
                className="rounded-lg p-2 hover:bg-muted"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              {selectedCohort.description}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <DetailItem
                icon={<Layers size={16} />}
                label="Category"
                value={selectedCohort.category}
              />

              <DetailItem
                icon={<GraduationCap size={16} />}
                label="Level"
                value={selectedCohort.level}
              />

              <DetailItem
                icon={<CalendarDays size={16} />}
                label="Start"
                value={formatDate(selectedCohort.startDate)}
              />

              <DetailItem
                icon={<CalendarDays size={16} />}
                label="End"
                value={formatDate(selectedCohort.endDate)}
              />
            </div>

            <div className="mt-6 rounded-xl bg-muted/40 p-4">
              <div className="flex items-center justify-between text-sm">
                <span>Overall cohort progress</span>
                <strong>{selectedCohort.progress}%</strong>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-indigo-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, selectedCohort.progress)
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-border p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Invitation Code
              </p>

              <p className="mt-2 font-mono font-semibold">
                {selectedCohort.invitationCode}
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCohort(null)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ========================================
// Reusable Components
// ========================================

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string
  value: string | number
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {title}
        </p>

        <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-500">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold">
        {value}
      </p>
    </div>
  )
}

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-muted-foreground">
        {icon}
      </span>

      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">
          {label}
        </p>

        <p className="mt-0.5 break-words text-sm font-medium">
          {value}
        </p>
      </div>
    </div>
  )
}
