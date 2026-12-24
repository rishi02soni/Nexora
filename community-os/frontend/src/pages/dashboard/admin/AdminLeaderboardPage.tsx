
import { useMemo, useState } from "react"
import {
  Trophy,
  Medal,
  Search,
  Download,
  Users,
  Target,
  Zap,
  TrendingUp,
} from "lucide-react"

import { useStudentStore } from "@/stores/student.store"
import { useCohortStore } from "@/stores/cohort.store"

export default function AdminLeaderboardPage() {
  const students = useStudentStore((state) => state.students)
  const cohorts = useCohortStore((state) => state.cohorts)

  const [search, setSearch] = useState("")
  const [selectedCohort, setSelectedCohort] = useState("ALL")
  const [sortBy, setSortBy] = useState("points")

  const activeStudents = useMemo(() => {
    return students.filter((student) => student.status === "ACTIVE")
  }, [students])

  const filteredStudents = useMemo(() => {
    const result = activeStudents.filter((student) => {
      const matchesSearch =
        student.fullName.toLowerCase().includes(search.toLowerCase()) ||
        student.email.toLowerCase().includes(search.toLowerCase())

      const matchesCohort =
        selectedCohort === "ALL" ||
        student.cohortIds.includes(selectedCohort)

      return matchesSearch && matchesCohort
    })

    return result.sort((a, b) => {
      if (sortBy === "problems") {
        return (
          b.performance.problemsSolved -
          a.performance.problemsSolved
        )
      }

      if (sortBy === "streak") {
        return (
          b.performance.currentStreak -
          a.performance.currentStreak
        )
      }

      if (
        b.performance.totalPoints !== a.performance.totalPoints
      ) {
        return (
          b.performance.totalPoints -
          a.performance.totalPoints
        )
      }

      if (
        b.performance.problemsSolved !==
        a.performance.problemsSolved
      ) {
        return (
          b.performance.problemsSolved -
          a.performance.problemsSolved
        )
      }

      return a.fullName.localeCompare(b.fullName)
    })
  }, [activeStudents, search, selectedCohort, sortBy])

  const totalPoints = filteredStudents.reduce(
    (total, student) => total + student.performance.totalPoints,
    0
  )

  const totalProblems = filteredStudents.reduce(
    (total, student) => total + student.performance.problemsSolved,
    0
  )

  const averagePoints = filteredStudents.length
    ? Math.round(totalPoints / filteredStudents.length)
    : 0

  const topStudent = filteredStudents[0]

  const getCohortName = (cohortIds: string[]) => {
    return cohortIds
      .map(
        (id) =>
          cohorts.find((cohort) => cohort.id === id)?.name
      )
      .filter(Boolean)
      .join(", ") || "No cohort assigned"
  }

  const exportCSV = () => {
    const headers = [
      "Rank",
      "Student Name",
      "Email",
      "Cohort",
      "Total Points",
      "Problems Solved",
      "GitHub Contributions",
      "Current Streak",
      "Course Progress",
    ]

    const rows = filteredStudents.map((student, index) => [
      index + 1,
      student.fullName,
      student.email,
      getCohortName(student.cohortIds),
      student.performance.totalPoints,
      student.performance.problemsSolved,
      student.performance.githubContributions,
      student.performance.currentStreak,
      student.performance.courseProgress,
    ])

    const escapeCSV = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n")

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")

    link.href = url
    link.download = "nexora-leaderboard.csv"
    link.click()

    URL.revokeObjectURL(url)
  }

  const topThree = filteredStudents.slice(0, 3)

  return (
    <div className="space-y-8 p-4 md:p-6">

      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Trophy size={16} />
            Admin / Leaderboard
          </div>

          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Leaderboard Management
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Monitor student performance, rankings and achievements.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCSV}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* Development Notice */}

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-600">
        Development Preview: Rankings currently use stored student
        performance data. Live platform synchronization is not connected.
      </div>

      {/* Statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Ranked Students"
          value={filteredStudents.length}
          description="Active students"
          icon={<Users size={20} />}
        />

        <StatCard
          title="Total Points"
          value={totalPoints.toLocaleString()}
          description="Combined leaderboard points"
          icon={<Zap size={20} />}
        />

        <StatCard
          title="Average Points"
          value={averagePoints.toLocaleString()}
          description="Points per student"
          icon={<TrendingUp size={20} />}
        />

        <StatCard
          title="Problems Solved"
          value={totalProblems.toLocaleString()}
          description="Combined coding problems"
          icon={<Target size={20} />}
        />

      </div>

      {/* Top Performers */}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">
            Top Performers
          </h2>
          <p className="text-sm text-muted-foreground">
            Highest-ranked students based on total points.
          </p>
        </div>

        {topThree.length === 0 ? (
          <EmptyState message="No students available for the leaderboard." />
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {topThree.map((student, index) => {
              const rank = index + 1

              return (
                <div
                  key={student.id}
                  className={`rounded-xl border p-5 ${
                    rank === 1
                      ? "border-amber-500/40 bg-amber-500/5"
                      : "border-border bg-card"
                  }`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div
                      className={`flex size-11 items-center justify-center rounded-xl ${
                        rank === 1
                          ? "bg-amber-500/15 text-amber-500"
                          : rank === 2
                            ? "bg-slate-400/15 text-slate-500"
                            : "bg-orange-600/10 text-orange-600"
                      }`}
                    >
                      {rank === 1 ? (
                        <Trophy size={22} />
                      ) : (
                        <Medal size={22} />
                      )}
                    </div>

                    <span className="text-sm font-semibold text-muted-foreground">
                      Rank #{rank}
                    </span>
                  </div>

                  <h3 className="font-semibold">
                    {student.fullName}
                  </h3>

                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {getCohortName(student.cohortIds)}
                  </p>

                  <div className="mt-5">
                    <p className="text-2xl font-bold">
                      {student.performance.totalPoints.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Total Points
                    </p>
                  </div>

                  <div className="mt-4 flex justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                    <span>
                      {student.performance.problemsSolved} Problems
                    </span>
                    <span>
                      {student.performance.currentStreak} Day Streak
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Filters */}

      <section className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold">
            Student Rankings
          </h2>
          <p className="text-sm text-muted-foreground">
            Search, filter and review student leaderboard positions.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row">

          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student name or email..."
              className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500"
            />
          </div>

          <select
            value={selectedCohort}
            onChange={(event) => setSelectedCohort(event.target.value)}
            className="h-11 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Cohorts</option>

            {cohorts.map((cohort) => (
              <option key={cohort.id} value={cohort.id}>
                {cohort.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="h-11 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="points">Sort by Total Points</option>
            <option value="problems">Sort by Problems Solved</option>
            <option value="streak">Sort by Current Streak</option>
          </select>

        </div>

        {/* Rankings Table */}

        <div className="overflow-hidden rounded-xl border border-border bg-card">

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-4">Rank</th>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4">Cohort</th>
                  <th className="px-5 py-4">Points</th>
                  <th className="px-5 py-4">Problems</th>
                  <th className="px-5 py-4">GitHub</th>
                  <th className="px-5 py-4">Streak</th>
                  <th className="px-5 py-4">Progress</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">

                {filteredStudents.map((student, index) => (
                  <tr
                    key={student.id}
                    className="transition hover:bg-muted/30"
                  >
                    <td className="px-5 py-4">
                      <span className="font-bold">
                        #{index + 1}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="font-medium">
                        {student.fullName}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {student.email}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-muted-foreground">
                      <span className="line-clamp-2 max-w-40">
                        {getCohortName(student.cohortIds)}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-semibold text-indigo-500">
                      {student.performance.totalPoints.toLocaleString()}
                    </td>

                    <td className="px-5 py-4">
                      {student.performance.problemsSolved}
                    </td>

                    <td className="px-5 py-4">
                      {student.performance.githubContributions}
                    </td>

                    <td className="px-5 py-4">
                      {student.performance.currentStreak} days
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(
                                  0,
                                  student.performance.courseProgress
                                )
                              )}%`,
                            }}
                          />
                        </div>

                        <span className="text-xs text-muted-foreground">
                          {student.performance.courseProgress}%
                        </span>
                      </div>
                    </td>

                  </tr>
                ))}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-12">
                      <EmptyState message="No matching students found." />
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          <div className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
            Showing {filteredStudents.length} of {activeStudents.length} active students
          </div>

        </div>
      </section>

      <p className="text-xs text-muted-foreground">
        Ranking order: Total Points (descending), Problems Solved
        (descending), then Student Name (alphabetical).
      </p>

      {topStudent && (
        <p className="sr-only">
          Current top-ranked student: {topStudent.fullName}
        </p>
      )}

    </div>
  )
}

function StatCard({
  title,
  value,
  description,
  icon,
}: {
  title: string
  value: string | number
  description: string
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {title}
        </p>

        <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-500">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {description}
      </p>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <Trophy size={28} className="mb-3 text-muted-foreground/50" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}
