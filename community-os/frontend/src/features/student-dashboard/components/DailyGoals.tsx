
import { useMemo, useState } from "react"

import {
  Target,
  Code2,
  Clock,
  ClipboardCheck,
  Video,
  GitCommitHorizontal,
  CheckCircle2,
  CalendarDays,
  TrendingUp,
  Flame,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"

import type {
  StudentGoal,
  GoalType,
  GoalPeriod,
} from "../types/dashboard.types"

import {
  formatDashboardDate,
} from "../services/dashboard.service"

// ========================================
// Component Types
// ========================================

interface DailyGoalsProps {
  goals: StudentGoal[]
  isPreview?: boolean
}

interface GoalConfiguration {
  icon: LucideIcon
  color: string
  background: string
  progressColor: string
}

// ========================================
// Goal Configuration
// ========================================

const goalConfig: Record<
  GoalType,
  GoalConfiguration
> = {
  PROBLEMS_SOLVED: {
    icon: Code2,
    color: "text-indigo-400",
    background: "bg-indigo-500/10",
    progressColor: "bg-indigo-500",
  },

  CODING_MINUTES: {
    icon: Clock,
    color: "text-sky-400",
    background: "bg-sky-500/10",
    progressColor: "bg-sky-500",
  },

  ASSIGNMENTS: {
    icon: ClipboardCheck,
    color: "text-violet-400",
    background: "bg-violet-500/10",
    progressColor: "bg-violet-500",
  },

  SESSIONS: {
    icon: Video,
    color: "text-orange-400",
    background: "bg-orange-500/10",
    progressColor: "bg-orange-500",
  },

  CONTRIBUTIONS: {
    icon: GitCommitHorizontal,
    color: "text-cyan-400",
    background: "bg-cyan-500/10",
    progressColor: "bg-cyan-500",
  },
}

// ========================================
// Goal Utilities
// ========================================

function getGoalProgress(
  goal: StudentGoal
): number {
  if (
    !Number.isFinite(goal.target) ||
    !Number.isFinite(goal.current) ||
    goal.target <= 0
  ) {
    return 0
  }

  return Math.min(
    100,
    Math.max(
      0,
      Math.floor(
        (goal.current / goal.target) * 100
      )
    )
  )
}

function isGoalCompleted(
  goal: StudentGoal
): boolean {
  return (
    Number.isFinite(goal.target) &&
    Number.isFinite(goal.current) &&
    goal.target > 0 &&
    goal.current >= goal.target
  )
}

function getGoalStatus(
  goal: StudentGoal
): string {
  if (isGoalCompleted(goal)) {
    return "Completed"
  }

  const now = Date.now()

  const start = new Date(
    goal.startDate.length === 10
      ? `${goal.startDate}T00:00:00`
      : goal.startDate
  ).getTime()

  const end = new Date(
    goal.endDate.length === 10
      ? `${goal.endDate}T23:59:59.999`
      : goal.endDate
  ).getTime()

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end < start
  ) {
    return "Schedule unavailable"
  }

  if (now < start) {
    return "Upcoming"
  }

  if (now > end) {
    return "Expired"
  }

  return "In Progress"
}

// ========================================
// Individual Goal Card
// ========================================

function GoalCard({
  goal,
}: {
  goal: StudentGoal
}) {
  const config = goalConfig[goal.type]

  const Icon = config.icon

  const progress = getGoalProgress(goal)

  const completed = isGoalCompleted(goal)

  const status = getGoalStatus(goal)

  const current = Number.isFinite(goal.current)
    ? Math.max(0, goal.current)
    : 0

  return (
    <article
      className={`rounded-xl border bg-zinc-950/50 p-4 transition-colors ${
        completed
          ? "border-emerald-500/20"
          : "border-zinc-800 hover:border-zinc-700"
      }`}
    >

      {/* Goal Header */}

      <div className="flex items-start gap-3">

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.background}`}
        >
          <Icon
            size={20}
            className={config.color}
          />
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="wrap-break-word text-sm font-semibold text-zinc-200">
            {goal.title}
          </h3>

          <p className="mt-1 text-xs text-zinc-500">
            {goal.period === "DAILY"
              ? "Daily target"
              : "Weekly target"}
          </p>

        </div>

        {completed ? (
          <CheckCircle2
            size={21}
            className="shrink-0 text-emerald-400"
          />
        ) : (
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] ${
              status === "Expired"
                ? "bg-red-500/10 text-red-400"
                : "bg-zinc-800 text-zinc-400"
            }`}
          >
            {status}
          </span>
        )}

      </div>

      {/* Progress Information */}

      <div className="mb-2 mt-5 flex items-center justify-between gap-3">

        <p className="text-xs text-zinc-400">

          <span className="font-semibold text-zinc-200">
            {current.toLocaleString("en-IN")}
          </span>

          {" / "}

          {goal.target.toLocaleString("en-IN")}

          {" "}

          {goal.unit}

        </p>

        <span
          className={`text-xs font-semibold ${
            completed
              ? "text-emerald-400"
              : config.color
          }`}
        >
          {progress}%
        </span>

      </div>

      {/* Progress Bar */}

      <div
        role="progressbar"
        aria-label={`${goal.title} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="h-2 overflow-hidden rounded-full bg-zinc-800"
      >

        <div
          className={`h-full rounded-full transition-all duration-500 ${
            completed
              ? "bg-emerald-500"
              : config.progressColor
          }`}
          style={{
            width: `${progress}%`,
          }}
        />

      </div>

      {/* Goal Footer */}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">

        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">

          <CalendarDays size={13} />

          Ends {formatDashboardDate(goal.endDate)}

        </div>

        {completed && (
          <span className="text-[11px] font-medium text-emerald-400">
            Target achieved
          </span>
        )}

      </div>

    </article>
  )
}

// ========================================
// Main Component
// ========================================

export default function DailyGoals({
  goals,
  isPreview = false,
}: DailyGoalsProps) {
  const [period, setPeriod] =
    useState<GoalPeriod>("DAILY")

  const filteredGoals = useMemo(
    () =>
      goals.filter(
        (goal) => goal.period === period
      ),
    [goals, period]
  )

  const completedGoals =
    filteredGoals.filter(
      isGoalCompleted
    ).length

  const completionRate =
    filteredGoals.length > 0
      ? Math.round(
          (
            completedGoals /
            filteredGoals.length
          ) * 100
        )
      : 0

  const statistics = [
    {
      label: "Total Goals",
      value: filteredGoals.length,
      icon: Target,
      color: "text-indigo-400",
    },

    {
      label: "Completed",
      value: completedGoals,
      icon: CheckCircle2,
      color: "text-emerald-400",
    },

    {
      label: "Completion",
      value: `${completionRate}%`,
      icon: TrendingUp,
      color: "text-violet-400",
    },
  ]

  return (
    <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6">

      {/* Header */}

      <div className="mb-6 flex items-start justify-between gap-3">

        <div>

          <h2 className="text-lg font-semibold text-white">
            Learning Goals
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Build consistency, one goal at a time.
          </p>

        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">

          <Target
            size={21}
            className="text-indigo-400"
          />

        </div>

      </div>

      {/* Period Selection */}

      <div
        role="group"
        aria-label="Goal period"
        className="mb-6 flex rounded-xl border border-zinc-800 bg-zinc-950 p-1"
      >

        {(["DAILY", "WEEKLY"] as const).map(
          (item) => (
            <button
              key={item}
              type="button"
              aria-pressed={period === item}
              onClick={() => setPeriod(item)}
              className={`flex-1 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors ${
                period === item
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
              }`}
            >
              {item === "DAILY"
                ? "Daily Goals"
                : "Weekly Goals"}
            </button>
          )
        )}

      </div>

      {/* Statistics */}

      <div className="mb-6 grid grid-cols-3 gap-2">

        {statistics.map((stat) => (
          <article
            key={stat.label}
            className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3"
          >

            <stat.icon
              size={18}
              className={stat.color}
            />

            <p className="mt-2 text-xl font-bold text-white">
              {stat.value}
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              {stat.label}
            </p>

          </article>
        ))}

      </div>

      {/* Completion Message */}

      {filteredGoals.length > 0 &&
        completedGoals === filteredGoals.length && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">

            <Flame
              size={22}
              className="shrink-0 text-emerald-400"
            />

            <div>

              <p className="text-sm font-semibold text-emerald-400">
                All goals completed!
              </p>

              <p className="mt-1 text-xs text-zinc-400">
                Great work completing your learning targets.
              </p>

            </div>

          </div>
        )}

      {/* Goals */}

      {filteredGoals.length > 0 ? (
        <div className="space-y-3">

          {filteredGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
            />
          ))}

        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-zinc-700 p-9 text-center">

          <Target
            size={36}
            className="mx-auto mb-3 text-zinc-600"
          />

          <h3 className="text-sm font-semibold text-zinc-300">
            No {period.toLowerCase()} goals available
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-zinc-500">
            Your assigned learning targets will appear here.
          </p>

        </div>
      )}

      {/* Development Notice */}

      {isPreview && (
        <p className="mt-5 border-t border-zinc-800 pt-4 text-[11px] leading-relaxed text-zinc-600">
          Goals use illustrative development records.
          Automatic progress tracking and goal management
          require backend integration.
        </p>
      )}

    </section>
  )
}
