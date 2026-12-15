
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Download,
} from "lucide-react"

import type {
  MentorFilters as MentorFilterValues,
  MentorSortBy,
} from "@/features/mentors/types/mentor.types"

interface MentorFiltersProps {
  filters: MentorFilterValues

  onChange: (
    filters: MentorFilterValues
  ) => void

  sortBy: MentorSortBy

  onSortChange: (
    sortBy: MentorSortBy
  ) => void

  specializations: string[]

  cohorts: {
    id: string
    name: string
  }[]

  onReset: () => void
  onExport: () => void

  totalResults: number
}

const selectClass =
  "h-11 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-300 outline-none transition focus:border-indigo-500"

export default function MentorFilters({
  filters,
  onChange,
  sortBy,
  onSortChange,
  specializations,
  cohorts,
  onReset,
  onExport,
  totalResults,
}: MentorFiltersProps) {
  function updateFilter<
    K extends keyof MentorFilterValues
  >(
    key: K,
    value: MentorFilterValues[K]
  ) {
    onChange({
      ...filters,
      [key]: value,
    })
  }

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">

      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">
          <SlidersHorizontal
            size={19}
            className="text-indigo-400"
          />

          <h2 className="font-semibold text-white">
            Search & Filters
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <RotateCcw size={15} />
            Reset Filters
          </button>

          <button
            type="button"
            onClick={onExport}
            disabled={totalResults === 0}
            className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={15} />
            Export CSV
          </button>

        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">

        <Search
          size={19}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          type="search"
          aria-label="Search mentors"
          value={filters.search}
          onChange={(event) =>
            updateFilter(
              "search",
              event.target.value
            )
          }
          placeholder="Search by name, company, email, expertise or skills..."
          className="h-12 w-full rounded-lg border border-zinc-800 bg-zinc-950 pl-11 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-indigo-500"
        />

      </div>

      {/* Advanced Filters */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <label className="space-y-2">
          <span className="text-xs text-zinc-400">
            Account Status
          </span>

          <select
            className={selectClass}
            value={filters.status}
            onChange={(event) =>
              updateFilter(
                "status",
                event.target.value as MentorFilterValues["status"]
              )
            }
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING">Pending</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs text-zinc-400">
            Mentor Type
          </span>

          <select
            className={selectClass}
            value={filters.mentorType}
            onChange={(event) =>
              updateFilter(
                "mentorType",
                event.target.value as MentorFilterValues["mentorType"]
              )
            }
          >
            <option value="ALL">All Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="VOLUNTEER">Volunteer</option>
            <option value="GUEST">Guest</option>
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs text-zinc-400">
            Experience Level
          </span>

          <select
            className={selectClass}
            value={filters.level}
            onChange={(event) =>
              updateFilter(
                "level",
                event.target.value as MentorFilterValues["level"]
              )
            }
          >
            <option value="ALL">All Levels</option>
            <option value="JUNIOR">Junior</option>
            <option value="MID_LEVEL">Mid Level</option>
            <option value="SENIOR">Senior</option>
            <option value="EXPERT">Expert</option>
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs text-zinc-400">
            Specialization
          </span>

          <select
            className={selectClass}
            value={filters.specialization}
            onChange={(event) =>
              updateFilter(
                "specialization",
                event.target.value
              )
            }
          >
            <option value="ALL">
              All Specializations
            </option>

            {specializations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs text-zinc-400">
            Assigned Cohort
          </span>

          <select
            className={selectClass}
            value={filters.cohortId}
            onChange={(event) =>
              updateFilter(
                "cohortId",
                event.target.value
              )
            }
          >
            <option value="ALL">All Cohorts</option>

            {cohorts.map((cohort) => (
              <option
                key={cohort.id}
                value={cohort.id}
              >
                {cohort.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs text-zinc-400">
            Sort By
          </span>

          <select
            className={selectClass}
            value={sortBy}
            onChange={(event) =>
              onSortChange(
                event.target.value as MentorSortBy
              )
            }
          >
            <option value="NAME">Name (A-Z)</option>
            <option value="NEWEST">Recently Joined</option>
            <option value="OLDEST">Oldest First</option>
            <option value="EXPERIENCE">Most Experienced</option>
            <option value="RATING">Highest Rated</option>
            <option value="SESSIONS">Most Sessions</option>
            <option value="STUDENTS">Most Students</option>
          </select>
        </label>

      </div>

      <div className="mt-5 border-t border-zinc-800 pt-4">
        <p className="text-xs text-zinc-500">
          Showing{" "}
          <span className="font-semibold text-indigo-400">
            {totalResults}
          </span>{" "}
          matching mentors
        </p>
      </div>

    </section>
  )
}
