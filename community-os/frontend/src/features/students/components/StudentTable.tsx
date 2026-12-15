
import {
  Eye,
  Pencil,
  Trash2,
  UserCheck,
  ShieldAlert,
  Users,
  Code2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

import type {
  Student,
  StudentStatus,
  StudentAction,
} from "../types/student.types"

import {
  getStudentInitials,
  formatStudentDate,
} from "../services/student.service"

interface StudentTableProps {
  students: Student[]
  cohortNames: Record<string, string>
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onView: (student: Student) => void
  onEdit: (student: Student) => void
  onAction: (
    student: Student,
    action: StudentAction
  ) => void
}

const statusStyles: Record<StudentStatus, string> = {
  ACTIVE:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  PENDING:
    "border-amber-500/20 bg-amber-500/10 text-amber-400",
  SUSPENDED:
    "border-red-500/20 bg-red-500/10 text-red-400",
  INACTIVE:
    "border-zinc-700 bg-zinc-800 text-zinc-400",
}

const actionClass =
  "rounded-md p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"

export default function StudentTable({
  students,
  cohortNames,
  page,
  pageSize,
  onPageChange,
  onView,
  onEdit,
  onAction,
}: StudentTableProps) {
  const totalPages = Math.max(
    1,
    Math.ceil(students.length / pageSize)
  )

  const currentPage = Math.min(
    Math.max(page, 1),
    totalPages
  )

  const start = (currentPage - 1) * pageSize

  const visibleStudents = students.slice(
    start,
    start + pageSize
  )

  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 px-6 py-20 text-center">
        <div className="mb-4 rounded-full bg-zinc-800 p-5">
          <Users
            size={32}
            className="text-zinc-500"
          />
        </div>

        <h3 className="text-lg font-semibold text-white">
          No students found
        </h3>

        <p className="mt-2 text-sm text-zinc-500">
          Try changing your search or filters.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50">

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left">

          <thead className="border-b border-zinc-800 bg-zinc-900">
            <tr className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              <th className="px-5 py-4">Student</th>
              <th className="px-5 py-4">College</th>
              <th className="px-5 py-4">Cohorts</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Coding</th>
              <th className="px-5 py-4">Progress</th>
              <th className="px-5 py-4">Joined</th>
              <th className="px-5 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-800">
            {visibleStudents.map((student) => {
              const progress = Math.min(
                100,
                Math.max(
                  0,
                  student.performance.courseProgress
                )
              )

              return (
                <tr
                  key={student.id}
                  className="transition hover:bg-zinc-800/30"
                >

                  {/* Student Identity */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-indigo-500/20 bg-indigo-500/10 text-sm font-semibold text-indigo-400">
                        {getStudentInitials(student.fullName)}
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => onView(student)}
                          className="whitespace-nowrap text-sm font-semibold text-white hover:text-indigo-400"
                        >
                          {student.fullName}
                        </button>

                        <p className="mt-1 text-xs text-zinc-500">
                          {student.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* College */}
                  <td className="px-5 py-4">
                    <p className="max-w-48 text-sm text-zinc-300">
                      {student.college}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Class of {student.graduationYear}
                    </p>
                  </td>

                  {/* Cohorts */}
                  <td className="px-5 py-4">
                    <div className="flex max-w-48 flex-wrap gap-1">
                      {student.cohortIds.length === 0 ? (
                        <span className="text-xs text-zinc-500">
                          Not enrolled
                        </span>
                      ) : (
                        student.cohortIds.map((id) => (
                          <span
                            key={id}
                            className="rounded-md bg-indigo-500/10 px-2 py-1 text-xs text-indigo-300"
                          >
                            {cohortNames[id] ?? "Unknown cohort"}
                          </span>
                        ))
                      )}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyles[student.status]}`}
                    >
                      {student.status}
                    </span>
                  </td>

                  {/* Coding Performance */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-white">
                      <Code2
                        size={16}
                        className="text-indigo-400"
                      />

                      {student.performance.problemsSolved}
                    </div>

                    <p className="mt-1 text-xs text-zinc-500">
                      Problems solved
                    </p>
                  </td>

                  {/* Course Progress */}
                  <td className="px-5 py-4">
                    <div className="w-28">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-zinc-500">
                          Progress
                        </span>

                        <span className="font-medium text-indigo-400">
                          {progress}%
                        </span>
                      </div>

                      <div
                        role="progressbar"
                        aria-label={`${student.fullName} course progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progress}
                        className="h-1.5 overflow-hidden rounded-full bg-zinc-800"
                      >
                        <div
                          className="h-full rounded-full bg-indigo-500 transition-all"
                          style={{
                            width: `${progress}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Joined Date */}
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-zinc-400">
                    {formatStudentDate(student.joinedAt)}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">

                      <button
                        type="button"
                        title="View profile"
                        aria-label={`View ${student.fullName}`}
                        onClick={() => onView(student)}
                        className={actionClass}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        title="Edit student"
                        aria-label={`Edit ${student.fullName}`}
                        onClick={() => onEdit(student)}
                        className={actionClass}
                      >
                        <Pencil size={16} />
                      </button>

                      {student.status === "PENDING" && (
                        <button
                          type="button"
                          title="Approve student"
                          aria-label={`Approve ${student.fullName}`}
                          onClick={() =>
                            onAction(student, "APPROVE")
                          }
                          className={`${actionClass} hover:text-emerald-400`}
                        >
                          <UserCheck size={16} />
                        </button>
                      )}

                      {student.status === "ACTIVE" && (
                        <button
                          type="button"
                          title="Suspend student"
                          aria-label={`Suspend ${student.fullName}`}
                          onClick={() =>
                            onAction(student, "SUSPEND")
                          }
                          className={`${actionClass} hover:text-amber-400`}
                        >
                          <ShieldAlert size={16} />
                        </button>
                      )}

                      {(student.status === "SUSPENDED" ||
                        student.status === "INACTIVE") && (
                        <button
                          type="button"
                          title="Activate student"
                          aria-label={`Activate ${student.fullName}`}
                          onClick={() =>
                            onAction(student, "ACTIVATE")
                          }
                          className={`${actionClass} hover:text-emerald-400`}
                        >
                          <UserCheck size={16} />
                        </button>
                      )}

                      <button
                        type="button"
                        title="Delete student"
                        aria-label={`Delete ${student.fullName}`}
                        onClick={() =>
                          onAction(student, "DELETE")
                        }
                        className={`${actionClass} hover:text-red-400`}
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 px-5 py-4">

        <p className="text-xs text-zinc-500">
          Showing {start + 1}–
          {Math.min(start + pageSize, students.length)} of{" "}
          {students.length} students
        </p>

        <div className="flex items-center gap-3">

          <button
            type="button"
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() =>
              onPageChange(currentPage - 1)
            }
            className="rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft size={17} />
          </button>

          <span className="text-xs text-zinc-400">
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            aria-label="Next page"
            disabled={currentPage === totalPages}
            onClick={() =>
              onPageChange(currentPage + 1)
            }
            className="rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight size={17} />
          </button>

        </div>
      </div>

    </div>
  )
}
