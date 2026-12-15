
import {
  ClipboardList,
  Clock,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  Zap,
  BookOpen,
} from "lucide-react"

import type {
  Cohort,
} from "@/features/cohorts/types/cohort.types"

import type {
  DashboardAssignment,
  AssignmentDifficulty,
  AssignmentStatus,
} from "../types/dashboard.types"

import {
  getPendingAssignments,
  formatDashboardDate,
} from "../services/dashboard.service"

interface PendingAssignmentsProps {
  assignments: DashboardAssignment[]
  cohorts: Cohort[]
  isPreview?: boolean
}

const difficultyStyles: Record<
  AssignmentDifficulty,
  string
> = {
  EASY:
    "bg-emerald-500/10 text-emerald-400",

  MEDIUM:
    "bg-amber-500/10 text-amber-400",

  HARD:
    "bg-red-500/10 text-red-400",
}

const statusConfig: Record<
  AssignmentStatus,
  {
    label: string
    style: string
  }
> = {
  PENDING: {
    label: "Pending",
    style: "bg-zinc-800 text-zinc-400",
  },

  IN_PROGRESS: {
    label: "In Progress",
    style: "bg-sky-500/10 text-sky-400",
  },

  SUBMITTED: {
    label: "Submitted",
    style: "bg-violet-500/10 text-violet-400",
  },

  REVIEWED: {
    label: "Reviewed",
    style: "bg-emerald-500/10 text-emerald-400",
  },

  OVERDUE: {
    label: "Overdue",
    style: "bg-red-500/10 text-red-400",
  },
}

function getDeadlineLabel(
  dueDate: string
): string {
  const deadline = new Date(dueDate).getTime()

  if (!Number.isFinite(deadline)) {
    return "Deadline unavailable"
  }

  const difference = deadline - Date.now()

  const hours = Math.ceil(
    Math.abs(difference) / 3_600_000
  )

  if (difference < 0) {
    if (hours < 24) {
      return `${hours}h overdue`
    }

    return `${Math.floor(hours / 24)}d overdue`
  }

  if (hours < 24) {
    return `${hours}h remaining`
  }

  return `${Math.ceil(hours / 24)}d remaining`
}

export default function PendingAssignments({
  assignments,
  cohorts,
  isPreview = false,
}: PendingAssignmentsProps) {
  const pendingAssignments =
    getPendingAssignments(assignments)
      .sort((first, second) => {
        const firstOverdue =
          first.status === "OVERDUE"

        const secondOverdue =
          second.status === "OVERDUE"

        if (firstOverdue !== secondOverdue) {
          return firstOverdue ? -1 : 1
        }

        return (
          new Date(first.dueDate).getTime() -
          new Date(second.dueDate).getTime()
        )
      })

  const overdueCount = pendingAssignments.filter(
    (assignment) =>
      assignment.status === "OVERDUE"
  ).length

  const completedCount = assignments.filter(
    (assignment) =>
      assignment.status === "SUBMITTED" ||
      assignment.status === "REVIEWED"
  ).length

  const statistics = [
    {
      label: "Pending",
      value: pendingAssignments.length,
      icon: ClipboardList,
      color: "text-indigo-400",
    },
    {
      label: "Overdue",
      value: overdueCount,
      icon: AlertCircle,
      color: "text-red-400",
    },
    {
      label: "Submitted",
      value: completedCount,
      icon: CheckCircle2,
      color: "text-emerald-400",
    },
  ]

  return (
    <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6">

      {/* Header */}

      <div className="mb-6 flex items-start justify-between gap-3">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Pending Assignments
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Track your tasks and submission deadlines.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10">
          <ClipboardList
            size={21}
            className="text-violet-400"
          />
        </div>

      </div>

      {/* Statistics */}

      <div className="mb-6 grid grid-cols-3 gap-2">

        {statistics.map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3"
          >
            <stat.icon
              size={18}
              className={stat.color}
            />

            <p className="mt-2 text-xl font-bold text-white">
              {stat.value}
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              {stat.label}
            </p>
          </div>
        ))}

      </div>

      {/* Overdue Notice */}

      {overdueCount > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">

          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div>
            <p className="text-xs font-medium text-red-400">
              {overdueCount} overdue assignment
              {overdueCount !== 1 ? "s" : ""}
            </p>

            <p className="mt-1 text-xs text-zinc-400">
              Review your overdue tasks and prioritize
              outstanding submissions.
            </p>
          </div>

        </div>
      )}

      {/* Empty State */}

      {pendingAssignments.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-700 p-9 text-center">

          <CheckCircle2
            size={36}
            className="mx-auto mb-3 text-emerald-400"
          />

          <h3 className="text-sm font-semibold text-zinc-300">
            No pending assignments
          </h3>

          <p className="mt-2 text-xs text-zinc-500">
            New assignments from your enrolled
            cohorts will appear here.
          </p>

        </div>
      )}

      {/* Assignment Cards */}

      <div className="space-y-3">

        {pendingAssignments.map((assignment) => {
          const cohort = cohorts.find(
            (item) => item.id === assignment.cohortId
          )

          const status = statusConfig[assignment.status]

          const isOverdue =
            assignment.status === "OVERDUE"

          return (
            <article
              key={assignment.id}
              className={`rounded-xl border bg-zinc-950/50 p-4 ${
                isOverdue
                  ? "border-red-500/20"
                  : "border-zinc-800"
              }`}
            >

              {/* Assignment Header */}

              <div className="flex items-start gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10">
                  <BookOpen
                    size={20}
                    className="text-violet-400"
                  />
                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="wrap-break-word text-sm font-semibold text-white">
                    {assignment.title}
                  </h3>

                  <p className="mt-1 text-xs text-zinc-500">
                    {cohort?.name ?? "Cohort unavailable"}
                  </p>

                </div>

              </div>

              {/* Status and Difficulty */}

              <div className="mt-3 flex flex-wrap gap-2">

                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${difficultyStyles[assignment.difficulty]}`}
                >
                  {assignment.difficulty}
                </span>

                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${status.style}`}
                >
                  {status.label}
                </span>

              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                {assignment.description}
              </p>

              {/* Deadline Information */}

              <div className="mt-4 space-y-2 rounded-lg bg-zinc-900/60 p-3">

                <div className="flex items-center gap-2 text-xs text-zinc-400">

                  <CalendarDays size={14} />

                  Due:{" "}
                  {formatDashboardDate(
                    assignment.dueDate
                  )}

                </div>

                <div className={`flex items-center gap-2 text-xs ${
                  isOverdue
                    ? "text-red-400"
                    : "text-amber-400"
                }`}>

                  <Clock size={14} />

                  {getDeadlineLabel(
                    assignment.dueDate
                  )}

                </div>

                <div className="flex items-center gap-2 text-xs text-violet-400">

                  <Zap size={14} />

                  {assignment.maxPoints} maximum points

                </div>

              </div>

              {/* Assignment Action */}

              <button
                type="button"
                disabled
                title="Assignment submission requires backend integration"
                className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs text-zinc-500"
              >

                <ClipboardList size={14} />

                {isPreview
                  ? "Preview Assignment"
                  : "Submission unavailable"}

              </button>

            </article>
          )
        })}

      </div>

      {isPreview && (
        <p className="mt-4 text-[11px] leading-relaxed text-zinc-600">
          Assignment records are illustrative.
          Submission and evaluation APIs will be
          integrated later.
        </p>
      )}

    </section>
  )
}
