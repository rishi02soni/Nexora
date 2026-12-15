
import {
  Layers,
  Users,
  CalendarDays,
  ArrowRight,
  Pencil,
  Archive,
  Trash2,
} from "lucide-react"

import type { Cohort } from "../types/cohort.types"
import { mockMentors } from "../data/cohort.mock"

interface CohortCardProps {
  cohort: Cohort
  onView: (cohort: Cohort) => void
  onEdit: (cohort: Cohort) => void
  onArchive: (cohort: Cohort) => void
  onDelete: (cohort: Cohort) => void
}

const statusStyles = {
  ACTIVE: "bg-emerald-500/10 text-emerald-400",
  UPCOMING: "bg-amber-500/10 text-amber-400",
  COMPLETED: "bg-indigo-500/10 text-indigo-400",
  ARCHIVED: "bg-zinc-800 text-zinc-400",
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`)
    .toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
}

export default function CohortCard({
  cohort,
  onView,
  onEdit,
  onArchive,
  onDelete,
}: CohortCardProps) {
  const mentors = mockMentors
    .filter((mentor) =>
      cohort.mentorIds.includes(mentor.id)
    )
    .map((mentor) => mentor.fullName)

  const progress = Math.min(
    100,
    Math.max(0, cohort.progress)
  )

  return (
    <article className="flex h-full flex-col rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-indigo-500/40">

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10">
          <Layers
            size={23}
            className="text-indigo-400"
          />
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[cohort.status]}`}
        >
          {cohort.status}
        </span>
      </div>

      {/* Cohort Information */}
      <h2 className="mt-5 text-lg font-semibold text-white">
        {cohort.name}
      </h2>

      <p className="mt-1 text-xs text-indigo-400">
        {cohort.category}
      </p>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-400">
        {cohort.description}
      </p>

      <div className="mt-4">
        <span className="rounded-md border border-zinc-700 px-2 py-1 text-xs text-zinc-400">
          {cohort.level}
        </span>
      </div>

      {/* Mentor and Student Details */}
      <div className="mt-5 space-y-3 text-sm text-zinc-400">

        <p className="flex items-center gap-2">
          <Users size={16} />
          {cohort.enrolledStudents}/{cohort.capacity} Students
        </p>

        <p className="flex items-center gap-2">
          <CalendarDays size={16} />
          {formatDate(cohort.startDate)}
          {" — "}
          {formatDate(cohort.endDate)}
        </p>

        <p className="text-xs">
          Mentors:{" "}
          <span className="text-zinc-300">
            {mentors.length
              ? mentors.join(", ")
              : "Not assigned"}
          </span>
        </p>

      </div>

      {/* Course Progress */}
      <div className="mt-6">
        <div className="flex justify-between text-xs">
          <span className="text-zinc-400">
            Course Progress
          </span>

          <span className="text-indigo-400">
            {progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={`${cohort.name} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800"
        >
          <div
            className="h-full rounded-full bg-indigo-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-auto pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">

          <button
            type="button"
            onClick={() => onView(cohort)}
            className="flex items-center gap-2 text-sm font-medium text-indigo-400 hover:text-indigo-300"
          >
            View Details
            <ArrowRight size={16} />
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              title="Edit cohort"
              aria-label="Edit cohort"
              onClick={() => onEdit(cohort)}
              className="text-zinc-400 hover:text-indigo-400"
            >
              <Pencil size={17} />
            </button>

            {cohort.status !== "ARCHIVED" && (
              <button
                type="button"
                title="Archive cohort"
                aria-label="Archive cohort"
                onClick={() => onArchive(cohort)}
                className="text-zinc-400 hover:text-amber-400"
              >
                <Archive size={17} />
              </button>
            )}

            <button
              type="button"
              title="Delete cohort"
              aria-label="Delete cohort"
              onClick={() => onDelete(cohort)}
              className="text-zinc-400 hover:text-red-400"
            >
              <Trash2 size={17} />
            </button>
          </div>

        </div>
      </div>

    </article>
  )
}
