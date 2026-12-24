
import { useMemo, useState } from "react"
import {
  Activity,
  Award,
  BookOpen,
  Code2,
  Download,
  Flame,
  GraduationCap,
  Search,
  TrendingUp,
  Users,
  AlertTriangle,
} from "lucide-react"

import { useStudentStore } from "@/stores/student.store"
import { useCohortStore } from "@/stores/cohort.store"

const LOW_PROGRESS_THRESHOLD = 40
const LOW_ASSIGNMENT_THRESHOLD = 40

export default function StudentPerformanceAnalytics() {
  const students = useStudentStore((state) => state.students)
  const cohorts = useCohortStore((state) => state.cohorts)

  const [search, setSearch] = useState("")
  const [cohortFilter, setCohortFilter] = useState("ALL")

  const cohortNames = useMemo(
    () =>
      Object.fromEntries(
        cohorts.map((cohort) => [cohort.id, cohort.name])
      ),
    [cohorts]
  )

  const activeStudents = useMemo(
    () => students.filter((student) => student.status === "ACTIVE"),
    [students]
  )

  const metrics = useMemo(() => {
    const total = activeStudents.length

    const average = (values: number[]) =>
      values.length
        ? Math.round(
            values.reduce((sum, value) => sum + value, 0) /
              values.length
          )
        : 0

    const courseProgress = average(
      activeStudents.map((student) =>
        student.performance.courseProgress
      )
    )

    const assignmentCompletion = average(
      activeStudents
        .filter(
          (student) =>
            student.performance.totalAssignments > 0
        )
        .map((student) =>
          Math.round(
            (student.performance.assignmentsCompleted /
              student.performance.totalAssignments) *
              100
          )
        )
    )

    const problemsSolved = activeStudents.reduce(
      (sum, student) =>
        sum + student.performance.problemsSolved,
      0
    )

    const githubContributions = activeStudents.reduce(
      (sum, student) =>
        sum + student.performance.githubContributions,
      0
    )

    const totalPoints = activeStudents.reduce(
      (sum, student) =>
        sum + student.performance.totalPoints,
      0
    )

    return {
      total,
      courseProgress,
      assignmentCompletion,
      problemsSolved,
      githubContributions,
      totalPoints,
    }
  }, [activeStudents])

  const reports = useMemo(() => {
    return activeStudents
      .filter((student) =>
        cohortFilter === "ALL"
          ? true
          : student.cohortIds.includes(cohortFilter)
      )
      .map((student) => {
        const performance = student.performance

        const assignmentCompletion =
          performance.totalAssignments > 0
            ? Math.round(
                (performance.assignmentsCompleted /
                  performance.totalAssignments) *
                  100
              )
            : 0

        const lowCourseProgress =
          performance.courseProgress < LOW_PROGRESS_THRESHOLD

        const lowAssignments =
          performance.totalAssignments > 0 &&
          assignmentCompletion < LOW_ASSIGNMENT_THRESHOLD

        const noCodingActivity =
          performance.problemsSolved === 0

        const atRisk =
          lowCourseProgress ||
          lowAssignments ||
          noCodingActivity

        return {
          ...student,
          assignmentCompletion,
          atRisk,
          cohortLabel: student.cohortIds
            .map((id) => cohortNames[id] ?? "Unknown Cohort")
            .join(", ") || "Unassigned",
        }
      })
      .filter((student) => {
        const query = search.trim().toLowerCase()

        return (
          student.fullName.toLowerCase().includes(query) ||
          student.email.toLowerCase().includes(query)
        )
      })
      .sort(
        (a, b) =>
          b.performance.courseProgress -
          a.performance.courseProgress
      )
  }, [activeStudents, cohortFilter, search, cohortNames])

  const topPerformers = useMemo(
    () =>
      [...reports]
        .sort(
          (a, b) =>
            b.performance.totalPoints -
            a.performance.totalPoints
        )
        .slice(0, 5),
    [reports]
  )

  const atRiskStudents = reports.filter(
    (student) => student.atRisk
  )

  function handleExport() {
    if (!reports.length) return

    const rows = [
      [
        "Student Name",
        "Email",
        "Cohorts",
        "Course Progress",
        "Assignments Completed",
        "Total Assignments",
        "Assignment Completion",
        "Problems Solved",
        "GitHub Contributions",
        "Current Streak",
        "Leaderboard Rank",
        "Total Points",
        "Performance Status",
      ],
      ...reports.map((student) => [
        student.fullName,
        student.email,
        student.cohortLabel,
        student.performance.courseProgress,
        student.performance.assignmentsCompleted,
        student.performance.totalAssignments,
        `${student.assignmentCompletion}%`,
        student.performance.problemsSolved,
        student.performance.githubContributions,
        student.performance.currentStreak,
        student.performance.leaderboardRank ?? "Unranked",
        student.performance.totalPoints,
        student.atRisk ? "Needs Attention" : "On Track",
      ]),
    ]

    const csv = rows
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\r\n")

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")

    link.href = url
    link.download = "nexora-student-performance.csv"
    link.click()

    URL.revokeObjectURL(url)
  }

  const cards = [
    {
      label: "Active Students",
      value: metrics.total,
      icon: Users,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
    },
    {
      label: "Average Course Progress",
      value: `${metrics.courseProgress}%`,
      icon: GraduationCap,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Assignment Completion",
      value: `${metrics.assignmentCompletion}%`,
      icon: BookOpen,
      color: "text-sky-400",
      bg: "bg-sky-500/10",
    },
    {
      label: "Total Coding Problems",
      value: metrics.problemsSolved,
      icon: Code2,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "GitHub Contributions",
      value: metrics.githubContributions,
      icon: Activity,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "Total Points",
      value: metrics.totalPoints,
      icon: Award,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ]

  return (
    <section className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            <TrendingUp size={15} />
            Student Intelligence
          </div>

          <h2 className="text-2xl font-bold text-white">
            Student Performance Analytics
          </h2>

          <p className="mt-1 text-sm text-zinc-400">
            Track learning progress, assignments, coding activity and achievements.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={!reports.length}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-40"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* Development Notice */}
      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-400">
        Development preview · Metrics are calculated from existing student performance records.
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.label}
              className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">
                  {card.label}
                </p>

                <span className={`rounded-lg p-2 ${card.bg}`}>
                  <Icon size={19} className={card.color} />
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-white">
                {card.value}
              </p>
            </div>
          )
        })}
      </div>

      {/* Top Performers */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-white">
            Top Performing Students
          </h3>

          <p className="mt-1 text-xs text-zinc-500">
            Ranked by total points
          </p>
        </div>

        {topPerformers.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-500">
            No active student records available.
          </p>
        ) : (
          <div className="space-y-3">
            {topPerformers.map((student, index) => (
              <div
                key={student.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-950/50 p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-sm font-bold text-indigo-400">
                    #{index + 1}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {student.fullName}
                    </p>

                    <p className="truncate text-xs text-zinc-500">
                      {student.cohortLabel}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-amber-400">
                    {student.performance.totalPoints} pts
                  </p>

                  <p className="text-xs text-zinc-500">
                    Rank {student.performance.leaderboardRank ?? "—"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Student Directory */}
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">

        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800 p-5 lg:flex-row lg:items-center">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Student Performance Report
            </h3>

            <p className="mt-1 text-xs text-zinc-500">
              Individual learning and coding performance
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search student..."
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-indigo-500 sm:w-52"
              />
            </div>

            <select
              value={cohortFilter}
              onChange={(event) =>
                setCohortFilter(event.target.value)
              }
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Cohorts</option>

              {cohorts.map((cohort) => (
                <option key={cohort.id} value={cohort.id}>
                  {cohort.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-zinc-950/70">
              <tr className="text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-4 font-medium">Student</th>
                <th className="px-4 py-4 font-medium">Progress</th>
                <th className="px-4 py-4 font-medium">Assignments</th>
                <th className="px-4 py-4 font-medium">Problems</th>
                <th className="px-4 py-4 font-medium">GitHub</th>
                <th className="px-4 py-4 font-medium">Streak</th>
                <th className="px-4 py-4 font-medium">Points</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-800">
              {reports.map((student) => (
                <tr
                  key={student.id}
                  className="transition hover:bg-zinc-800/30"
                >
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-white">
                      {student.fullName}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {student.email}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <span className="text-sm font-semibold text-white">
                      {student.performance.courseProgress}%
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span className="text-sm text-zinc-300">
                      {student.performance.assignmentsCompleted}/
                      {student.performance.totalAssignments}
                    </span>
                    <p className="mt-1 text-xs text-zinc-500">
                      {student.assignmentCompletion}%
                    </p>
                  </td>

                  <td className="px-4 py-4 text-sm text-zinc-300">
                    {student.performance.problemsSolved}
                  </td>

                  <td className="px-4 py-4 text-sm text-zinc-300">
                    {student.performance.githubContributions}
                  </td>

                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1 text-sm text-amber-400">
                      <Flame size={14} />
                      {student.performance.currentStreak}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-sm font-semibold text-amber-400">
                    {student.performance.totalPoints}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        student.atRisk
                          ? "bg-red-500/10 text-red-400"
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {student.atRisk
                        ? "Needs Attention"
                        : "On Track"}
                    </span>
                  </td>
                </tr>
              ))}

              {reports.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center"
                  >
                    <Users
                      size={28}
                      className="mx-auto mb-3 text-zinc-600"
                    />

                    <p className="text-sm font-medium text-zinc-300">
                      No students found
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Change your search or cohort filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-zinc-800 px-5 py-3 text-xs text-zinc-500">
          Showing {reports.length} active students
        </div>
      </div>

      {/* At Risk Students */}
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
        <div className="mb-4 flex items-center gap-2">
          <AlertTriangle size={19} className="text-red-400" />

          <h3 className="text-lg font-semibold text-white">
            Students Needing Attention
          </h3>
        </div>

        {atRiskStudents.length === 0 ? (
          <p className="text-sm text-zinc-400">
            No students currently meet the development-preview risk rules.
          </p>
        ) : (
          <div className="space-y-3">
            {atRiskStudents.map((student) => (
              <div
                key={student.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/10 bg-zinc-950/50 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-white">
                    {student.fullName}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {student.email}
                  </p>
                </div>

                <span className="text-xs font-medium text-red-400">
                  {student.performance.courseProgress}% course progress
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-zinc-500">
        Development preview · Coding and performance metrics use existing stored student data.
      </p>

    </section>
  )
}
