
import { useMemo, useState } from "react"
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Download,
  Search,
  Users,
  XCircle,
} from "lucide-react"

import { useAttendanceStore } from "@/services/attendance.store"
import { useStudentStore } from "@/stores/student.store"
import { useCohortStore } from "@/stores/cohort.store"

const LOW_ATTENDANCE_THRESHOLD = 75

type CohortFilter = "ALL" | string

export default function AdminAttendanceAnalytics() {
  const records = useAttendanceStore((state) => state.records)
  const students = useStudentStore((state) => state.students)
  const cohorts = useCohortStore((state) => state.cohorts)

  const [search, setSearch] = useState("")
  const [cohortFilter, setCohortFilter] =
    useState<CohortFilter>("ALL")

  const cohortNames = useMemo(
    () =>
      Object.fromEntries(
        cohorts.map((cohort) => [cohort.id, cohort.name])
      ),
    [cohorts]
  )

  const studentMap = useMemo(
    () =>
      new Map(
        students.map((student) => [student.id, student])
      ),
    [students]
  )

  const scopedRecords = useMemo(() => {
    if (cohortFilter === "ALL") return records

    return records.filter(
      (record) => record.cohortId === cohortFilter
    )
  }, [records, cohortFilter])

  const summary = useMemo(() => {
    const present = scopedRecords.filter(
      (record) => record.status === "PRESENT"
    ).length

    const absent = scopedRecords.filter(
      (record) => record.status === "ABSENT"
    ).length

    const late = scopedRecords.filter(
      (record) => record.status === "LATE"
    ).length

    const excused = scopedRecords.filter(
      (record) => record.status === "EXCUSED"
    ).length

    const eligible = present + absent + late
    const attended = present + late

    const percentage = eligible
      ? Math.round((attended / eligible) * 100)
      : 0

    const uniqueStudents = new Set(
      scopedRecords.map((record) => record.studentId)
    ).size

    return {
      present,
      absent,
      late,
      excused,
      eligible,
      percentage,
      uniqueStudents,
      totalRecords: scopedRecords.length,
    }
  }, [scopedRecords])

  const studentReports = useMemo(() => {
    const grouped = new Map<
      string,
      {
        studentId: string
        present: number
        absent: number
        late: number
        excused: number
        total: number
        percentage: number
      }
    >()

    for (const record of scopedRecords) {
      const current = grouped.get(record.studentId) ?? {
        studentId: record.studentId,
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
        total: 0,
        percentage: 0,
      }

      if (record.status === "PRESENT") current.present++
      if (record.status === "ABSENT") current.absent++
      if (record.status === "LATE") current.late++
      if (record.status === "EXCUSED") current.excused++

      grouped.set(record.studentId, current)
    }

    return Array.from(grouped.values()).map((report) => {
      const eligible =
        report.present + report.absent + report.late

      return {
        ...report,
        total:
          report.present +
          report.absent +
          report.late +
          report.excused,
        percentage: eligible
          ? Math.round(
              ((report.present + report.late) / eligible) * 100
            )
          : 0,
      }
    })
  }, [scopedRecords])

  const cohortReports = useMemo(() => {
    return cohorts
      .filter(
        (cohort) =>
          cohortFilter === "ALL" || cohort.id === cohortFilter
      )
      .map((cohort) => {
        const cohortRecords = scopedRecords.filter(
          (record) => record.cohortId === cohort.id
        )

        const present = cohortRecords.filter(
          (record) => record.status === "PRESENT"
        ).length

        const absent = cohortRecords.filter(
          (record) => record.status === "ABSENT"
        ).length

        const late = cohortRecords.filter(
          (record) => record.status === "LATE"
        ).length

        const eligible = present + absent + late

        const percentage = eligible
          ? Math.round(((present + late) / eligible) * 100)
          : 0

        return {
          id: cohort.id,
          name: cohort.name,
          students: new Set(
            cohortRecords.map((record) => record.studentId)
          ).size,
          sessions: cohortRecords.length,
          percentage,
        }
      })
      .filter((cohort) => cohort.sessions > 0)
      .sort((a, b) => b.percentage - a.percentage)
  }, [cohorts, scopedRecords, cohortFilter])

  const lowAttendance = studentReports.filter(
    (report) =>
      report.percentage < LOW_ATTENDANCE_THRESHOLD
  )

  const visibleReports = useMemo(() => {
    const query = search.trim().toLowerCase()

    return studentReports
      .filter((report) => {
        const student = studentMap.get(report.studentId)

        if (!student) return false

        return (
          student.fullName.toLowerCase().includes(query) ||
          student.email.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => a.percentage - b.percentage)
  }, [studentReports, studentMap, search])

  function handleExport() {
    if (!visibleReports.length) return

    const rows = [
      [
        "Student Name",
        "Email",
        "Cohorts",
        "Present",
        "Absent",
        "Late",
        "Excused",
        "Total Records",
        "Attendance Percentage",
      ],
      ...visibleReports.map((report) => {
        const student = studentMap.get(report.studentId)

        const studentCohorts = student
          ? student.cohortIds
              .map((id) => cohortNames[id] ?? id)
              .join("; ")
          : ""

        return [
          student?.fullName ?? "Unknown",
          student?.email ?? "",
          studentCohorts,
          report.present,
          report.absent,
          report.late,
          report.excused,
          report.total,
          `${report.percentage}%`,
        ]
      }),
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
    link.download = "nexora-attendance-report.csv"
    link.click()

    URL.revokeObjectURL(url)
  }

  const statCards = [
    {
      label: "Present",
      value: summary.present,
      icon: CheckCircle2,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
    {
      label: "Absent",
      value: summary.absent,
      icon: XCircle,
      color: "text-red-400",
      background: "bg-red-500/10",
    },
    {
      label: "Late",
      value: summary.late,
      icon: Clock3,
      color: "text-amber-400",
      background: "bg-amber-500/10",
    },
    {
      label: "Excused",
      value: summary.excused,
      icon: Activity,
      color: "text-sky-400",
      background: "bg-sky-500/10",
    },
  ]

  return (
    <section className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            <Activity size={15} />
            Attendance Intelligence
          </div>

          <h2 className="text-2xl font-bold text-white">
            Attendance Analytics
          </h2>

          <p className="mt-1 text-sm text-zinc-400">
            Monitor participation, cohort performance and student attendance.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={!visibleReports.length}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* Main Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
          <p className="text-sm text-zinc-400">
            Overall Attendance
          </p>

          <p className="mt-3 text-3xl font-bold text-white">
            {summary.percentage}%
          </p>

          <p className="mt-2 text-xs text-zinc-500">
            Based on non-excused records
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
          <p className="text-sm text-zinc-400">
            Students Recorded
          </p>

          <p className="mt-3 text-3xl font-bold text-white">
            {summary.uniqueStudents}
          </p>

          <p className="mt-2 text-xs text-zinc-500">
            Students with attendance records
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
          <p className="text-sm text-zinc-400">
            Total Records
          </p>

          <p className="mt-3 text-3xl font-bold text-white">
            {summary.totalRecords}
          </p>

          <p className="mt-2 text-xs text-zinc-500">
            Recorded attendance entries
          </p>
        </div>

        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
          <p className="flex items-center gap-2 text-sm text-red-400">
            <AlertTriangle size={16} />
            Low Attendance
          </p>

          <p className="mt-3 text-3xl font-bold text-white">
            {lowAttendance.length}
          </p>

          <p className="mt-2 text-xs text-zinc-500">
            Below {LOW_ATTENDANCE_THRESHOLD}% attendance
          </p>
        </div>

      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">
                  {stat.label}
                </p>

                <span className={`rounded-lg p-2 ${stat.background}`}>
                  <Icon size={18} className={stat.color} />
                </span>
              </div>

              <p className={`mt-3 text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          )
        })}
      </div>

      {/* Cohort Performance */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-white">
            Cohort Performance
          </h3>

          <p className="mt-1 text-xs text-zinc-500">
            Attendance percentage by cohort
          </p>
        </div>

        {cohortReports.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-500">
            No cohort attendance records available yet.
          </p>
        ) : (
          <div className="space-y-5">
            {cohortReports.map((cohort) => (
              <div key={cohort.id}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      {cohort.name}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {cohort.students} students · {cohort.sessions} records
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-white">
                    {cohort.percentage}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all ${
                      cohort.percentage < LOW_ATTENDANCE_THRESHOLD
                        ? "bg-red-500"
                        : "bg-emerald-500"
                    }`}
                    style={{
                      width: `${cohort.percentage}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Student Attendance Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">

        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800 p-5 lg:flex-row lg:items-center">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Student Attendance Report
            </h3>

            <p className="mt-1 text-xs text-zinc-500">
              Individual attendance performance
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
              onChange={(event) => setCohortFilter(event.target.value)}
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
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-zinc-950/70">
              <tr className="text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-4 font-medium">Student</th>
                <th className="px-4 py-4 font-medium">Present</th>
                <th className="px-4 py-4 font-medium">Absent</th>
                <th className="px-4 py-4 font-medium">Late</th>
                <th className="px-4 py-4 font-medium">Excused</th>
                <th className="px-4 py-4 font-medium">Attendance</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-800">
              {visibleReports.map((report) => {
                const student = studentMap.get(report.studentId)

                if (!student) return null

                const isLow =
                  report.percentage < LOW_ATTENDANCE_THRESHOLD

                return (
                  <tr
                    key={report.studentId}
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

                    <td className="px-4 py-4 text-sm text-emerald-400">
                      {report.present}
                    </td>

                    <td className="px-4 py-4 text-sm text-red-400">
                      {report.absent}
                    </td>

                    <td className="px-4 py-4 text-sm text-amber-400">
                      {report.late}
                    </td>

                    <td className="px-4 py-4 text-sm text-sky-400">
                      {report.excused}
                    </td>

                    <td className="px-4 py-4">
                      <span className="text-sm font-semibold text-white">
                        {report.percentage}%
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          isLow
                            ? "bg-red-500/10 text-red-400"
                            : "bg-emerald-500/10 text-emerald-400"
                        }`}
                      >
                        {isLow ? "Needs Attention" : "On Track"}
                      </span>
                    </td>
                  </tr>
                )
              })}

              {visibleReports.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center"
                  >
                    <Users
                      size={28}
                      className="mx-auto mb-3 text-zinc-600"
                    />

                    <p className="text-sm font-medium text-zinc-300">
                      No attendance records found
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Mark attendance or change your search and cohort filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-zinc-800 px-5 py-3 text-xs text-zinc-500">
          Showing {visibleReports.length} of {studentReports.length} students with attendance records.
        </div>
      </div>

      {/* Low Attendance Alerts */}
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
        <div className="mb-4 flex items-center gap-2">
          <AlertTriangle size={19} className="text-red-400" />

          <h3 className="text-lg font-semibold text-white">
            Low Attendance Alerts
          </h3>
        </div>

        {lowAttendance.length === 0 ? (
          <p className="text-sm text-zinc-400">
            No students are currently below the {LOW_ATTENDANCE_THRESHOLD}% threshold.
          </p>
        ) : (
          <div className="space-y-3">
            {lowAttendance
              .map((report) => {
                const student = studentMap.get(report.studentId)

                if (!student) return null

                return (
                  <div
                    key={report.studentId}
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

                    <span className="text-sm font-bold text-red-400">
                      {report.percentage}%
                    </span>
                  </div>
                )
              })}
          </div>
        )}
      </div>

      <p className="text-xs text-zinc-500">
        Development preview · Attendance information is stored in browser storage.
        Excused records are excluded from percentage calculations.
      </p>

    </section>
  )
}
