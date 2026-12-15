
import { useMemo, useState } from "react"

import {
  Activity,
  Code2,
  ClipboardCheck,
  Video,
  Users,
  Link2,
  Trophy,
  Flame,
  Target,
  Clock,
  Zap,
  ChevronDown,
  History,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"

import type {
  StudentActivity,
  StudentActivityType,
} from "../types/dashboard.types"

import {
  formatRelativeTime,
  formatDashboardDate,
  formatCompactNumber,
} from "../services/dashboard.service"

// ========================================
// Component Types
// ========================================

interface RecentActivityProps {
  activities: StudentActivity[]
  isPreview?: boolean
}

type ActivityFilter =
  | "ALL"
  | "CODING"
  | "LEARNING"
  | "ACHIEVEMENTS"
  | "PROFILES"

interface ActivityConfiguration {
  label: string
  icon: LucideIcon
  color: string
  background: string
  category: Exclude<ActivityFilter, "ALL">
}

// ========================================
// Activity Configuration
// ========================================

const activityConfig: Record<
  StudentActivityType,
  ActivityConfiguration
> = {
  PROBLEM_SOLVED: {
    label: "Coding",
    icon: Code2,
    color: "text-indigo-400",
    background: "bg-indigo-500/10",
    category: "CODING",
  },

  ASSIGNMENT_SUBMITTED: {
    label: "Assignment",
    icon: ClipboardCheck,
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
    category: "LEARNING",
  },

  SESSION_ATTENDED: {
    label: "Session",
    icon: Video,
    color: "text-sky-400",
    background: "bg-sky-500/10",
    category: "LEARNING",
  },

  COHORT_JOINED: {
    label: "Cohort",
    icon: Users,
    color: "text-violet-400",
    background: "bg-violet-500/10",
    category: "LEARNING",
  },

  PROFILE_CONNECTED: {
    label: "Profile",
    icon: Link2,
    color: "text-cyan-400",
    background: "bg-cyan-500/10",
    category: "PROFILES",
  },

  ACHIEVEMENT_UNLOCKED: {
    label: "Achievement",
    icon: Trophy,
    color: "text-amber-400",
    background: "bg-amber-500/10",
    category: "ACHIEVEMENTS",
  },

  STREAK_UPDATED: {
    label: "Streak",
    icon: Flame,
    color: "text-orange-400",
    background: "bg-orange-500/10",
    category: "CODING",
  },

  GOAL_COMPLETED: {
    label: "Goal",
    icon: Target,
    color: "text-pink-400",
    background: "bg-pink-500/10",
    category: "ACHIEVEMENTS",
  },
}

const filters: {
  value: ActivityFilter
  label: string
}[] = [
  { value: "ALL", label: "All Activity" },
  { value: "CODING", label: "Coding" },
  { value: "LEARNING", label: "Learning" },
  { value: "ACHIEVEMENTS", label: "Achievements" },
  { value: "PROFILES", label: "Profiles" },
]

const PAGE_SIZE = 5

// ========================================
// Activity Normalization
// ========================================

function normalizeActivities(
  activities: StudentActivity[]
): StudentActivity[] {
  const uniqueActivities = new Map<
    string,
    StudentActivity
  >()

  const now = Date.now()

  for (const activity of activities) {
    const timestamp = new Date(
      activity.createdAt
    ).getTime()

    if (
      !activity.id ||
      !Number.isFinite(timestamp) ||
      timestamp > now ||
      !Object.prototype.hasOwnProperty.call(
        activityConfig,
        activity.type
      )
    ) {
      continue
    }

    const existing = uniqueActivities.get(
      activity.id
    )

    if (
      !existing ||
      timestamp >
        new Date(existing.createdAt).getTime()
    ) {
      uniqueActivities.set(
        activity.id,
        activity
      )
    }
  }

  return Array.from(
    uniqueActivities.values()
  ).sort(
    (first, second) =>
      new Date(second.createdAt).getTime() -
      new Date(first.createdAt).getTime()
  )
}

// ========================================
// Points Utility
// ========================================

function getActivityPoints(
  activity: StudentActivity
): number {
  const points = activity.points ?? 0

  return Number.isFinite(points)
    ? Math.max(0, points)
    : 0
}

// ========================================
// Individual Activity Item
// ========================================

function ActivityItem({
  activity,
  isLast,
}: {
  activity: StudentActivity
  isLast: boolean
}) {
  const config = activityConfig[activity.type]

  const Icon = config.icon

  const points = getActivityPoints(activity)

  return (
    <li className="relative flex gap-3 pb-6">

      {/* Timeline Connector */}

      {!isLast && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-5 top-11 w-px bg-zinc-800"
        />
      )}

      {/* Activity Icon */}

      <div
        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-800 ${config.background}`}
      >
        <Icon
          size={19}
          className={config.color}
          aria-hidden="true"
        />
      </div>

      {/* Activity Content */}

      <div className="min-w-0 flex-1">

        <div className="flex flex-wrap items-start justify-between gap-2">

          <div className="min-w-0 flex-1">

            <span
              className={`text-[10px] font-medium ${config.color}`}
            >
              {config.label}
            </span>

            <h3 className="mt-1 wrap-break-word text-sm font-semibold text-zinc-200">
              {activity.title}
            </h3>

          </div>

          {points > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/15 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">

              <Zap size={12} />

              +{formatCompactNumber(points)} XP

            </span>
          )}

        </div>

        <p className="mt-1.5 wrap-break-word text-xs leading-relaxed text-zinc-400">
          {activity.description}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">

          <Clock
            size={12}
            className="text-zinc-600"
          />

          <time
            dateTime={activity.createdAt}
            title={formatDashboardDate(
              activity.createdAt
            )}
            className="text-[11px] text-zinc-500"
          >
            {formatRelativeTime(
              activity.createdAt
            )}
          </time>

        </div>

      </div>

    </li>
  )
}

// ========================================
// Main Component
// ========================================

export default function RecentActivity({
  activities,
  isPreview = false,
}: RecentActivityProps) {
  const [filter, setFilter] =
    useState<ActivityFilter>("ALL")

  const [visibleCount, setVisibleCount] =
    useState(PAGE_SIZE)

  const normalizedActivities = useMemo(
    () => normalizeActivities(activities),
    [activities]
  )

  const filteredActivities = useMemo(
    () =>
      normalizedActivities.filter(
        (activity) =>
          filter === "ALL" ||
          activityConfig[activity.type]
            .category === filter
      ),
    [normalizedActivities, filter]
  )

  const visibleActivities =
    filteredActivities.slice(
      0,
      visibleCount
    )

  const totalPoints = normalizedActivities.reduce(
    (total, activity) =>
      total + getActivityPoints(activity),
    0
  )

  const codingActivities =
    normalizedActivities.filter(
      (activity) =>
        activityConfig[activity.type]
          .category === "CODING"
    ).length

  const statistics = [
    {
      label: "Activity Records",
      value: normalizedActivities.length,
      icon: Activity,
      color: "text-indigo-400",
    },

    {
      label: "Coding Events",
      value: codingActivities,
      icon: Code2,
      color: "text-sky-400",
    },

    {
      label: "Recorded XP",
      value: formatCompactNumber(totalPoints),
      icon: Zap,
      color: "text-amber-400",
    },
  ]

  function handleFilterChange(
    nextFilter: ActivityFilter
  ) {
    setFilter(nextFilter)
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6">

      {/* Section Header */}

      <div className="mb-6 flex items-start justify-between gap-3">

        <div>

          <h2 className="text-lg font-semibold text-white">
            Recent Activity
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Track your learning and coding milestones.
          </p>

        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">

          <Activity
            size={21}
            className="text-indigo-400"
          />

        </div>

      </div>

      {/* Activity Statistics */}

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

            <p className="mt-2 wrap-break-word text-xl font-bold text-white">
              {stat.value}
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              {stat.label}
            </p>

          </article>
        ))}

      </div>

      {/* Activity Filters */}

      <div
        role="group"
        aria-label="Filter recent activity"
        className="mb-6 flex flex-wrap gap-2"
      >

        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() =>
              handleFilterChange(item.value)
            }
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              filter === item.value
                ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-300"
                : "border-zinc-800 bg-zinc-950/50 text-zinc-400 hover:border-zinc-700 hover:text-white"
            }`}
          >
            {item.label}
          </button>
        ))}

      </div>

      {/* Activity Timeline */}

      {visibleActivities.length > 0 ? (
        <ol className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">

          {visibleActivities.map(
            (activity, index) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                isLast={
                  index ===
                  visibleActivities.length - 1
                }
              />
            )
          )}

        </ol>
      ) : (
        <div className="rounded-xl border border-dashed border-zinc-700 p-9 text-center">

          <History
            size={36}
            className="mx-auto mb-3 text-zinc-600"
          />

          <h3 className="text-sm font-semibold text-zinc-300">
            {filter === "ALL"
              ? "No recent activity"
              : "No matching activity"}
          </h3>

          <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-zinc-500">
            {filter === "ALL"
              ? "Your coding, learning and achievement milestones will appear here."
              : "Try selecting another activity category."}
          </p>

          {filter !== "ALL" && (
            <button
              type="button"
              onClick={() =>
                handleFilterChange("ALL")
              }
              className="mt-4 rounded-lg bg-indigo-500/10 px-4 py-2 text-xs font-medium text-indigo-300 hover:bg-indigo-500/20"
            >
              View All Activity
            </button>
          )}

        </div>
      )}

      {/* Pagination Footer */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

        <p
          aria-live="polite"
          className="text-[11px] text-zinc-500"
        >
          Showing {visibleActivities.length} of{" "}
          {filteredActivities.length} activities
        </p>

        {visibleCount <
          filteredActivities.length && (
          <button
            type="button"
            onClick={() =>
              setVisibleCount(
                (previous) =>
                  previous + PAGE_SIZE
              )
            }
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/50 px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-indigo-500/30 hover:text-indigo-300"
          >

            Load More

            <ChevronDown size={14} />

          </button>
        )}

        {visibleCount > PAGE_SIZE && (
          <button
            type="button"
            onClick={() =>
              setVisibleCount(PAGE_SIZE)
            }
            className="text-xs font-medium text-zinc-400 hover:text-white"
          >
            Show Less
          </button>
        )}

      </div>

      {/* Development Notice */}

      {isPreview && (
        <p className="mt-4 border-t border-zinc-800 pt-4 text-[11px] leading-relaxed text-zinc-600">
          Activity records are illustrative development
          data. Live activity tracking requires backend
          and coding platform integration.
        </p>
      )}

    </section>
  )
}
