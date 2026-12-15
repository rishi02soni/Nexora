
import { useId, useMemo, useState } from "react"

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartNoAxesCombined,
  Code2,
  GitCommitHorizontal,
  Zap,
  Target,
  TrendingUp,
  CalendarDays,
} from "lucide-react"

import type {
  CodingPerformancePoint,
  PerformancePeriod,
} from "../types/dashboard.types"

import {
  filterPerformanceByPeriod,
  getPerformanceSummary,
  formatCompactNumber,
  formatDashboardDate,
} from "../services/dashboard.service"

// ========================================
// Component Types
// ========================================

interface CodingPerformanceChartProps {
  performance: CodingPerformancePoint[]
  isPreview?: boolean
}

type ChartMetric =
  | "PROBLEMS"
  | "CONTRIBUTIONS"
  | "POINTS"

interface ChartDataPoint
  extends CodingPerformancePoint {
  label: string
  cumulativePoints: number
}

interface ChartMetricConfig {
  label: string
  description: string
  dataKey: keyof ChartDataPoint
  color: string
}

// ========================================
// Chart Configuration
// ========================================

const periods: PerformancePeriod[] = [
  "7D",
  "30D",
  "90D",
  "1Y",
]

const periodLabels: Record<
  PerformancePeriod,
  string
> = {
  "7D": "Last 7 days",
  "30D": "Last 30 days",
  "90D": "Last 90 days",
  "1Y": "Last 365 days",
}

const chartMetrics: ChartMetric[] = [
  "PROBLEMS",
  "CONTRIBUTIONS",
  "POINTS",
]

const metricConfig: Record<
  ChartMetric,
  ChartMetricConfig
> = {
  PROBLEMS: {
    label: "Problems Solved",

    description:
      "Daily coding problems solved during the selected period.",

    dataKey: "problemsSolved",

    color: "#818cf8",
  },

  CONTRIBUTIONS: {
    label: "Contributions",

    description:
      "Daily development contributions during the selected period.",

    dataKey: "contributions",

    color: "#34d399",
  },

  POINTS: {
    label: "Points",

    description:
      "Cumulative points earned within the selected period.",

    dataKey: "cumulativePoints",

    color: "#fbbf24",
  },
}

// ========================================
// Data Normalization
// ========================================

function normalizePerformance(
  performance: CodingPerformancePoint[]
): CodingPerformancePoint[] {
  const records = new Map<
    string,
    CodingPerformancePoint
  >()

  function safeNumber(value: number): number {
    return Number.isFinite(value)
      ? Math.max(0, Math.floor(value))
      : 0
  }

  const today = new Date()

  today.setHours(23, 59, 59, 999)

  for (const item of performance) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(item.date)
    ) {
      continue
    }

    const date = new Date(
      `${item.date}T00:00:00`
    )

    if (
      Number.isNaN(date.getTime()) ||
      date > today
    ) {
      continue
    }

    const normalizedDate = [
      date.getFullYear(),

      String(
        date.getMonth() + 1
      ).padStart(2, "0"),

      String(
        date.getDate()
      ).padStart(2, "0"),
    ].join("-")

    if (normalizedDate !== item.date) {
      continue
    }

    const existing = records.get(
      item.date
    )

    records.set(item.date, {
      date: item.date,

      problemsSolved:
        (existing?.problemsSolved ?? 0) +
        safeNumber(item.problemsSolved),

      contributions:
        (existing?.contributions ?? 0) +
        safeNumber(item.contributions),

      points:
        (existing?.points ?? 0) +
        safeNumber(item.points),
    })
  }

  return Array.from(records.values())
    .sort((first, second) =>
      first.date.localeCompare(second.date)
    )
}

// ========================================
// Date Formatting
// ========================================

function formatChartDate(
  value: string
): string {
  const date = new Date(
    `${value}T00:00:00`
  )

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "short",
    }
  ).format(date)
}

// ========================================
// Calendar Period Filtering
// ========================================

function getCalendarPeriod(
  performance: CodingPerformancePoint[],
  period: PerformancePeriod
): CodingPerformancePoint[] {
  const days: Record<
    PerformancePeriod,
    number
  > = {
    "7D": 7,
    "30D": 30,
    "90D": 90,
    "1Y": 365,
  }

  const start = new Date()

  start.setHours(0, 0, 0, 0)

  start.setDate(
    start.getDate() - days[period] + 1
  )

  const filtered = performance.filter(
    (item) =>
      new Date(
        `${item.date}T00:00:00`
      ) >= start
  )

  return filterPerformanceByPeriod(
    filtered,
    period
  )
}

// ========================================
// Chart Data Transformation
// ========================================

function buildChartData(
  performance: CodingPerformancePoint[]
): ChartDataPoint[] {
  let cumulativePoints = 0

  return performance.map((item) => {
    cumulativePoints += item.points

    return {
      ...item,

      label: formatChartDate(
        item.date
      ),

      cumulativePoints,
    }
  })
}

// ========================================
// Custom Tooltip
// ========================================

interface PerformanceTooltipProps {
  active?: boolean

  payload?: ReadonlyArray<{
    payload?: ChartDataPoint
  }>

  metric: ChartMetric
}

function PerformanceTooltip({
  active,
  payload,
  metric,
}: PerformanceTooltipProps) {
  const data = payload?.[0]?.payload

  if (!active || !data) {
    return null
  }

  const config = metricConfig[metric]

  return (
    <div className="min-w-52 rounded-xl border border-zinc-700 bg-zinc-950 p-4 shadow-xl">

      <p className="mb-3 text-xs font-medium text-zinc-400">
        {formatDashboardDate(data.date)}
      </p>

      <div className="mb-3 flex items-center justify-between gap-6">

        <span className="text-sm text-zinc-300">
          {config.label}
        </span>

        <span
          className="text-lg font-bold"
          style={{
            color: config.color,
          }}
        >
          {Number(
            data[config.dataKey]
          ).toLocaleString("en-IN")}
        </span>

      </div>

      <div className="space-y-2 border-t border-zinc-800 pt-3">

        <div className="flex justify-between gap-4 text-xs">

          <span className="text-zinc-500">
            Problems solved
          </span>

          <span className="text-indigo-400">
            {data.problemsSolved}
          </span>

        </div>

        <div className="flex justify-between gap-4 text-xs">

          <span className="text-zinc-500">
            Contributions
          </span>

          <span className="text-emerald-400">
            {data.contributions}
          </span>

        </div>

        <div className="flex justify-between gap-4 text-xs">

          <span className="text-zinc-500">
            Daily points
          </span>

          <span className="text-amber-400">
            {data.points}
          </span>

        </div>

      </div>

    </div>
  )
}

// ========================================
// Main Component
// ========================================

export default function CodingPerformanceChart({
  performance,
  isPreview = false,
}: CodingPerformanceChartProps) {
  const [period, setPeriod] =
    useState<PerformancePeriod>("30D")

  const [metric, setMetric] =
    useState<ChartMetric>("PROBLEMS")

  const gradientId = useId()

  const normalizedPerformance = useMemo(
    () => normalizePerformance(performance),
    [performance]
  )

  const filteredPerformance = useMemo(
    () =>
      getCalendarPeriod(
        normalizedPerformance,
        period
      ),
    [normalizedPerformance, period]
  )

  const chartData = useMemo(
    () => buildChartData(
      filteredPerformance
    ),
    [filteredPerformance]
  )

  const summary = useMemo(
    () => getPerformanceSummary(
      filteredPerformance
    ),
    [filteredPerformance]
  )

  const config = metricConfig[metric]

  const hasData = chartData.length > 0

  const statistics = [
    {
      title: "Problems Solved",

      value: formatCompactNumber(
        summary.problemsSolved
      ),

      icon: Code2,

      color: "text-indigo-400",

      background: "bg-indigo-500/10",
    },

    {
      title: "Contributions",

      value: formatCompactNumber(
        summary.contributions
      ),

      icon: GitCommitHorizontal,

      color: "text-emerald-400",

      background: "bg-emerald-500/10",
    },

    {
      title: "Points Earned",

      value: formatCompactNumber(
        summary.points
      ),

      icon: Zap,

      color: "text-amber-400",

      background: "bg-amber-500/10",
    },

    {
      title: "Daily Average",

      value:
        summary.averageProblemsPerDay
          .toFixed(1),

      icon: Target,

      color: "text-sky-400",

      background: "bg-sky-500/10",
    },
  ]

  return (
    <section
      aria-labelledby="coding-performance-title"
      className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6"
    >

      {/* Header */}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">

        <div>

          <div className="flex flex-wrap items-center gap-3">

            <h2
              id="coding-performance-title"
              className="text-lg font-semibold text-white"
            >
              Coding Performance
            </h2>

            {isPreview && (
              <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-medium text-amber-400">
                Demo Data
              </span>
            )}

          </div>

          <p className="mt-1 text-sm text-zinc-500">
            Analyze your coding activity,
            consistency and development progress.
          </p>

        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10">

          <ChartNoAxesCombined
            size={21}
            className="text-indigo-400"
          />

        </div>

      </div>

      {/* Period Filters */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2 text-xs text-zinc-400">

          <CalendarDays size={15} />

          {periodLabels[period]}

        </div>

        <div
          role="group"
          aria-label="Performance time period"
          className="flex rounded-xl border border-zinc-800 bg-zinc-950 p-1"
        >

          {periods.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={period === item}
              onClick={() =>
                setPeriod(item)
              }
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                period === item
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}

        </div>

      </div>

      {/* Statistics */}

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">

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

            <p className="mt-2 wrap-break-word text-2xl font-bold text-white">
              {stat.value}
            </p>

          </article>
        ))}

      </div>

      {/* Chart Container */}

      <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">

        {/* Metric Selection */}

        <div
          role="group"
          aria-label="Performance metric"
          className="mb-5 flex flex-wrap gap-2"
        >

          {chartMetrics.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={metric === item}
              onClick={() =>
                setMetric(item)
              }
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                metric === item
                  ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-300"
                  : "border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:text-white"
              }`}
            >
              {metricConfig[item].label}
            </button>
          ))}

        </div>

        {/* Chart Information */}

        <div className="mb-5">

          <div className="flex items-center gap-2">

            <TrendingUp
              size={16}
              style={{
                color: config.color,
              }}
            />

            <h3 className="text-sm font-semibold text-zinc-200">
              {config.label} Trend
            </h3>

          </div>

          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
            {config.description}
          </p>

        </div>

        {/* Responsive Chart */}

        {hasData ? (
          <div
            role="img"
            aria-label={`${config.label} chart for ${periodLabels[period]}`}
            className="h-[280px] w-full min-w-0 md:h-[340px]"
          >

            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
            >

              <AreaChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 12,
                  left: 0,
                  bottom: 5,
                }}
              >

                <defs>

                  <linearGradient
                    id={gradientId}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >

                    <stop
                      offset="0%"
                      stopColor={config.color}
                      stopOpacity={0.35}
                    />

                    <stop
                      offset="100%"
                      stopColor={config.color}
                      stopOpacity={0}
                    />

                  </linearGradient>

                </defs>

                <CartesianGrid
                  stroke="#27272a"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="label"
                  tick={{
                    fill: "#71717a",
                    fontSize: 11,
                  }}
                  tickLine={false}
                  axisLine={{
                    stroke: "#27272a",
                  }}
                  minTickGap={24}
                />

                <YAxis
                  width={48}
                  allowDecimals={false}
                  domain={[0, "auto"]}
                  tick={{
                    fill: "#71717a",
                    fontSize: 11,
                  }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) =>
                    formatCompactNumber(value)
                  }
                />

                <Tooltip
                  content={
                    <PerformanceTooltip
                      metric={metric}
                    />
                  }
                  cursor={{
                    stroke: "#52525b",
                    strokeDasharray: "4 4",
                  }}
                />

                <Area
                  type="linear"
                  dataKey={config.dataKey}
                  name={config.label}
                  stroke={config.color}
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  dot={chartData.length === 1}
                  activeDot={{
                    r: 5,
                    fill: config.color,
                    stroke: "#09090b",
                    strokeWidth: 2,
                  }}
                  isAnimationActive={false}
                />

              </AreaChart>

            </ResponsiveContainer>

          </div>
        ) : (
          <div className="flex h-[280px] flex-col items-center justify-center px-5 text-center md:h-[340px]">

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900">

              <ChartNoAxesCombined
                size={28}
                className="text-zinc-500"
              />

            </div>

            <h3 className="text-sm font-semibold text-zinc-300">
              No performance data available
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-relaxed text-zinc-500">
              No coding performance records were
              found for the selected period.
              Platform synchronization will
              populate this chart.
            </p>

          </div>
        )}

        {/* Chart Legend */}

        {hasData && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">

            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor:
                  config.color,
              }}
            />

            <span className="text-xs text-zinc-400">
              {metric === "POINTS"
                ? "Cumulative points"
                : config.label}
            </span>

          </div>
        )}

      </div>

      {/* Footer */}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

        <p className="text-[11px] text-zinc-500">
          {filteredPerformance.length} daily
          records in selected period
        </p>

        <p className="text-[11px] text-zinc-500">
          Average based on recorded days
        </p>

      </div>

      {isPreview && (
        <p className="mt-3 text-[11px] leading-relaxed text-zinc-600">
          Performance trends are generated from
          illustrative development data.
          Live metrics require coding platform
          API integration.
        </p>
      )}

    </section>
  )
}
