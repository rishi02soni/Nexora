
import {
  Search,
  LayoutGrid,
  List,
  RotateCcw,
} from "lucide-react"

import type {
  CohortFilters as FilterValues,
  CohortView,
} from "../types/cohort.types"

import {
  cohortCategories,
} from "../data/cohort.mock"

interface CohortFiltersProps {
  filters: FilterValues
  view: CohortView
  onChange: (filters: FilterValues) => void
  onViewChange: (view: CohortView) => void
}

const selectClass =
  "h-11 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-300 outline-none focus:border-indigo-500"

export default function CohortFilters({
  filters,
  view,
  onChange,
  onViewChange,
}: CohortFiltersProps) {
  return (
    <section className="flex flex-wrap items-center gap-3">

      {/* Search */}
      <div className="relative min-w-[200px] flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          type="search"
          aria-label="Search cohorts"
          placeholder="Search cohorts..."
          value={filters.search}
          onChange={(event) =>
            onChange({
              ...filters,
              search: event.target.value,
            })
          }
          className="h-11 w-full rounded-lg border border-zinc-800 bg-zinc-900 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-indigo-500"
        />
      </div>

      {/* Status Filter */}
      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(event) =>
          onChange({
            ...filters,
            status: event.target.value as FilterValues["status"],
          })
        }
        className={selectClass}
      >
        <option value="ALL">All Status</option>
        <option value="ACTIVE">Active</option>
        <option value="UPCOMING">Upcoming</option>
        <option value="COMPLETED">Completed</option>
        <option value="ARCHIVED">Archived</option>
      </select>

      {/* Level Filter */}
      <select
        aria-label="Filter by level"
        value={filters.level}
        onChange={(event) =>
          onChange({
            ...filters,
            level: event.target.value as FilterValues["level"],
          })
        }
        className={selectClass}
      >
        <option value="ALL">All Levels</option>
        <option value="BEGINNER">Beginner</option>
        <option value="INTERMEDIATE">Intermediate</option>
        <option value="ADVANCED">Advanced</option>
      </select>

      {/* Category Filter */}
      <select
        aria-label="Filter by category"
        value={filters.category}
        onChange={(event) =>
          onChange({
            ...filters,
            category: event.target.value,
          })
        }
        className={`${selectClass} max-w-[220px]`}
      >
        <option value="ALL">All Categories</option>

        {cohortCategories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>

      {/* Reset Filters */}
      <button
        type="button"
        title="Reset filters"
        aria-label="Reset filters"
        onClick={() =>
          onChange({
            search: "",
            status: "ALL",
            level: "ALL",
            category: "ALL",
          })
        }
        className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white"
      >
        <RotateCcw size={17} />
      </button>

      {/* Grid and Table View */}
      <div className="flex rounded-lg border border-zinc-800 bg-zinc-900 p-1">
        <button
          type="button"
          aria-label="Grid view"
          aria-pressed={view === "GRID"}
          onClick={() => onViewChange("GRID")}
          className={`rounded-md p-2 transition ${
            view === "GRID"
              ? "bg-indigo-500/20 text-indigo-400"
              : "text-zinc-500 hover:text-white"
          }`}
        >
          <LayoutGrid size={18} />
        </button>

        <button
          type="button"
          aria-label="Table view"
          aria-pressed={view === "TABLE"}
          onClick={() => onViewChange("TABLE")}
          className={`rounded-md p-2 transition ${
            view === "TABLE"
              ? "bg-indigo-500/20 text-indigo-400"
              : "text-zinc-500 hover:text-white"
          }`}
        >
          <List size={18} />
        </button>
      </div>

    </section>
  )
}
