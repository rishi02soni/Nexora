
import { useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import {
  Plus,
  Layers,
  SearchX,
  CheckCircle2,
} from "lucide-react"

import CohortStats from "@/features/cohorts/components/CohortStats"
import CohortFilters from "@/features/cohorts/components/CohortFilters"
import CohortCard from "@/features/cohorts/components/CohortCard"
import CohortTable from "@/features/cohorts/components/CohortTable"
import CohortForm from "@/features/cohorts/components/CohortForm"
import DeleteCohortDialog from "@/features/cohorts/components/DeleteCohortDialog"

import { useCohortStore } from "@/stores/cohort.store"

import type {
  Cohort,
  CohortFilters as FilterValues,
  CohortView,
} from "@/features/cohorts/types/cohort.types"

import type {
  CohortFormData,
} from "@/features/cohorts/schemas/cohort.schema"

const initialFilters: FilterValues = {
  search: "",
  status: "ALL",
  level: "ALL",
  category: "ALL",
}

export default function CohortsPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const cohorts = useCohortStore((state) => state.cohorts)
  const createCohort = useCohortStore((state) => state.createCohort)
  const updateCohort = useCohortStore((state) => state.updateCohort)
  const deleteCohort = useCohortStore((state) => state.deleteCohort)
  const archiveCohort = useCohortStore((state) => state.archiveCohort)

  const [filters, setFilters] =
    useState<FilterValues>(initialFilters)

  const [view, setView] =
    useState<CohortView>("GRID")

  const [formOpen, setFormOpen] = useState(false)

  const [editingCohort, setEditingCohort] =
    useState<Cohort | undefined>()

  const [confirmation, setConfirmation] = useState<{
    cohort: Cohort
    action: "DELETE" | "ARCHIVE"
  } | null>(null)

  const [message, setMessage] = useState("")

  const filteredCohorts = useMemo(() => {
    const search = filters.search.trim().toLowerCase()

    return cohorts.filter((cohort) => {
      const matchesSearch =
        cohort.name.toLowerCase().includes(search) ||
        cohort.description.toLowerCase().includes(search) ||
        cohort.category.toLowerCase().includes(search)

      const matchesStatus =
        filters.status === "ALL" ||
        cohort.status === filters.status

      const matchesLevel =
        filters.level === "ALL" ||
        cohort.level === filters.level

      const matchesCategory =
        filters.category === "ALL" ||
        cohort.category === filters.category

      return (
        matchesSearch &&
        matchesStatus &&
        matchesLevel &&
        matchesCategory
      )
    })
  }, [cohorts, filters])

  function handleCreate() {
    setMessage("")
    setEditingCohort(undefined)
    setFormOpen(true)
  }

  function handleEdit(cohort: Cohort) {
    setMessage("")
    setEditingCohort(cohort)
    setFormOpen(true)
  }

  function handleCloseForm() {
    setFormOpen(false)
    setEditingCohort(undefined)
  }

  function handleSubmit(data: CohortFormData) {
    if (editingCohort) {
      updateCohort(editingCohort.id, data)
      setMessage("Cohort updated successfully.")
    } else {
      createCohort(data)
      setMessage("Cohort created successfully.")
      setFilters(initialFilters)
    }
  }

  function handleView(cohort: Cohort) {
    const basePath = location.pathname.startsWith("/dev/")
      ? "/dev/admin/cohorts"
      : "/dashboard/admin/cohorts"

    navigate(`${basePath}/${cohort.id}`)
  }

  function handleArchive(cohort: Cohort) {
    setMessage("")
    setConfirmation({
      cohort,
      action: "ARCHIVE",
    })
  }

  function handleDelete(cohort: Cohort) {
    setMessage("")
    setConfirmation({
      cohort,
      action: "DELETE",
    })
  }

  function handleConfirm() {
    if (!confirmation) return

    if (confirmation.action === "DELETE") {
      deleteCohort(confirmation.cohort.id)
      setMessage("Cohort deleted successfully.")
    } else {
      archiveCohort(confirmation.cohort.id)
      setMessage("Cohort archived successfully.")
    }
  }

  const actions = {
    onView: handleView,
    onEdit: handleEdit,
    onArchive: handleArchive,
    onDelete: handleDelete,
  }

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            <Layers size={15} />
            Admin Workspace
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            Cohort Management
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Create, manage and monitor your learning communities.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          disabled={!import.meta.env.DEV}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
        >
          <Plus size={19} />
          Create Cohort
        </button>
      </header>

      {/* Development Notice */}
      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-400">
        {import.meta.env.DEV
          ? "Development preview — cohort data is stored locally in your browser."
          : "Cohort management API is not connected yet."}
      </div>

      {/* Success Message */}
      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          <CheckCircle2 size={19} />

          <span className="flex-1">{message}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
            className="text-xs hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Statistics */}
      <CohortStats cohorts={cohorts} />

      {/* Filters */}
      <CohortFilters
        filters={filters}
        view={view}
        onChange={setFilters}
        onViewChange={setView}
      />

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">
          Showing {filteredCohorts.length} of {cohorts.length} cohorts
        </p>
      </div>

      {/* Empty State */}
      {filteredCohorts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-20 text-center">

          <div className="mb-5 rounded-xl bg-indigo-500/10 p-4">
            <SearchX
              size={32}
              className="text-indigo-400"
            />
          </div>

          <h2 className="text-lg font-semibold text-white">
            No cohorts found
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            Try changing your filters or create a new cohort.
          </p>

          <button
            type="button"
            onClick={() => setFilters(initialFilters)}
            className="mt-5 rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
          >
            Reset Filters
          </button>

        </div>
      ) : view === "GRID" ? (

        /* Grid View */
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredCohorts.map((cohort) => (
            <CohortCard
              key={cohort.id}
              cohort={cohort}
              {...actions}
            />
          ))}
        </div>

      ) : (

        /* Table View */
        <CohortTable
          cohorts={filteredCohorts}
          {...actions}
        />

      )}

      {/* Create and Edit Dialog */}
      <CohortForm
        open={formOpen}
        cohort={editingCohort}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
      />

      {/* Delete and Archive Dialog */}
      <DeleteCohortDialog
        open={confirmation !== null}
        cohort={confirmation?.cohort ?? null}
        action={confirmation?.action ?? "DELETE"}
        onClose={() => setConfirmation(null)}
        onConfirm={handleConfirm}
      />

    </div>
  )
}
