
import { useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"

import {
  UserPlus,
  Users,
  CheckCircle2,
  X,
  Info,
} from "lucide-react"

import StudentStats from "@/features/students/components/StudentStats"
import StudentFilters from "@/features/students/components/StudentFilters"
import StudentTable from "@/features/students/components/StudentTable"
import StudentForm from "@/features/students/components/StudentForm"
import StudentActionDialog from "@/features/students/components/StudentActionDialog"

import {
  useStudentStore,
  type StudentResult,
} from "@/stores/student.store"

import { useCohortStore } from "@/stores/cohort.store"

import {
  defaultStudentFilters,
  filterStudents,
  sortStudents,
  getGraduationYears,
  exportStudentsToCsv,
} from "@/features/students/services/student.service"

import type {
  Student,
  StudentAction,
  StudentSortBy,
  StudentFilters as FilterValues,
} from "@/features/students/types/student.types"

import type {
  StudentFormData,
} from "@/features/students/schemas/student.schema"

const PAGE_SIZE = 10

export default function StudentsPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const isDevPreview =
    import.meta.env.DEV &&
    location.pathname.startsWith("/dev/")

  const basePath = isDevPreview
    ? "/dev/admin/students"
    : "/dashboard/admin/students"

  // Student Store
  const students = useStudentStore(
    (state) => state.students
  )

  const addStudent = useStudentStore(
    (state) => state.addStudent
  )

  const updateStudent = useStudentStore(
    (state) => state.updateStudent
  )

  const deleteStudent = useStudentStore(
    (state) => state.deleteStudent
  )

  const approveStudent = useStudentStore(
    (state) => state.approveStudent
  )

  const suspendStudent = useStudentStore(
    (state) => state.suspendStudent
  )

  const activateStudent = useStudentStore(
    (state) => state.activateStudent
  )

  // Cohort Store
  const cohorts = useCohortStore(
    (state) => state.cohorts
  )

  // Local UI State
  const [filters, setFilters] =
    useState<FilterValues>(defaultStudentFilters)

  const [sortBy, setSortBy] =
    useState<StudentSortBy>("NEWEST")

  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)

  const [editingStudent, setEditingStudent] =
    useState<Student | undefined>(undefined)

  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null)

  const [selectedAction, setSelectedAction] =
    useState<StudentAction>("APPROVE")

  const [actionOpen, setActionOpen] = useState(false)

  const [notification, setNotification] =
    useState("")

  // Statistics
  const statistics = useMemo(() => {
    const totalStudents = students.length

    return {
      totalStudents,

      activeStudents: students.filter(
        (student) => student.status === "ACTIVE"
      ).length,

      pendingStudents: students.filter(
        (student) => student.status === "PENDING"
      ).length,

      suspendedStudents: students.filter(
        (student) => student.status === "SUSPENDED"
      ).length,

      inactiveStudents: students.filter(
        (student) => student.status === "INACTIVE"
      ).length,

      averageProgress:
        totalStudents === 0
          ? 0
          : Math.round(
              students.reduce(
                (sum, student) =>
                  sum + student.performance.courseProgress,
                0
              ) / totalStudents
            ),
    }
  }, [students])

  // Cohort Name Mapping
  const cohortNames = useMemo(
    () =>
      Object.fromEntries(
        cohorts.map((cohort) => [
          cohort.id,
          cohort.name,
        ])
      ),
    [cohorts]
  )

  // Cohort Options
  const cohortOptions = useMemo(
    () =>
      cohorts.map((cohort) => ({
        id: cohort.id,
        name: cohort.name,
      })),
    [cohorts]
  )

  // Graduation Year Options
  const graduationYears = useMemo(
    () => getGraduationYears(students),
    [students]
  )

  // Filtered and Sorted Students
  const visibleStudents = useMemo(() => {
    const filtered = filterStudents(
      students,
      filters
    )

    return sortStudents(filtered, sortBy)
  }, [students, filters, sortBy])

  // Filter Change
  function handleFiltersChange(
    nextFilters: FilterValues
  ) {
    setFilters(nextFilters)
    setPage(1)
  }

  // Sorting
  function handleSortChange(
    nextSort: StudentSortBy
  ) {
    setSortBy(nextSort)
    setPage(1)
  }

  // Reset Filters
  function handleResetFilters() {
    setFilters({ ...defaultStudentFilters })
    setSortBy("NEWEST")
    setPage(1)
  }

  // Add Student
  function handleAddStudent() {
    if (!isDevPreview) return

    setEditingStudent(undefined)
    setFormOpen(true)
  }

  // Edit Student
  function handleEditStudent(student: Student) {
    if (!isDevPreview) return

    setEditingStudent(student)
    setFormOpen(true)
  }

  // Close Form
  function handleCloseForm() {
    setFormOpen(false)
    setEditingStudent(undefined)
  }

  // Submit Form
  function handleSubmitStudent(
    data: StudentFormData
  ): StudentResult {
    if (!isDevPreview) {
      return {
        success: false,
        message: "Backend integration is pending.",
      }
    }

    const result = editingStudent
      ? updateStudent(editingStudent.id, data)
      : addStudent(data)

    if (result.success) {
      setNotification(result.message)
      setPage(1)
    }

    return result
  }

  // View Student Profile
  function handleViewStudent(student: Student) {
    navigate(`${basePath}/${student.id}`)
  }

  // Open Action Dialog
  function handleStudentAction(
    student: Student,
    action: StudentAction
  ) {
    if (!isDevPreview) return

    setSelectedStudent(student)
    setSelectedAction(action)
    setActionOpen(true)
  }

  // Close Action Dialog
  function handleCloseAction() {
    setActionOpen(false)
    setSelectedStudent(null)
  }

  // Confirm Student Action
  function handleConfirmAction(): StudentResult {
    if (!isDevPreview || !selectedStudent) {
      return {
        success: false,
        message: "Student action is unavailable.",
      }
    }

    let result: StudentResult

    switch (selectedAction) {
      case "APPROVE":
        result = approveStudent(selectedStudent.id)
        break

      case "SUSPEND":
        result = suspendStudent(selectedStudent.id)
        break

      case "ACTIVATE":
        result = activateStudent(selectedStudent.id)
        break

      case "DELETE":
        result = deleteStudent(selectedStudent.id)
        break

      default:
        return {
          success: false,
          message: "Invalid student action.",
        }
    }

    if (result.success) {
      setNotification(result.message)
    }

    return result
  }

  // Export CSV
  function handleExport() {
    if (visibleStudents.length === 0) return

    exportStudentsToCsv(visibleStudents)

    setNotification("Student CSV export initiated.")
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-400">
            <Users size={15} />
            Community Management
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            Students Management
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Manage students, monitor performance and
            organize cohort enrollments.
          </p>
        </div>

        <button
          type="button"
          disabled={!isDevPreview}
          onClick={handleAddStudent}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserPlus size={18} />
          Add Student
        </button>

      </div>

      {/* Development Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

        <Info
          size={18}
          className="mt-0.5 shrink-0 text-amber-400"
        />

        <div>
          <p className="text-sm font-medium text-amber-400">
            {isDevPreview
              ? "Development Preview"
              : "Backend Integration Pending"}
          </p>

<p className="mt-1 text-xs leading-relaxed text-zinc-400">
  {isDevPreview
    ? "Student records currently use mock data and browser storage. Local cohort enrollment synchronization is enabled. Secure APIs and database integration will be connected later."
    : "Student management requires backend integration. Secure APIs and database integration are pending."}
</p>
        </div>

      </div>

      {/* Success Notification */}
      {notification && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4"
        >
          <div className="flex items-center gap-3 text-sm text-emerald-400">

            <CheckCircle2 size={20} />

            {notification}

          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotification("")}
            className="rounded-md p-1 text-emerald-400 hover:bg-emerald-500/10"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* Statistics */}
      <StudentStats statistics={statistics} />

      {/* Filters */}
      <StudentFilters
        filters={filters}
        sortBy={sortBy}
        cohorts={cohortOptions}
        graduationYears={graduationYears}
        onFiltersChange={handleFiltersChange}
        onSortChange={handleSortChange}
        onReset={handleResetFilters}
        onExport={handleExport}
      />

      {/* Directory Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Student Directory
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            View and manage registered students.
          </p>
        </div>

        <span className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-400">
          {visibleStudents.length} of {students.length} students
        </span>

      </div>

      {/* Student Table */}
      <StudentTable
        students={visibleStudents}
        cohortNames={cohortNames}
        page={page}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        onView={handleViewStudent}
        onEdit={handleEditStudent}
        onAction={handleStudentAction}
      />

      {/* Add / Edit Student Form */}
      <StudentForm
        open={formOpen}
        student={editingStudent}
        cohorts={cohortOptions}
        onClose={handleCloseForm}
        onSubmit={handleSubmitStudent}
      />

      {/* Action Confirmation */}
      <StudentActionDialog
        open={actionOpen}
        student={selectedStudent}
        action={selectedAction}
        onClose={handleCloseAction}
        onConfirm={handleConfirmAction}
      />

    </div>
  )
}
