
import {
  Activity,
  GraduationCap,
  Users,
  Layers,
  CalendarDays,
  ClipboardList,
} from "lucide-react"

import type {
  ActivityItem,
} from "@/features/dashboard/types/dashboard.types"

interface RecentActivityProps {
  activities: ActivityItem[]
}

const activityIcons = {
  STUDENT: GraduationCap,
  MENTOR: Users,
  COHORT: Layers,
  SESSION: CalendarDays,
  ASSIGNMENT: ClipboardList,
}

const activityColors = {
  STUDENT: "bg-indigo-500/10 text-indigo-400",
  MENTOR: "bg-purple-500/10 text-purple-400",
  COHORT: "bg-emerald-500/10 text-emerald-400",
  SESSION: "bg-blue-500/10 text-blue-400",
  ASSIGNMENT: "bg-amber-500/10 text-amber-400",
}

export default function RecentActivity({
  activities,
}: RecentActivityProps) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">

      <div className="mb-6 flex items-center gap-3">
        <Activity
          size={21}
          className="text-indigo-400"
        />

        <div>
          <h2 className="text-lg font-semibold text-white">
            Recent Activity
          </h2>

          <p className="mt-1 text-xs text-zinc-400">
            Latest updates across your community
          </p>
        </div>
      </div>

      <div className="divide-y divide-zinc-800">
        {activities.map((activity) => {
          const Icon = activityIcons[activity.type]

          return (
            <article
              key={activity.id}
              className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
            >

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${activityColors[activity.type]}`}
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-white">
                  {activity.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  {activity.description}
                </p>

                <p className="mt-2 text-[11px] text-zinc-500">
                  {activity.time}
                </p>
              </div>

            </article>
          )
        })}

        {activities.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            No recent activity.
          </p>
        )}
      </div>

    </section>
  )
}
