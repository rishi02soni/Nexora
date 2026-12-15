
import { useMemo, useState } from "react"

import {
  Activity,
  CalendarDays,
  Code2,
  GitCommitHorizontal,
  Target,
} from "lucide-react"

import type {
  CodingActivity,
  ActivityLevel,
} from "../types/dashboard.types"

import {
  getActivityLevel,
  getActivitySummary,
  formatCompactNumber,
  formatDashboardDate,
} from "../services/dashboard.service"

// ========================================
// Component Types
// ========================================

interface CodingActivityHeatmapProps {
  activity: CodingActivity[]
  isPreview?: boolean
}

interface HeatmapCell {
  date: string
  activity: CodingActivity | null
  isOutsideRange: boolean
}

interface HeatmapWeek {
  id: string
  monthLabel: string
  cells: HeatmapCell[]
}

// ========================================
// Heatmap Configuration
// ========================================

const activityColors: Record<ActivityLevel, string> = {
  0: "bg-zinc-800",
  1: "bg-emerald-950",
  2: "bg-emerald-800",
  3: "bg-emerald-600",
  4: "bg-emerald-400",
}

const activityLevels: ActivityLevel[] = [
  0, 1, 2, 3, 4,
]

const weekDays = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
]

// ========================================
// Date Utilities
// ========================================

function getDateKey(date: Date): string {
  const year = date.getFullYear()

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0")

  const day = String(
    date.getDate()
  ).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function parseDateKey(value: string): Date {
  return new Date(`${value}T00:00:00`)
}

function addDays(
  date: Date,
  days: number
): Date {
  const result = new Date(date)

  result.setDate(
    result.getDate() + days
  )

  return result
}

function getMonthLabel(
  date: Date
): string {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      month: "short",
    }
  ).format(date)
}

// ========================================
// Normalize Activity Records
// ========================================

function normalizeActivity(
  activity: CodingActivity[]
): CodingActivity[] {
  const records = new Map<
    string,
    CodingActivity
  >()

  const today = getDateKey(new Date())

  const earliestDate = getDateKey(
    addDays(new Date(), -364)
  )

  function safeNumber(value: number): number {
    return Number.isFinite(value)
      ? Math.max(0, Math.floor(value))
      : 0
  }

  for (const item of activity) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(item.date)
    ) {
      continue
    }

    const date = parseDateKey(item.date)

    if (
      Number.isNaN(date.getTime()) ||
      getDateKey(date) !== item.date ||
      item.date > today ||
      item.date < earliestDate
    ) {
      continue
    }

    const existing = records.get(
      item.date
    )

    records.set(item.date, {
      date: item.date,

      count:
        (existing?.count ?? 0) +
        safeNumber(item.count),

      problemsSolved:
        (existing?.problemsSolved ?? 0) +
        safeNumber(item.problemsSolved),

      contributions:
        (existing?.contributions ?? 0) +
        safeNumber(item.contributions),
    })
  }

  return Array.from(records.values())
    .sort((first, second) =>
      first.date.localeCompare(second.date)
    )
}

// ========================================
// Generate Calendar Weeks
// ========================================

function buildHeatmapWeeks(
  activity: CodingActivity[]
): HeatmapWeek[] {
  const activityMap = new Map(
    activity.map((item) => [
      item.date,
      item,
    ])
  )

  const endDate = new Date()

  endDate.setHours(0, 0, 0, 0)

  const startDate = addDays(
    endDate,
    -364
  )

  const calendarStart = addDays(
    startDate,
    -startDate.getDay()
  )

  const calendarEnd = addDays(
    endDate,
    6 - endDate.getDay()
  )

  const startKey = getDateKey(startDate)

  const endKey = getDateKey(endDate)

  const weeks: HeatmapWeek[] = []

  let cursor = new Date(calendarStart)

  let previousMonth = ""

  while (cursor <= calendarEnd) {
    const cells: HeatmapCell[] = []

    let monthLabel = ""

    const weekId = getDateKey(cursor)

    for (
      let dayIndex = 0;
      dayIndex < 7;
      dayIndex++
    ) {
      const dateKey = getDateKey(cursor)

      const isOutsideRange =
        dateKey < startKey ||
        dateKey > endKey

      if (!isOutsideRange) {
        const monthKey =
          `${cursor.getFullYear()}-${cursor.getMonth()}`

        if (monthKey !== previousMonth) {
          monthLabel = getMonthLabel(
            cursor
          )

          previousMonth = monthKey
        }
      }

      cells.push({
        date: dateKey,

        activity:
          activityMap.get(dateKey) ?? null,

        isOutsideRange,
      })

      cursor = addDays(cursor, 1)
    }

    weeks.push({
      id: weekId,
      monthLabel,
      cells,
    })
  }

  return weeks
}

// ========================================
// Main Component
// ========================================

export default function CodingActivityHeatmap({
  activity,
  isPreview = false,
}: CodingActivityHeatmapProps) {
  const [selectedDate, setSelectedDate] =
    useState<string | null>(null)

  const [hoveredDate, setHoveredDate] =
    useState<string | null>(null)

  const normalizedActivity = useMemo(
    () => normalizeActivity(activity),
    [activity]
  )

  const weeks = useMemo(
    () => buildHeatmapWeeks(
      normalizedActivity
    ),
    [normalizedActivity]
  )

  const summary = useMemo(
    () => getActivitySummary(
      normalizedActivity
    ),
    [normalizedActivity]
  )

  const consistency = Math.round(
    (summary.activeDays / 365) * 100
  )

  const displayedDate =
    hoveredDate ?? selectedDate

  const displayedActivity =
    normalizedActivity.find(
      (item) => item.date === displayedDate
    )

  const statistics = [
    {
      title: "Total Activity",

      value: formatCompactNumber(
        summary.totalActivity
      ),

      icon: Activity,

      color: "text-indigo-400",

      background: "bg-indigo-500/10",
    },

    {
      title: "Problems Solved",

      value: formatCompactNumber(
        summary.totalProblemsSolved
      ),

      icon: Code2,

      color: "text-sky-400",

      background: "bg-sky-500/10",
    },

    {
      title: "Contributions",

      value: formatCompactNumber(
        summary.totalContributions
      ),

      icon: GitCommitHorizontal,

      color: "text-violet-400",

      background: "bg-violet-500/10",
    },

    {
      title: "Active Days",

      value: `${summary.activeDays}/365`,

      icon: CalendarDays,

      color: "text-emerald-400",

      background: "bg-emerald-500/10",
    },

    {
      title: "Consistency",

      value: `${consistency}%`,

      icon: Target,

      color: "text-orange-400",

      background: "bg-orange-500/10",
    },
  ]

  return (
    <section
      aria-labelledby="coding-activity-title"
      className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6"
    >

      {/* Header */}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">

        <div>

          <div className="flex flex-wrap items-center gap-3">

            <h2
              id="coding-activity-title"
              className="text-lg font-semibold text-white"
            >
              Coding Activity
            </h2>

            {isPreview && (
              <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-medium text-amber-400">
                Demo Data
              </span>
            )}

          </div>

          <p className="mt-1 text-sm text-zinc-500">
            Track your coding consistency over
            the last 365 days.
          </p>

        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10">

          <Activity
            size={21}
            className="text-indigo-400"
          />

        </div>

      </div>

      {/* Activity Statistics */}

      <div className="mb-7 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">

        {statistics.map((stat) => (
          <article
            key={stat.title}
            className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4"
          >

            <div
              className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${stat.background}`}
            >

              <stat.icon
                size={18}
                className={stat.color}
              />

            </div>

            <p className="text-xs text-zinc-500">
              {stat.title}
            </p>

            <p className="mt-1 wrap-break-word text-xl font-bold text-white">
              {stat.value}
            </p>

          </article>
        ))}

      </div>

      {/* Empty State */}

      {normalizedActivity.length === 0 && (
        <div className="mb-5 rounded-xl border border-dashed border-zinc-700 bg-zinc-950/40 p-5 text-center">

          <CalendarDays
            size={28}
            className="mx-auto mb-3 text-zinc-500"
          />

          <p className="text-sm font-medium text-zinc-300">
            No coding activity recorded
          </p>

          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
            Your coding activity will appear here
            when platform synchronization becomes
            available.
          </p>

        </div>
      )}

      {/* Interactive Activity Calendar */}

      <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">

        <div className="overflow-x-auto pb-3">

          <div className="flex min-w-max gap-2">

            {/* Weekday Labels */}

            <div className="flex shrink-0 flex-col">

              <div className="h-6" />

              <div className="flex flex-col gap-[3px]">

                {weekDays.map((day, index) => (
                  <div
                    key={day}
                    className="flex h-3 items-center text-[10px] text-zinc-500"
                  >
                    {index === 1 ||
                    index === 3 ||
                    index === 5
                      ? day
                      : ""}
                  </div>
                ))}

              </div>

            </div>

            {/* Calendar Columns */}

            <div className="flex gap-[3px]">

              {weeks.map((week) => (
                <div
                  key={week.id}
                  className="flex w-3 shrink-0 flex-col"
                >

                  {/* Month Label */}

                  <div className="relative h-6">

                    {week.monthLabel && (
                      <span className="absolute left-0 top-0 whitespace-nowrap text-[10px] text-zinc-500">
                        {week.monthLabel}
                      </span>
                    )}

                  </div>

                  {/* Daily Activity Cells */}

                  <div className="flex flex-col gap-[3px]">

                    {week.cells.map((cell) => {
                      if (cell.isOutsideRange) {
                        return (
                          <div
                            key={cell.date}
                            aria-hidden="true"
                            className="h-3 w-3"
                          />
                        )
                      }

                      const count =
                        cell.activity?.count ?? 0

                      const level =
                        getActivityLevel(count)

                      const isSelected =
                        selectedDate === cell.date

                      const dateLabel =
                        formatDashboardDate(
                          cell.date
                        )

                      const activityLabel =
                        cell.activity
                          ? `${count} activities`
                          : "No recorded activity"

                      return (
                        <button
                          key={cell.date}
                          type="button"
                          title={`${dateLabel}: ${activityLabel}`}
                          aria-label={`${dateLabel}: ${activityLabel}`}
                          aria-pressed={isSelected}
                          onMouseEnter={() =>
                            setHoveredDate(
                              cell.date
                            )
                          }
                          onMouseLeave={() =>
                            setHoveredDate(null)
                          }
                          onFocus={() =>
                            setHoveredDate(
                              cell.date
                            )
                          }
                          onBlur={() =>
                            setHoveredDate(null)
                          }
                          onClick={() =>
                            setSelectedDate(
                              isSelected
                                ? null
                                : cell.date
                            )
                          }
                          className={`h-3 w-3 shrink-0 rounded-[2px] transition-colors hover:ring-1 hover:ring-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                            activityColors[level]
                          } ${
                            isSelected
                              ? "ring-2 ring-indigo-400"
                              : ""
                          }`}
                        />
                      )
                    })}

                  </div>

                </div>
              ))}

            </div>

          </div>

        </div>

        {/* Legend */}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">

          <p className="text-[11px] text-zinc-500">
            Select a day to explore its activity.
          </p>

          <div className="flex items-center gap-1.5">

            <span className="mr-1 text-[11px] text-zinc-500">
              Less
            </span>

            {activityLevels.map((level) => (
              <span
                key={level}
                aria-label={`Activity level ${level}`}
                className={`h-3 w-3 rounded-[2px] ${activityColors[level]}`}
              />
            ))}

            <span className="ml-1 text-[11px] text-zinc-500">
              More
            </span>

          </div>

        </div>

      </div>

      {/* Date-wise Activity Details */}

      <div
        aria-live="polite"
        className="mt-4 min-h-28 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4"
      >

        {displayedDate ? (
          <>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

              <div className="flex items-center gap-2">

                <CalendarDays
                  size={16}
                  className="text-indigo-400"
                />

                <p className="text-sm font-medium text-zinc-300">
                  {formatDashboardDate(
                    displayedDate
                  )}
                </p>

              </div>

              <span className="text-xs text-zinc-500">
                {displayedActivity
                  ? "Daily activity"
                  : "No recorded activity"}
              </span>

            </div>

            <div className="grid grid-cols-3 gap-3">

              <div>

                <p className="text-xl font-bold text-white">
                  {displayedActivity?.count ?? 0}
                </p>

                <p className="mt-1 text-xs text-zinc-500">
                  Total activity
                </p>

              </div>

              <div>

                <p className="text-xl font-bold text-sky-400">
                  {displayedActivity?.problemsSolved ?? 0}
                </p>

                <p className="mt-1 text-xs text-zinc-500">
                  Problems solved
                </p>

              </div>

              <div>

                <p className="text-xl font-bold text-emerald-400">
                  {displayedActivity?.contributions ?? 0}
                </p>

                <p className="mt-1 text-xs text-zinc-500">
                  Contributions
                </p>

              </div>

            </div>

          </>
        ) : (
          <div className="flex min-h-20 flex-col items-center justify-center text-center">

            <Activity
              size={20}
              className="mb-2 text-zinc-600"
            />

            <p className="text-xs text-zinc-500">
              Hover over or select any day to
              view detailed coding activity.
            </p>

          </div>
        )}

      </div>

      {/* Development Notice */}

      {isPreview && (
        <p className="mt-4 text-[11px] leading-relaxed text-zinc-600">
          Activity shown in this preview is
          illustrative. Actual coding records
          require platform API integration.
        </p>
      )}

    </section>
  )
}
