
import { Layers, Users } from "lucide-react"

import type {
  CohortSummary,
} from "@/features/dashboard/types/dashboard.types"

interface CohortProgressProps {
  cohorts: CohortSummary[]
}

const statusStyles = {
  ACTIVE: "bg-emerald-500/10 text-emerald-400",
  UPCOMING: "bg-amber-500/10 text-amber-400",
  COMPLETED: "bg-indigo-500/10 text-indigo-400",
}

export default function CohortProgress({
  cohorts,
}: CohortProgressProps) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">

      <div className="mb-6 flex items-center gap-3">
        <Layers size={21} className="text-indigo-400" />

        <div>
          <h2 className="text-lg font-semibold text-white">
            Active Cohorts
          </h2>

          <p className="mt-1 text-xs text-zinc-400">
            Monitor cohort learning progress
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {cohorts.map((cohort) => {
          const progress = Math.min(
            100,
            Math.max(0, cohort.progress)
          )

          return (
            <div key={cohort.id}>

              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {cohort.name}
                  </h3>

                  <p className="mt-1 text-xs text-zinc-500">
                    Mentor: {cohort.mentor}
                  </p>
                </div>

                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-medium ${statusStyles[cohort.status]}`}
                >
                  {cohort.status}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
                <span className="flex items-center gap-1">
                  <Users size={14} />
                  {cohort.students} students
                </span>

                <span className="font-medium text-indigo-400">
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
                  className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

            </div>
          )
        })}

        {cohorts.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            No cohorts available.
          </p>
        )}
      </div>

    </section>
  )
}
