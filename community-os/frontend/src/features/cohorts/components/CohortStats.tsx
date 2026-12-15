
import {
  Layers,
  Activity,
  CalendarClock,
  GraduationCap,
} from "lucide-react"

import type { Cohort } from "../types/cohort.types"

interface CohortStatsProps {
  cohorts: Cohort[]
}

export default function CohortStats({
  cohorts,
}: CohortStatsProps) {
  const stats = [
    {
      title: "Total Cohorts",
      value: cohorts.length,
      icon: Layers,
      color: "bg-indigo-500/10 text-indigo-400",
    },
    {
      title: "Active Cohorts",
      value: cohorts.filter(
        (cohort) => cohort.status === "ACTIVE"
      ).length,
      icon: Activity,
      color: "bg-emerald-500/10 text-emerald-400",
    },
    {
      title: "Upcoming Cohorts",
      value: cohorts.filter(
        (cohort) => cohort.status === "UPCOMING"
      ).length,
      icon: CalendarClock,
      color: "bg-amber-500/10 text-amber-400",
    },
    {
      title: "Total Enrollments",
      value: cohorts.reduce(
        (total, cohort) =>
          total + cohort.enrolledStudents,
        0
      ),
      icon: GraduationCap,
      color: "bg-purple-500/10 text-purple-400",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <article
          key={stat.title}
          className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-indigo-500/40"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-zinc-400">
              {stat.title}
            </p>

            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
            >
              <stat.icon size={21} />
            </div>
          </div>

          <h3 className="mt-4 text-3xl font-bold text-white">
            {stat.value.toLocaleString("en-IN")}
          </h3>
        </article>
      ))}
    </div>
  )
}
