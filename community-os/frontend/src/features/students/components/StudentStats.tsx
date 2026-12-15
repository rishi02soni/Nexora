
import {
  Users,
  UserCheck,
  Clock3,
  ShieldAlert,
  TrendingUp,
  UserMinus,
} from "lucide-react"

import type {
  StudentStatistics,
} from "../types/student.types"

interface StudentStatsProps {
  statistics: StudentStatistics
}

export default function StudentStats({
  statistics,
}: StudentStatsProps) {
  const cards = [
    {
      title: "Total Students",
      value: statistics.totalStudents,
      icon: Users,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
      description: "Registered students",
    },
    {
      title: "Active Students",
      value: statistics.activeStudents,
      icon: UserCheck,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      description: "Currently active",
    },
    {
      title: "Pending Approval",
      value: statistics.pendingStudents,
      icon: Clock3,
      color: "text-amber-400",
      background: "bg-amber-500/10",
      description: "Awaiting approval",
    },
    {
      title: "Suspended",
      value: statistics.suspendedStudents,
      icon: ShieldAlert,
      color: "text-red-400",
      background: "bg-red-500/10",
      description: "Restricted accounts",
    },
    {
      title: "Inactive Students",
      value: statistics.inactiveStudents,
      icon: UserMinus,
      color: "text-zinc-400",
      background: "bg-zinc-500/10",
      description: "Inactive accounts",
    },
    {
      title: "Average Progress",
      value: `${statistics.averageProgress}%`,
      icon: TrendingUp,
      color: "text-violet-400",
      background: "bg-violet-500/10",
      description: "Overall course progress",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {cards.map((card) => (
        <div
          key={card.title}
          className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 transition hover:border-indigo-500/30"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-zinc-400">
              {card.title}
            </p>

            <div
              className={`rounded-xl p-3 ${card.background}`}
            >
              <card.icon
                size={20}
                className={card.color}
              />
            </div>
          </div>

          <h3 className="mt-4 text-3xl font-bold tracking-tight text-white">
            {card.value}
          </h3>

          <p className="mt-2 text-xs text-zinc-500">
            {card.description}
          </p>
        </div>
      ))}
    </div>
  )
}
