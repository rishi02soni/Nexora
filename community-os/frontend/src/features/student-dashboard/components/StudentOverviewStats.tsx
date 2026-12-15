
import {
  Code2,
  GitCommitHorizontal,
  Flame,
  Trophy,
  Zap,
  GraduationCap,
  ClipboardCheck,
  CalendarCheck,
} from "lucide-react"

import type {
  LucideIcon,
} from "lucide-react"

import type {
  DashboardOverview,
} from "../types/dashboard.types"

import {
  formatCompactNumber,
  clampPercentage,
  calculatePercentage,
} from "../services/dashboard.service"

interface StudentOverviewStatsProps {
  overview: DashboardOverview
}

interface StatCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
  iconClass: string
  iconBackground: string
  progress?: number
  progressClass?: string
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
  iconBackground,
  progress,
  progressClass = "bg-indigo-500",
}: StatCardProps) {
  const safeProgress =
    progress !== undefined
      ? clampPercentage(progress)
      : undefined

  return (
    <article className="group relative min-w-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 transition-colors duration-200 hover:border-zinc-700">

      {/* Card Header */}

      <div className="mb-5 flex items-start justify-between gap-3">

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBackground}`}
        >

          <Icon
            size={21}
            className={iconClass}
          />

        </div>

      </div>

      {/* Card Title */}

      <p className="text-sm font-medium text-zinc-400">
        {title}
      </p>

      {/* Metric */}

      <h3 className="mt-2 wrap-break-word text-2xl font-bold tracking-tight text-white md:text-3xl">
        {value}
      </h3>

      {/* Supporting Description */}

      <p className="mt-2 text-xs leading-relaxed text-zinc-500">
        {description}
      </p>

      {/* Optional Progress Bar */}

      {safeProgress !== undefined && (
        <div className="mt-4">

          <div
            role="progressbar"
            aria-label={title}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={safeProgress}
            className="h-1.5 overflow-hidden rounded-full bg-zinc-800"
          >

            <div
              className={`h-full rounded-full transition-all duration-500 ${progressClass}`}
              style={{
                width: `${safeProgress}%`,
              }}
            />

          </div>

        </div>
      )}

    </article>
  )
}

export default function StudentOverviewStats({
  overview,
}: StudentOverviewStatsProps) {
  const courseProgress = clampPercentage(
    overview.courseProgress
  )

  const attendance = clampPercentage(
    overview.attendancePercentage
  )

  const assignmentProgress =
    calculatePercentage(
      overview.assignmentsCompleted,
      overview.totalAssignments
    )

  const statistics: StatCardProps[] = [
    {
      title: "Problems Solved",

      value: formatCompactNumber(
        overview.problemsSolved
      ),

      description:
        "Across connected coding platforms",

      icon: Code2,

      iconClass: "text-indigo-400",

      iconBackground: "bg-indigo-500/10",
    },

    {
      title: "GitHub Contributions",

      value: formatCompactNumber(
        overview.githubContributions
      ),

      description:
        "Recorded development contributions",

      icon: GitCommitHorizontal,

      iconClass: "text-sky-400",

      iconBackground: "bg-sky-500/10",
    },

    {
      title: "Current Streak",

      value: `${overview.currentStreak} days`,

      description:
        `Longest streak: ${overview.longestStreak} days`,

      icon: Flame,

      iconClass: "text-orange-400",

      iconBackground: "bg-orange-500/10",
    },

    {
      title: "Community Rank",

      value:
        overview.globalRank !== null
          ? `#${overview.globalRank}`
          : "Unranked",

      description:
        "Among active community students",

      icon: Trophy,

      iconClass: "text-amber-400",

      iconBackground: "bg-amber-500/10",
    },

    {
      title: "Total Points",

      value: formatCompactNumber(
        overview.totalPoints
      ),

      description:
        "Recorded learning and coding points",

      icon: Zap,

      iconClass: "text-violet-400",

      iconBackground: "bg-violet-500/10",
    },

    {
      title: "Course Progress",

      value: `${courseProgress}%`,

      description:
        "Overall learning completion",

      icon: GraduationCap,

      iconClass: "text-emerald-400",

      iconBackground: "bg-emerald-500/10",

      progress: courseProgress,

      progressClass: "bg-emerald-500",
    },

    {
      title: "Assignments",

      value:
        `${overview.assignmentsCompleted}/${overview.totalAssignments}`,

      description:
        overview.totalAssignments > 0
          ? `${assignmentProgress}% completed`
          : "No assignments recorded",

      icon: ClipboardCheck,

      iconClass: "text-cyan-400",

      iconBackground: "bg-cyan-500/10",

      progress: assignmentProgress,

      progressClass: "bg-cyan-500",
    },

    {
      title: "Attendance",

      value: `${attendance}%`,

      description:
        "Recorded session attendance",

      icon: CalendarCheck,

      iconClass: "text-pink-400",

      iconBackground: "bg-pink-500/10",

      progress: attendance,

      progressClass: "bg-pink-500",
    },
  ]

  return (
    <section
      aria-labelledby="student-overview-title"
      className="space-y-4"
    >

      <div>

        <h2
          id="student-overview-title"
          className="text-lg font-semibold text-white"
        >
          Performance Overview
        </h2>

        <p className="mt-1 text-sm text-zinc-500">
          Track your coding, learning and community performance.
        </p>

      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statistics.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}

      </div>

    </section>
  )
}
