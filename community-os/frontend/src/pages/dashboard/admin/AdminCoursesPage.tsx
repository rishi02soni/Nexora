
import { useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"

import {
  BookOpen,
  Plus,
  Grid2X2,
  List,
  ChevronLeft,
  ChevronRight,
  Info,
  CheckCircle2,
  X,
} from "lucide-react"

import CourseStats from "@/features/courses/components/CourseStats"
import CourseFilters from "@/features/courses/components/CourseFilters"
import CourseCard from "@/features/courses/components/CourseCard"
import CourseForm from "@/features/courses/components/CourseForm"
import CourseViewDialog from "@/features/courses/components/CourseViewDialog"
import CourseActionDialog, {
  type CourseAction,
} from "@/features/courses/components/CourseActionDialog"

import {
  defaultCourseFilters,
  filterCourses,
  sortCourses,
  getCourseCategories,
  exportCoursesToCsv,
} from "@/features/courses/services/course.service"

import type {
  Course,
  CourseFilters as CourseFilterValues,
  CourseView,
} from "@/features/courses/types/course.types"

import type {
  CourseFormData,
} from "@/features/courses/schemas/course.schema"

import {
  useCourseStore,
  type CourseResult,
} from "@/stores/course.store"

const PAGE_SIZE = 9

type CourseSortBy =
  | "NEWEST"
  | "OLDEST"
  | "TITLE"
  | "DURATION"

export default function AdminCoursesPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const isDevPreview =
    import.meta.env.DEV &&
    location.pathname.startsWith("/dev/")

  // ========================================
  // Navigation
  // ========================================

  function handleManageCurriculum(course: Course) {
    const basePath = isDevPreview
      ? "/dev/admin/courses"
      : "/dashboard/admin/courses"

    navigate(`${basePath}/${course.id}/curriculum`)
  }

  // ========================================
  // Course Store
  // ========================================

  const courses = useCourseStore(
    (state) => state.courses
  )

  const createCourse = useCourseStore(
    (state) => state.createCourse
  )

  const updateCourse = useCourseStore(
    (state) => state.updateCourse
  )

  const deleteCourse = useCourseStore(
    (state) => state.deleteCourse
  )

  const publishCourse = useCourseStore(
    (state) => state.publishCourse
  )

  const archiveCourse = useCourseStore(
    (state) => state.archiveCourse
  )

  const restoreCourse = useCourseStore(
    (state) => state.restoreCourse
  )

  // ========================================
  // Filters and View
  // ========================================

  const [filters, setFilters] =
    useState<CourseFilterValues>({
      ...defaultCourseFilters,
    })

  const [sortBy, setSortBy] =
    useState<CourseSortBy>("NEWEST")

  const [view, setView] =
    useState<CourseView>("GRID")

  const [page, setPage] = useState(1)

  // ========================================
  // Course Form
  // ========================================

  const [formOpen, setFormOpen] =
    useState(false)

  const [editingCourse, setEditingCourse] =
    useState<Course | undefined>(undefined)

  // ========================================
  // Course Details
  // ========================================

  const [viewOpen, setViewOpen] =
    useState(false)

  const [selectedCourse, setSelectedCourse] =
    useState<Course | null>(null)

  // ========================================
  // Action Confirmation
  // ========================================

  const [actionOpen, setActionOpen] =
    useState(false)

  const [selectedAction, setSelectedAction] =
    useState<CourseAction>("PUBLISH")

  // ========================================
  // Notifications
  // ========================================

  const [notification, setNotification] =
    useState("")

  // ========================================
  // Statistics and Filtering
  // ========================================

  const filteredCourses = useMemo(() => {
    const filtered = filterCourses(
      courses,
      filters
    )

    return sortCourses(
      filtered,
      sortBy
    )
  }, [courses, filters, sortBy])

  const categories = useMemo(
    () => getCourseCategories(courses),
    [courses]
  )

  // ========================================
  // Pagination
  // ========================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCourses.length / PAGE_SIZE)
  )

  const currentPage = Math.min(page, totalPages)

  const startIndex =
    (currentPage - 1) * PAGE_SIZE

  const visibleCourses = filteredCourses.slice(
    startIndex,
    startIndex + PAGE_SIZE
  )

  const firstResult =
    filteredCourses.length > 0
      ? startIndex + 1
      : 0

  const lastResult = Math.min(
    startIndex + PAGE_SIZE,
    filteredCourses.length
  )

  // ========================================
  // Filter Handlers
  // ========================================

  function handleFiltersChange(
    nextFilters: CourseFilterValues
  ) {
    setFilters(nextFilters)
    setPage(1)
  }

  function handleSortChange(nextSort: CourseSortBy) {
    setSortBy(nextSort)
    setPage(1)
  }

  function handleResetFilters() {
    setFilters({ ...defaultCourseFilters })
    setSortBy("NEWEST")
    setPage(1)
  }

  // ========================================
  // Export Courses
  // ========================================

  function handleExport() {
    if (filteredCourses.length === 0) return

    exportCoursesToCsv(filteredCourses)

    setNotification(
      "Course records exported successfully."
    )
  }

  // ========================================
  // Open Create Form
  // ========================================

  function handleAddCourse() {
    if (!isDevPreview) return

    setNotification("")
    setEditingCourse(undefined)
    setFormOpen(true)
  }

  // ========================================
  // Open Edit Form
  // ========================================

  function handleEditCourse(course: Course) {
    if (!isDevPreview) return

    setNotification("")
    setEditingCourse(course)
    setFormOpen(true)
  }

  function handleCloseForm() {
    setFormOpen(false)
    setEditingCourse(undefined)
  }

  // ========================================
  // Submit Course Form
  // ========================================

  function handleSubmitCourse(
    data: CourseFormData
  ): CourseResult {
    if (!isDevPreview) {
      return {
        success: false,
        message: "Course API is not connected.",
      }
    }

    const result = editingCourse
      ? updateCourse(editingCourse.id, data)
      : createCourse(data)

    if (result.success) {
      setNotification(result.message)
      setPage(1)
    }

    return result
  }

  // ========================================
  // View Course
  // ========================================

  function handleViewCourse(course: Course) {
    setSelectedCourse(course)
    setViewOpen(true)
  }

  function handleCloseView() {
    setViewOpen(false)
    setSelectedCourse(null)
  }

  // ========================================
  // Open Course Action
  // ========================================

  function handleCourseAction(
    course: Course,
    action: CourseAction
  ) {
    if (!isDevPreview) return

    setNotification("")
    setSelectedCourse(course)
    setSelectedAction(action)
    setActionOpen(true)
  }

  function handleCloseAction() {
    setActionOpen(false)
  }

  // ========================================
  // Confirm Course Action
  // ========================================

  function handleConfirmAction(): CourseResult {
    if (!isDevPreview || !selectedCourse) {
      return {
        success: false,
        message: "Course action is unavailable.",
      }
    }

    let result: CourseResult

    switch (selectedAction) {
      case "PUBLISH":
        result = publishCourse(selectedCourse.id)
        break

      case "ARCHIVE":
        result = archiveCourse(selectedCourse.id)
        break

      case "DELETE":
        result = deleteCourse(selectedCourse.id)
        break

      default:
        return {
          success: false,
          message: "Invalid course action.",
        }
    }

    if (result.success) {
      setNotification(result.message)
      setPage(1)
      handleCloseAction()
      setSelectedCourse(null)
    }

    return result
  }

  // ========================================
  // Restore Archived Course
  // ========================================

  function handleRestoreCourse(course: Course) {
    if (!isDevPreview) return

    const result = restoreCourse(course.id)

    if (result.success) {
      setNotification(
        `${course.title} restored successfully as Draft.`
      )
      setPage(1)
    } else {
      setNotification(result.message)
    }
  }

  // ========================================
  // Render
  // ========================================

  return (
    <div className="space-y-6 pb-8">

      {/* Page Header */}

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div className="flex items-start gap-4">

          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-3 text-indigo-400">
            <BookOpen size={27} />
          </div>

          <div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Learning Management
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Courses Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
              Create, organize and manage learning courses,
              skill development programs and educational content.
            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={handleAddCourse}
          disabled={!isDevPreview}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={18} />
          Create Course
        </button>

      </div>

      {/* Development Notice */}

      <div className="flex items-start gap-3 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">

        <Info
          size={20}
          className="shrink-0 text-indigo-400"
        />

        <div>

          <p className="text-sm font-medium text-indigo-300">
            {isDevPreview
              ? "Development Preview"
              : "Backend Integration Pending"}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            {isDevPreview
              ? "Courses currently use local mock data and browser storage. Course creation, editing, filtering, publishing, archiving and restoring are supported locally. Backend APIs, enrollment and lesson management will be integrated separately."
              : "Course management requires backend integration. Secure APIs, database persistence and authentication are pending."}
          </p>

        </div>

      </div>

      {/* Notification */}

      {notification && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >

          <CheckCircle2
            size={20}
            className="shrink-0"
          />

          <span className="flex-1">
            {notification}
          </span>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotification("")}
            className="rounded-md p-1 hover:bg-emerald-500/10"
          >
            <X size={17} />
          </button>

        </div>
      )}

      {/* Statistics */}

      <CourseStats courses={courses} />

      {/* Filters */}

      <CourseFilters
        filters={filters}
        onChange={handleFiltersChange}
        sortBy={sortBy}
        onSortChange={handleSortChange}
        categories={categories}
        onReset={handleResetFilters}
        onExport={handleExport}
        totalResults={filteredCourses.length}
      />

      {/* View Controls */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <h2 className="text-sm font-semibold text-white">
            All Courses
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            Showing {firstResult}–{lastResult} of{" "}
            {filteredCourses.length} courses
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 p-1">

          <button
            type="button"
            onClick={() => setView("GRID")}
            aria-label="Grid view"
            aria-pressed={view === "GRID"}
            className={`rounded-md p-2 transition ${
              view === "GRID"
                ? "bg-indigo-600 text-white"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            <Grid2X2 size={17} />
          </button>

          <button
            type="button"
            onClick={() => setView("TABLE")}
            aria-label="Table view"
            aria-pressed={view === "TABLE"}
            className={`rounded-md p-2 transition ${
              view === "TABLE"
                ? "bg-indigo-600 text-white"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            <List size={17} />
          </button>

        </div>

      </div>

      {/* Course Grid */}

      {visibleCourses.length > 0 && view === "GRID" && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">

          {visibleCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEdit={handleEditCourse}
              onView={handleViewCourse}
              onPublish={(item) =>
                handleCourseAction(item, "PUBLISH")
              }
              onArchive={(item) =>
                handleCourseAction(item, "ARCHIVE")
              }
              onRestore={handleRestoreCourse}
              onDelete={(item) =>
                handleCourseAction(item, "DELETE")
              }
              onManageCurriculum={handleManageCurriculum}
              canManage={isDevPreview}
            />
          ))}

        </div>
      )}

      {/* Course Table */}

      {visibleCourses.length > 0 && view === "TABLE" && (
        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/60">

          <table className="w-full min-w-[1050px] text-left">

            <thead className="border-b border-zinc-800 bg-zinc-950/70">

              <tr className="text-[10px] uppercase tracking-wider text-zinc-500">

                <th className="px-5 py-4 font-semibold">
                  Course
                </th>

                <th className="px-5 py-4 font-semibold">
                  Category
                </th>

                <th className="px-5 py-4 font-semibold">
                  Difficulty
                </th>

                <th className="px-5 py-4 font-semibold">
                  Duration
                </th>

                <th className="px-5 py-4 font-semibold">
                  Status
                </th>

                <th className="px-5 py-4 text-right font-semibold">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-zinc-800">

              {visibleCourses.map((course) => (

                <tr
                  key={course.id}
                  className="transition hover:bg-zinc-800/30"
                >

                  <td className="px-5 py-4">

                    <p className="text-sm font-semibold text-white">
                      {course.title}
                    </p>

                    <p className="mt-1 max-w-xs truncate text-xs text-zinc-500">
                      {course.description}
                    </p>

                  </td>

                  <td className="px-5 py-4 text-xs text-zinc-400">
                    {course.category}
                  </td>

                  <td className="px-5 py-4 text-xs text-zinc-400">
                    {course.level}
                  </td>

                  <td className="px-5 py-4 text-xs text-zinc-400">
                    {course.durationHours} hours
                  </td>

                  <td className="px-5 py-4">

                    <span
                      className={`rounded-md border px-2.5 py-1 text-[10px] font-semibold ${
                        course.status === "PUBLISHED"
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                          : course.status === "DRAFT"
                            ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                            : "border-zinc-700 bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {course.status}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    <div className="flex justify-end gap-2">

                      <button
                        type="button"
                        onClick={() => handleViewCourse(course)}
                        className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                      >
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => handleManageCurriculum(course)}
                        className="rounded-lg border border-indigo-500/20 px-3 py-2 text-xs text-indigo-400 transition hover:bg-indigo-500/10"
                      >
                        Curriculum
                      </button>

                      {isDevPreview && course.status !== "ARCHIVED" && (
                        <button
                          type="button"
                          onClick={() => handleEditCourse(course)}
                          className="rounded-lg border border-indigo-500/20 px-3 py-2 text-xs text-indigo-400 transition hover:bg-indigo-500/10"
                        >
                          Edit
                        </button>
                      )}

                      {isDevPreview && course.status === "DRAFT" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCourseAction(course, "PUBLISH")
                          }
                          className="rounded-lg border border-emerald-500/20 px-3 py-2 text-xs text-emerald-400 transition hover:bg-emerald-500/10"
                        >
                          Publish
                        </button>
                      )}

                      {isDevPreview && course.status !== "ARCHIVED" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCourseAction(course, "ARCHIVE")
                          }
                          className="rounded-lg border border-amber-500/20 px-3 py-2 text-xs text-amber-400 transition hover:bg-amber-500/10"
                        >
                          Archive
                        </button>
                      )}

                      {isDevPreview && course.status === "ARCHIVED" && (
                        <button
                          type="button"
                          onClick={() => handleRestoreCourse(course)}
                          className="rounded-lg border border-indigo-500/20 px-3 py-2 text-xs text-indigo-400 transition hover:bg-indigo-500/10"
                        >
                          Restore
                        </button>
                      )}

                      {isDevPreview && course.status !== "PUBLISHED" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCourseAction(course, "DELETE")
                          }
                          className="rounded-lg border border-rose-500/20 px-3 py-2 text-xs text-rose-400 transition hover:bg-rose-500/10"
                        >
                          Delete
                        </button>
                      )}

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>
      )}

      {/* Empty State */}

      {visibleCourses.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 px-6 py-16 text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10">
            <BookOpen
              size={25}
              className="text-indigo-400"
            />
          </div>

          <h3 className="mt-5 text-base font-semibold text-white">
            No courses found
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-500">
            No courses match your current search or filters.
            Try adjusting your filters or create a new course.
          </p>

          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
          >
            Reset Filters
          </button>

        </div>
      )}

      {/* Pagination */}

      {filteredCourses.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">

          <p className="text-xs text-zinc-400">
            Showing{" "}
            <span className="font-medium text-white">
              {firstResult}–{lastResult}
            </span>
            {" "}of{" "}
            <span className="font-medium text-white">
              {filteredCourses.length}
            </span>
            {" "}courses
          </p>

          <div className="flex items-center gap-3">

            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-xs text-zinc-400">
              Page{" "}
              <span className="font-semibold text-white">
                {currentPage}
              </span>
              {" "}of {totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>

          </div>

        </div>
      )}

      {/* Create/Edit Course Form */}

      {formOpen && (
        <CourseForm
          key={editingCourse?.id ?? "new-course"}
          open={formOpen}
          course={editingCourse}
          onClose={handleCloseForm}
          onSubmit={handleSubmitCourse}
        />
      )}

      {/* Course Details */}

      <CourseViewDialog
        open={viewOpen}
        course={selectedCourse}
        onClose={handleCloseView}
      />

      {/* Action Confirmation */}

      <CourseActionDialog
        open={actionOpen}
        course={selectedCourse}
        action={selectedAction}
        onClose={handleCloseAction}
        onConfirm={handleConfirmAction}
      />

    </div>
  )
}
