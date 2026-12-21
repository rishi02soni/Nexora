
import {
  Search,
  RotateCcw,
  Download,
  SlidersHorizontal,
} from "lucide-react"

import type {
  CourseFilters as CourseFilterValues,
} from "../types/course.types"

interface CourseFiltersProps {
  filters: CourseFilterValues
  onChange: (filters: CourseFilterValues) => void
  sortBy: "NEWEST" | "OLDEST" | "TITLE" | "DURATION"
  onSortChange: (
    sort: "NEWEST" | "OLDEST" | "TITLE" | "DURATION"
  ) => void
  categories: string[]
  onReset: () => void
  onExport: () => void
  totalResults: number
}

const inputClass =
  "w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-200 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500"

export default function CourseFilters({
  filters,
  onChange,
  sortBy,
  onSortChange,
  categories,
  onReset,
  onExport,
  totalResults,
}: CourseFiltersProps) {
  function updateFilter(
    key: keyof CourseFilterValues,
    value: string
  ) {
    onChange({
      ...filters,
      [key]: value,
    })
  }

  return (
    <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2">
          <SlidersHorizontal
            size={17}
            className="text-indigo-400"
          />

          <h2 className="text-sm font-semibold text-white">
            Course Directory
          </h2>

          <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">
            {totalResults} results
          </span>
        </div>

        <button
          type="button"
          onClick={onExport}
          disabled={totalResults === 0}
          className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download size={15} />
          Export CSV
        </button>

      </div>

      {/* Search */}

      <div className="relative">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          type="search"
          value={filters.search}
          onChange={(event) =>
            updateFilter("search", event.target.value)
          }
          placeholder="Search courses, skills or categories..."
          className={`${inputClass} pl-10`}
        />
      </div>

      {/* Filters */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <select
          value={filters.status}
          onChange={(event) =>
            updateFilter("status", event.target.value)
          }
          className={inputClass}
          aria-label="Filter by status"
        >
          <option value="ALL">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="ARCHIVED">Archived</option>
        </select>

        <select
          value={filters.level}
          onChange={(event) =>
            updateFilter("level", event.target.value)
          }
          className={inputClass}
          aria-label="Filter by difficulty"
        >
          <option value="ALL">All Difficulty Levels</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>

        <select
          value={filters.category}
          onChange={(event) =>
            updateFilter("category", event.target.value)
          }
          className={inputClass}
          aria-label="Filter by category"
        >
          <option value="ALL">All Categories</option>

          {categories.map((category) => (
            <option
              key={category}
              value={category}
            >
              {category}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(event) =>
            onSortChange(
              event.target.value as typeof sortBy
            )
          }
          className={inputClass}
          aria-label="Sort courses"
        >
          <option value="NEWEST">Newest First</option>
          <option value="OLDEST">Oldest First</option>
          <option value="TITLE">Course Title</option>
          <option value="DURATION">Duration</option>
        </select>

      </div>

      {/* Reset */}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
        >
          <RotateCcw size={14} />
          Reset Filters
        </button>
      </div>

    </section>
  )
}
