import {
  GraduationCap,
  Users,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react"

import type {
  Cohort,
} from "@/features/cohorts/types/cohort.types"

import type {
  MentorCohortPerformance,
} from "../types/mentor-dashboard.types"

interface MentorCohortsProps {
  cohorts: Cohort[]
  performance: MentorCohortPerformance[]
}

export default function MentorCohorts({
  cohorts,
  performance,
}: MentorCohortsProps) {
  if (cohorts.length === 0) {
    return (
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">

        <h2 className="text-lg font-semibold text-white">
          My Cohorts
        </h2>

        <p className="mt-4 text-sm text-zinc-500">
          No cohorts have been assigned yet.
        </p>

      </section>
    )
  }

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">

      <div className="mb-5 flex items-center justify-between gap-3">

        <div>

          <h2 className="text-lg font-semibold text-white">
            My Cohorts
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            Monitor your assigned learning groups.
          </p>

        </div>

        <GraduationCap
          size={22}
          className="text-indigo-400"
        />

      </div>

      <div className="space-y-4">

        {cohorts.map((cohort) => {
          const stats = performance.find(
            (item) => item.cohortId === cohort.id
          )

          const progress = Math.min(
            100,
            Math.max(0, stats?.averageProgress ?? cohort.progress)
          )

          return (
            <div
              key={cohort.id}
              className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4"
            >

              <div className="flex flex-wrap items-start justify-between gap-3">

                <div className="min-w-0">

                  <h3 className="font-semibold text-white">
                    {cohort.name}
                  </h3>

                  <p className="mt-1 text-xs text-zinc-500">
                    {cohort.category} · {cohort.level}
                  </p>

                </div>

                <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-[10px] font-medium text-indigo-400">
                  {cohort.status}
                </span>

              </div>

              <div className="mt-4 flex flex-wrap gap-4">

                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <Users size={15} />
                  {stats?.enrolledStudents ?? cohort.enrolledStudents} Students
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <CalendarDays size={15} />
                  {stats?.completedSessions ?? 0} Sessions completed
                </div>

              </div>

              <div className="mt-4">

                <div className="mb-2 flex justify-between text-xs">

                  <span className="text-zinc-400">
                    Average progress
                  </span>

                  <span className="font-semibold text-white">
                    {progress}%
                  </span>

                </div>

                <div className="h-2 overflow-hidden rounded-full bg-zinc-800">

                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${progress}%` }}
                  />

                </div>

              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3">

                <span className="text-xs text-zinc-500">
                  {stats?.activeStudents ?? 0} active students
                </span>

                <ArrowUpRight
                  size={16}
                  className="text-zinc-500"
                />

              </div>

            </div>
          )
        })}

      </div>

    </section>
  )
}