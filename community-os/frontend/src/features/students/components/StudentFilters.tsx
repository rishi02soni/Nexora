
import {
  Search,
  Download,
  RotateCcw,
  ListFilter,
} from "lucide-react"

import type {
  StudentFilters as FilterValues,
  StudentSortBy,
  StudentStatus,
} from "../types/student.types"

interface CohortOption {
  id: string
  name: string
}

interface StudentFiltersProps {
  filters: FilterValues
  sortBy: StudentSortBy
  cohorts: CohortOption[]
  graduationYears: number[]
  onFiltersChange: (filters: FilterValues) => void
  onSortChange: (sortBy: StudentSortBy) => void
  onReset: () => void
  onExport: () => void
}

const selectClass =
  "h-11 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-300 outline-none transition focus:border-indigo-500"

export default function StudentFilters({
  filters,
  sortBy,
  cohorts,
  graduationYears,
  onFiltersChange,
  onSortChange,
  onReset,
  onExport,
}: StudentFiltersProps) {
  return (
    <div className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">

      {/* Search and Actions */}
      <div className="flex flex-col gap-3 lg:flex-row">

        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />

          <input
            type="search"
            aria-label="Search students"
            placeholder="Search by name, email, college..."
            value={filters.search}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                search: event.target.value,
              })
            }
            className="h-11 w-full rounded-lg border border-zinc-800 bg-zinc-900 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-indigo-500"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onReset}
            className="flex h-11 items-center justify-center gap-2 rounded-lg border border-zinc-800 px-4 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="button"
            onClick={onExport}
            className="flex h-11 items-center justify-center gap-2 rounded-lg border border-zinc-800 px-4 text-sm text-zinc-300 transition hover:bg-zinc-800"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filter Heading */}
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
        <ListFilter size={15} />
        Advanced Filters
      </div>

      {/* Filter Controls */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              status: event.target.value as StudentStatus | "ALL",
            })
          }
          className={selectClass}
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING">Pending</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        <select
          aria-label="Filter by cohort"
          value={filters.cohortId}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              cohortId: event.target.value,
            })
          }
          className={selectClass}
        >
          <option value="ALL">All Cohorts</option>

          {cohorts.map((cohort) => (
            <option key={cohort.id} value={cohort.id}>
              {cohort.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by graduation year"
          value={filters.graduationYear}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              graduationYear:
                event.target.value === "ALL"
                  ? "ALL"
                  : Number(event.target.value),
            })
          }
          className={selectClass}
        >
          <option value="ALL">All Graduation Years</option>

          {graduationYears.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort students"
          value={sortBy}
          onChange={(event) =>
            onSortChange(
              event.target.value as StudentSortBy
            )
          }
          className={selectClass}
        >
          <option value="NEWEST">Newest First</option>
          <option value="OLDEST">Oldest First</option>
          <option value="NAME">Name A–Z</option>
          <option value="PROGRESS">Highest Progress</option>
          <option value="POINTS">Highest Points</option>
        </select>

      </div>
    </div>
  )
}
