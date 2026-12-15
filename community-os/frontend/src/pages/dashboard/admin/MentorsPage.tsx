
import { useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"

import {
  Users,
  UserPlus,
  Info,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

import MentorStats from "@/features/mentors/components/MentorStats"
import MentorFilters from "@/features/mentors/components/MentorFilters"
import MentorTable from "@/features/mentors/components/MentorTable"
import MentorForm from "@/features/mentors/components/MentorForm"
import MentorActionDialog from "@/features/mentors/components/MentorActionDialog"

import {
  defaultMentorFilters,
  filterMentors,
  sortMentors,
  getMentorSpecializations,
  exportMentorsToCsv,
} from "@/features/mentors/services/mentor.service"

import type {
  Mentor,
  MentorAction,
  MentorFilters as MentorFilterValues,
  MentorSortBy,
  MentorStatistics,
} from "@/features/mentors/types/mentor.types"

import type {
  MentorFormData,
} from "@/features/mentors/schemas/mentor.schema"

import {
  useMentorStore,
  type MentorResult,
} from "@/stores/mentor.store"

import { useCohortStore } from "@/stores/cohort.store"

const PAGE_SIZE = 10

export default function MentorsPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const isDevPreview =
    import.meta.env.DEV &&
    location.pathname.startsWith("/dev/")

  const basePath = isDevPreview
    ? "/dev/admin/mentors"
    : "/dashboard/admin/mentors"

  // Mentor Store
  const mentors = useMentorStore(
    (state) => state.mentors
  )

  const addMentor = useMentorStore(
    (state) => state.addMentor
  )

  const updateMentor = useMentorStore(
    (state) => state.updateMentor
  )

  const approveMentor = useMentorStore(
    (state) => state.approveMentor
  )

  const suspendMentor = useMentorStore(
    (state) => state.suspendMentor
  )

  const activateMentor = useMentorStore(
    (state) => state.activateMentor
  )

  const deleteMentor = useMentorStore(
    (state) => state.deleteMentor
  )

  // Cohort Store
  const cohorts = useCohortStore(
    (state) => state.cohorts
  )

  // Filters and Pagination
  const [filters, setFilters] =
    useState<MentorFilterValues>({
      ...defaultMentorFilters,
    })

  const [sortBy, setSortBy] =
    useState<MentorSortBy>("NEWEST")

  const [page, setPage] = useState(1)

  // Add/Edit Form
  const [formOpen, setFormOpen] =
    useState(false)

  const [editingMentor, setEditingMentor] =
    useState<Mentor | undefined>(undefined)

  // Account Action Dialog
  const [actionOpen, setActionOpen] =
    useState(false)

  const [selectedMentor, setSelectedMentor] =
    useState<Mentor | null>(null)

  const [selectedAction, setSelectedAction] =
    useState<MentorAction>("APPROVE")

  // Notifications
  const [notification, setNotification] =
    useState("")

  // Reactive Mentor Statistics
  const statistics = useMemo<MentorStatistics>(() => {
    const totalReviews = mentors.reduce(
      (sum, mentor) =>
        sum + mentor.performance.totalReviews,
      0
    )

    const weightedRating = mentors.reduce(
      (sum, mentor) =>
        sum +
        mentor.performance.averageRating *
          mentor.performance.totalReviews,
      0
    )

    return {
      totalMentors: mentors.length,

      activeMentors: mentors.filter(
        (mentor) => mentor.status === "ACTIVE"
      ).length,

      pendingMentors: mentors.filter(
        (mentor) => mentor.status === "PENDING"
      ).length,

      suspendedMentors: mentors.filter(
        (mentor) => mentor.status === "SUSPENDED"
      ).length,

      inactiveMentors: mentors.filter(
        (mentor) => mentor.status === "INACTIVE"
      ).length,

      totalSessions: mentors.reduce(
        (sum, mentor) =>
          sum + mentor.performance.totalSessions,
        0
      ),

      averageRating:
        totalReviews > 0
          ? Number(
              (weightedRating / totalReviews).toFixed(2)
            )
          : 0,

      totalMentoringHours: mentors.reduce(
        (sum, mentor) =>
          sum + mentor.performance.mentoringHours,
        0
      ),
    }
  }, [mentors])

  // Filter and Sort
  const filteredMentors = useMemo(() => {
    const filtered = filterMentors(
      mentors,
      filters
    )

    return sortMentors(
      filtered,
      sortBy
    )
  }, [mentors, filters, sortBy])

  // Specialization Options
  const specializations = useMemo(
    () => getMentorSpecializations(mentors),
    [mentors]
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

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredMentors.length / PAGE_SIZE)
  )

  const currentPage = Math.min(
    page,
    totalPages
  )

  const startIndex =
    (currentPage - 1) * PAGE_SIZE

  const visibleMentors = filteredMentors.slice(
    startIndex,
    startIndex + PAGE_SIZE
  )

  const firstResult =
    filteredMentors.length > 0
      ? startIndex + 1
      : 0

  const lastResult = Math.min(
    startIndex + PAGE_SIZE,
    filteredMentors.length
  )

  // Filter Changes
  function handleFiltersChange(
    nextFilters: MentorFilterValues
  ) {
    setFilters(nextFilters)
    setPage(1)
  }

  function handleSortChange(
    nextSort: MentorSortBy
  ) {
    setSortBy(nextSort)
    setPage(1)
  }

  function handleResetFilters() {
    setFilters({
      ...defaultMentorFilters,
    })

    setSortBy("NEWEST")
    setPage(1)
  }

  // Export Filtered Mentors
  function handleExport() {
    if (filteredMentors.length === 0) return

    exportMentorsToCsv(filteredMentors)

    setNotification(
      "Mentor records exported successfully."
    )
  }

  // Open Add Mentor Form
  function handleAddMentor() {
    if (!isDevPreview) return

    setNotification("")
    setEditingMentor(undefined)
    setFormOpen(true)
  }

  // Open Edit Mentor Form
  function handleEditMentor(mentor: Mentor) {
    if (!isDevPreview) return

    setNotification("")
    setEditingMentor(mentor)
    setFormOpen(true)
  }

  function handleCloseForm() {
    setFormOpen(false)
    setEditingMentor(undefined)
  }

  // Submit Mentor Form
  function handleSubmitMentor(
    data: MentorFormData
  ): MentorResult {
    if (!isDevPreview) {
      return {
        success: false,
        message: "Mentor API is not connected.",
      }
    }

    const result = editingMentor
      ? updateMentor(editingMentor.id, data)
      : addMentor(data)

    if (result.success) {
      setNotification(result.message)
      setPage(1)
    }

    return result
  }

  // View Individual Mentor
  function handleViewMentor(mentor: Mentor) {
    navigate(`${basePath}/${mentor.id}`)
  }

  // Open Account Action
  function handleMentorAction(
    mentor: Mentor,
    action: MentorAction
  ) {
    if (!isDevPreview) return

    setNotification("")
    setSelectedMentor(mentor)
    setSelectedAction(action)
    setActionOpen(true)
  }

  function handleCloseAction() {
    setActionOpen(false)
    setSelectedMentor(null)
  }

  // Confirm Account Action
  function handleConfirmAction(): MentorResult {
    if (!isDevPreview || !selectedMentor) {
      return {
        success: false,
        message: "Mentor action is unavailable.",
      }
    }

    const mentorId = selectedMentor.id

    let result: MentorResult

    switch (selectedAction) {
      case "APPROVE":
        result = approveMentor(mentorId)
        break

      case "SUSPEND":
        result = suspendMentor(mentorId)
        break

      case "ACTIVATE":
        result = activateMentor(mentorId)
        break

      case "DELETE":
        result = deleteMentor(mentorId)
        break

      default:
        return {
          success: false,
          message: "Invalid mentor action.",
        }
    }

    if (result.success) {
      setNotification(result.message)
      setPage(1)
    }

    return result
  }

  return (
    <div className="space-y-6 pb-8">

      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">

        <div className="flex items-start gap-4">

          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-3 text-indigo-400">
            <Users size={27} />
          </div>

          <div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Community Management
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Mentors Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
              Manage mentor accounts, professional expertise,
              approvals, availability and mentoring performance.
            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={handleAddMentor}
          disabled={!isDevPreview}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <UserPlus size={18} />
          Add Mentor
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
              ? "Mentor records currently use mock data and browser storage. Account management and availability editing are supported locally. Cohort synchronization and secure APIs will be connected later."
              : "Mentor management requires backend integration. Secure APIs, authentication and database integration are pending."}
          </p>

        </div>

      </div>

      {/* Success Notification */}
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

      {/* Mentor Statistics */}
      <MentorStats
        statistics={statistics}
      />

      {/* Search and Advanced Filters */}
      <MentorFilters
        filters={filters}
        onChange={handleFiltersChange}
        sortBy={sortBy}
        onSortChange={handleSortChange}
        specializations={specializations}
        cohorts={cohortOptions}
        onReset={handleResetFilters}
        onExport={handleExport}
        totalResults={filteredMentors.length}
      />

      {/* Mentor Directory */}
      <MentorTable
        mentors={visibleMentors}
        onView={handleViewMentor}
        onEdit={handleEditMentor}
        onAction={handleMentorAction}
        canManage={isDevPreview}
      />

      {/* Pagination */}
      {filteredMentors.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">

          <p className="text-xs text-zinc-400">

            Showing{" "}

            <span className="font-medium text-white">
              {firstResult}–{lastResult}
            </span>

            {" "}of{" "}

            <span className="font-medium text-white">
              {filteredMentors.length}
            </span>

            {" "}mentors

          </p>

          <div className="flex items-center gap-3">

            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() =>
                setPage(currentPage - 1)
              }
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
              onClick={() =>
                setPage(currentPage + 1)
              }
              className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>

          </div>

        </div>
      )}

      {/* Add/Edit Mentor Form */}
      <MentorForm
        open={formOpen}
        mentor={editingMentor}
        onClose={handleCloseForm}
        onSubmit={handleSubmitMentor}
      />

      {/* Account Action Confirmation */}
      <MentorActionDialog
        open={actionOpen}
        mentor={selectedMentor}
        action={selectedAction}
        onClose={handleCloseAction}
        onConfirm={handleConfirmAction}
      />

    </div>
  )
}
