
import {
  Eye,
  Pencil,
  Archive,
  Trash2,
  Layers,
} from "lucide-react"

import type { Cohort } from "../types/cohort.types"
import { mockMentors } from "../data/cohort.mock"

interface CohortTableProps {
  cohorts: Cohort[]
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

export default function CohortTable({
  cohorts,
  onView,
  onEdit,
  onArchive,
  onDelete,
}: CohortTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/60">
      <table className="w-full min-w-[950px] text-left text-sm">

        <thead className="border-b border-zinc-800 bg-zinc-900 text-xs uppercase text-zinc-400">
          <tr>
            <th className="px-5 py-4">Cohort</th>
            <th className="px-5 py-4">Mentors</th>
            <th className="px-5 py-4">Students</th>
            <th className="px-5 py-4">Level</th>
            <th className="px-5 py-4">Progress</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-zinc-800">
          {cohorts.map((cohort) => {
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
              <tr
                key={cohort.id}
                className="transition hover:bg-zinc-800/40"
              >
                <td className="px-5 py-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-indigo-500/10 p-3">
                      <Layers
                        size={20}
                        className="text-indigo-400"
                      />
                    </div>

                    <div>
                      <p className="font-semibold text-white">
                        {cohort.name}
                      </p>

                      <p className="mt-1 text-xs text-zinc-500">
                        {cohort.category}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-5 text-zinc-300">
                  {mentors.join(", ") || "Not assigned"}
                </td>

                <td className="px-5 py-5 text-zinc-300">
                  {cohort.enrolledStudents}/{cohort.capacity}
                </td>

                <td className="px-5 py-5 text-xs text-zinc-400">
                  {cohort.level}
                </td>

                <td className="px-5 py-5">
                  <div className="w-24">
                    <p className="mb-2 text-xs text-indigo-400">
                      {progress}%
                    </p>

                    <div
                      role="progressbar"
                      aria-label={`${cohort.name} progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                      className="h-2 overflow-hidden rounded-full bg-zinc-800"
                    >
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>
                  </div>
                </td>

                <td className="px-5 py-5">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[cohort.status]}`}
                  >
                    {cohort.status}
                  </span>
                </td>

                <td className="px-5 py-5">
                  <div className="flex items-center gap-4">

                    <button
                      type="button"
                      title="View details"
                      aria-label="View details"
                      onClick={() => onView(cohort)}
                      className="text-zinc-400 hover:text-indigo-400"
                    >
                      <Eye size={17} />
                    </button>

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
                </td>
              </tr>
            )
          })}

          {cohorts.length === 0 && (
            <tr>
              <td
                colSpan={7}
                className="py-16 text-center text-zinc-500"
              >
                No cohorts found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
