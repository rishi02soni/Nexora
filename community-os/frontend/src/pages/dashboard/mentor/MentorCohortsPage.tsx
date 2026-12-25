
import { useMemo, useState } from "react"
import {
  Search,
  Layers,
  Users,
  CalendarDays,
  GraduationCap,
  Clock,
  Filter,
  X,
  BookOpen,
} from "lucide-react"

import { useCohortStore } from "@/stores/cohort.store"
import { useMentorStore } from "@/stores/mentor.store"

import type {
  Cohort,
  CohortStatus,
} from "@/features/cohorts/types/cohort.types"

type StatusFilter = "ALL" | CohortStatus

const statusStyles: Record<CohortStatus, string> = {
  UPCOMING: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  ACTIVE: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  COMPLETED: "bg-violet-500/10 text-violet-500 border-violet-500/20",
  ARCHIVED: "bg-gray-500/10 text-gray-500 border-gray-500/20",
}

const levelStyles = {
  BEGINNER: "bg-emerald-500/10 text-emerald-500",
  INTERMEDIATE: "bg-amber-500/10 text-amber-500",
  ADVANCED: "bg-violet-500/10 text-violet-500",
}

function formatDate(date: string) {
  if (!date) return "Not scheduled"

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string
  value: number
  icon: typeof Users
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-foreground">
        {value}
      </p>
    </div>
  )
}

function CohortCard({ cohort }: { cohort: Cohort }) {
  const enrollmentPercentage =
    cohort.capacity > 0
      ? Math.min(
          100,
          Math.round(
            (cohort.enrolledStudents / cohort.capacity) * 100
          )
        )
      : 0

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary/40 hover:shadow-lg">
      <div className="border-b border-border bg-gradient-to-br from-primary/10 to-transparent p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">
            {cohort.category}
          </span>

          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[cohort.status]}`}
          >
            {cohort.status}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-bold text-foreground">
          {cohort.name}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {cohort.description}
        </p>

        <span
          className={`mt-3 inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${levelStyles[cohort.level]}`}
        >
          {cohort.level}
        </span>
      </div>

      <div className="space-y-5 p-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted/50 p-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users size={15} />
              <span className="text-xs">Students</span>
            </div>
            <p className="mt-2 text-lg font-bold text-foreground">
              {cohort.enrolledStudents}/{cohort.capacity}
            </p>
          </div>

          <div className="rounded-xl bg-muted/50 p-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Layers size={15} />
              <span className="text-xs">Progress</span>
            </div>
            <p className="mt-2 text-lg font-bold text-foreground">
              {cohort.progress}%
            </p>
          </div>
        </div>

        <div>
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-muted-foreground">
              Enrollment capacity
            </span>
            <span className="font-semibold text-foreground">
              {enrollmentPercentage}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${enrollmentPercentage}%` }}
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays size={15} className="text-primary" />
            <span>Start: {formatDate(cohort.startDate)}</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock size={15} className="text-primary" />
            <span>End: {formatDate(cohort.endDate)}</span>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function MentorCohortsPage() {
  const mentors = useMentorStore((state) => state.mentors)
  const cohorts = useCohortStore((state) => state.cohorts)

  const availableMentors = useMemo(
    () => mentors.filter((mentor) => mentor.status === "ACTIVE"),
    [mentors]
  )

  const [selectedMentorId, setSelectedMentorId] = useState("")

  const [search, setSearch] = useState("")
  const [selectedStatus, setSelectedStatus] =
    useState<StatusFilter>("ALL")

  const [selectedLevel, setSelectedLevel] = useState("ALL")

  const currentMentorId =
    availableMentors.find(
      (mentor) => mentor.id === selectedMentorId
    )?.id ?? availableMentors[0]?.id ?? ""

  const currentMentor = availableMentors.find(
    (mentor) => mentor.id === currentMentorId
  )

  const assignedCohorts = useMemo(
    () =>
      cohorts.filter(
        (cohort) =>
          currentMentorId &&
          cohort.mentorIds.includes(currentMentorId)
      ),
    [cohorts, currentMentorId]
  )

  const filteredCohorts = useMemo(() => {
    const query = search.trim().toLowerCase()

    return assignedCohorts.filter((cohort) => {
      const matchesSearch =
        !query ||
        cohort.name.toLowerCase().includes(query) ||
        cohort.category.toLowerCase().includes(query) ||
        cohort.description.toLowerCase().includes(query)

      const matchesStatus =
        selectedStatus === "ALL" ||
        cohort.status === selectedStatus

      const matchesLevel =
        selectedLevel === "ALL" ||
        cohort.level === selectedLevel

      return matchesSearch && matchesStatus && matchesLevel
    })
  }, [
    assignedCohorts,
    search,
    selectedStatus,
    selectedLevel,
  ])

  const stats = {
    total: assignedCohorts.length,
    active: assignedCohorts.filter(
      (cohort) => cohort.status === "ACTIVE"
    ).length,
    students: assignedCohorts.reduce(
      (sum, cohort) => sum + cohort.enrolledStudents,
      0
    ),
    completed: assignedCohorts.filter(
      (cohort) => cohort.status === "COMPLETED"
    ).length,
  }

  function clearFilters() {
    setSearch("")
    setSelectedStatus("ALL")
    setSelectedLevel("ALL")
  }

  const hasFilters =
    search.trim() !== "" ||
    selectedStatus !== "ALL" ||
    selectedLevel !== "ALL"

  return (
    <div className="space-y-7 p-4 md:p-6">
      {/* Header */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">
            Mentor Workspace
          </p>

          <h1 className="mt-1 text-2xl font-bold text-foreground">
            My Cohorts
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage and monitor your assigned learning cohorts.
          </p>
        </div>

        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <GraduationCap size={25} />
        </div>
      </section>

      {/* Preview Mentor Selector */}

      <section className="rounded-2xl border border-border bg-card p-5">
        <label className="mb-2 block text-sm font-semibold text-foreground">
          Development Preview Mentor
        </label>

        <select
          value={currentMentorId}
          onChange={(event) => {
            setSelectedMentorId(event.target.value)
          }}
          className="h-11 w-full max-w-md rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
        >
          {availableMentors.length === 0 && (
            <option value="">No active mentors available</option>
          )}

          {availableMentors.map((mentor) => (
            <option key={mentor.id} value={mentor.id}>
              {mentor.fullName} — {mentor.specialization}
            </option>
          ))}
        </select>

        {currentMentor && (
          <p className="mt-2 text-xs text-muted-foreground">
            Showing cohorts assigned to {currentMentor.fullName}.
          </p>
        )}
      </section>

      {/* Statistics */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assigned Cohorts"
          value={stats.total}
          icon={Layers}
        />

        <StatCard
          title="Active Cohorts"
          value={stats.active}
          icon={BookOpen}
        />

        <StatCard
          title="Total Students"
          value={stats.students}
          icon={Users}
        />

        <StatCard
          title="Completed Cohorts"
          value={stats.completed}
          icon={GraduationCap}
        />
      </section>

      {/* Search and Filters */}

      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-primary" />
          <h2 className="font-semibold text-foreground">
            Find Your Cohorts
          </h2>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search cohorts..."
              className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(event) =>
              setSelectedStatus(event.target.value as StatusFilter)
            }
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="ALL">All Statuses</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            value={selectedLevel}
            onChange={(event) => setSelectedLevel(event.target.value)}
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="ALL">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>

        {hasFilters && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-2 text-xs font-medium text-primary hover:underline"
            >
              <X size={14} />
              Clear Filters
            </button>
          </div>
        )}
      </section>

      {/* Cohort Results */}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Assigned Cohorts
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Showing {filteredCohorts.length} of {assignedCohorts.length} assigned cohorts.
          </p>
        </div>

        {filteredCohorts.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCohorts.map((cohort) => (
              <CohortCard key={cohort.id} cohort={cohort} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <Layers
              size={35}
              className="mx-auto text-muted-foreground"
            />

            <h3 className="mt-3 font-semibold text-foreground">
              {assignedCohorts.length === 0
                ? "No cohorts assigned"
                : "No matching cohorts found"}
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              {assignedCohorts.length === 0
                ? "This mentor has no assigned cohorts yet. Assign a cohort from the Admin workspace."
                : "Try changing your search or filters."}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* Preview Notice */}

      <div className="rounded-xl border border-border bg-card p-4">
        <p className="text-xs leading-5 text-muted-foreground">
          Development Preview: Cohort assignments are read from the local
          Zustand cohort store. Mentor selection is a preview control;
          authenticated mentor-specific access will require backend
          authentication and authorization.
        </p>
      </div>
    </div>
  )
}
