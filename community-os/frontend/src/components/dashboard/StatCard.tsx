import {
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  type LucideIcon,
} from "lucide-react"

import type {
  DashboardStat,
} from "@/features/dashboard/types/dashboard.types"

interface StatCardProps {
  stat: DashboardStat
  icon: LucideIcon
}

export default function StatCard({
  stat,
  icon: Icon,
}: StatCardProps) {
  const TrendIcon =
    stat.trend === "up"
      ? ArrowUpRight
      : stat.trend === "down"
        ? ArrowDownRight
        : Minus

  const trendColor =
    stat.trend === "up"
      ? "text-emerald-400"
      : stat.trend === "down"
        ? "text-red-400"
        : "text-zinc-400"

  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-indigo-500/40">

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-zinc-400">
          {stat.title}
        </p>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10">
          <Icon
            size={21}
            className="text-indigo-400"
          />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold tracking-tight text-white">
        {stat.value.toLocaleString("en-IN")}
      </h3>

      <div
        className={`mt-3 flex items-center gap-1 text-xs ${trendColor}`}
      >
        <TrendIcon size={15} />
        <span>{stat.change}</span>
      </div>

    </article>
  )
}