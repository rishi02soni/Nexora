
import {
  Users,
  UserCheck,
  Clock,
  ShieldAlert,
  UserMinus,
  CalendarDays,
  Star,
  Timer,
} from "lucide-react"

import type {
  MentorStatistics,
} from "@/features/mentors/types/mentor.types"

interface MentorStatsProps {
  statistics: MentorStatistics
}

export default function MentorStats({
  statistics,
}: MentorStatsProps) {
  const cards = [
    {
      title: "Total Mentors",
      value: statistics.totalMentors,
      icon: Users,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
      description: "Registered mentors",
    },
    {
      title: "Active Mentors",
      value: statistics.activeMentors,
      icon: UserCheck,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      description: "Currently active",
    },
    {
      title: "Pending Approval",
      value: statistics.pendingMentors,
      icon: Clock,
      color: "text-amber-400",
      background: "bg-amber-500/10",
      description: "Awaiting verification",
    },
    {
      title: "Suspended Mentors",
      value: statistics.suspendedMentors,
      icon: ShieldAlert,
      color: "text-red-400",
      background: "bg-red-500/10",
      description: "Restricted accounts",
    },
    {
      title: "Inactive Mentors",
      value: statistics.inactiveMentors,
      icon: UserMinus,
      color: "text-zinc-400",
      background: "bg-zinc-800",
      description: "Inactive accounts",
    },
    {
      title: "Total Sessions",
      value: statistics.totalSessions,
      icon: CalendarDays,
      color: "text-blue-400",
      background: "bg-blue-500/10",
      description: "All recorded sessions",
    },
    {
      title: "Average Rating",
      value: statistics.averageRating > 0
        ? statistics.averageRating.toFixed(2)
        : "N/A",
      icon: Star,
      color: "text-yellow-400",
      background: "bg-yellow-500/10",
      description: "Weighted student feedback",
    },
    {
      title: "Mentoring Hours",
      value: statistics.totalMentoringHours,
      icon: Timer,
      color: "text-violet-400",
      background: "bg-violet-500/10",
      description: "Total mentoring hours",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

      {cards.map((card) => (
        <div
          key={card.title}
          className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-zinc-700"
        >
          <div className="flex items-center justify-between gap-3">

            <p className="text-sm font-medium text-zinc-400">
              {card.title}
            </p>

            <div
              className={`rounded-lg p-3 ${card.background}`}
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
