
import {
  Layers,
  BookOpen,
  Users,
  CalendarDays,
  GraduationCap,
  Clock,
  ClipboardCheck,
} from "lucide-react"

import type {
  Cohort,
} from "@/features/cohorts/types/cohort.types"

import type {
  Mentor,
} from "@/features/mentors/types/mentor.types"

import type {
  StudentCohortProgress,
} from "../types/dashboard.types"

import {
  clampPercentage,
  formatDashboardDate,
  getDashboardInitials,
} from "../services/dashboard.service"

interface MyCohortsProps {
  cohorts: Cohort[]
  mentors: Mentor[]
  cohortProgress: StudentCohortProgress[]
}

const statusStyles: Record<
  Cohort["status"],
  string
> = {
  ACTIVE:
    "bg-emerald-500/10 text-emerald-400",
  UPCOMING:
    "bg-sky-500/10 text-sky-400",
  COMPLETED:
    "bg-violet-500/10 text-violet-400",
  ARCHIVED:
    "bg-zinc-800 text-zinc-400",
}

export default function MyCohorts({
  cohorts,
  mentors,
  cohortProgress,
}: MyCohortsProps) {
  const activeCohorts = cohorts.filter(
    (cohort) => cohort.status === "ACTIVE"
  ).length

  const completedCohorts = cohortProgress.filter(
    (item) =>
      item.progress >= 100 &&
      cohorts.some(
        (cohort) => cohort.id === item.cohortId
      )
  ).length

  return (
    <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6">

      {/* Header */}

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            My Cohorts
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Manage your learning journey and mentorship.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
          <Layers
            size={21}
            className="text-indigo-400"
          />
        </div>
      </div>

      {/* Statistics */}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Enrolled",
            value: cohorts.length,
            color: "text-indigo-400",
          },
          {
            label: "Active",
            value: activeCohorts,
            color: "text-emerald-400",
          },
          {
            label: "Completed",
            value: completedCohorts,
            color: "text-violet-400",
          },
          {
            label: "Mentors",
            value: mentors.length,
            color: "text-sky-400",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4"
          >
            <p className="text-xs text-zinc-500">
              {stat.label}
            </p>

            <p className={`mt-2 text-2xl font-bold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Empty State */}

      {cohorts.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-700 p-10 text-center">

          <BookOpen
            size={36}
            className="mx-auto mb-4 text-zinc-600"
          />

          <h3 className="text-sm font-semibold text-zinc-300">
            No cohorts enrolled yet
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-zinc-500">
            Your enrolled cohorts and assigned mentors
            will appear here once you join a learning cohort.
          </p>

        </div>
      )}

      {/* Cohort Cards */}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

        {cohorts.map((cohort) => {
          const learningProgress =
            cohortProgress.find(
              (item) => item.cohortId === cohort.id
            )

          const assignedMentors = mentors.filter(
            (mentor) =>
              cohort.mentorIds.includes(mentor.id)
          )

          const progress = learningProgress
            ? clampPercentage(
                learningProgress.progress
              )
            : null

          return (
            <article
              key={cohort.id}
              className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-950/50 p-5 transition-colors hover:border-indigo-500/30"
            >

              {/* Cohort Header */}

              <div className="mb-4 flex items-start justify-between gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
                  <GraduationCap
                    size={23}
                    className="text-indigo-400"
                  />
                </div>

                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${statusStyles[cohort.status]}`}
                >
                  {cohort.status}
                </span>

              </div>

              <h3 className="wrap-break-word text-base font-semibold text-white">
                {cohort.name}
              </h3>

              <p className="mt-1 text-xs text-zinc-500">
                {cohort.category} Â· {cohort.level}
              </p>

              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                {cohort.description}
              </p>

              {/* Dates */}

              <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
                <CalendarDays
                  size={14}
                  className="shrink-0"
                />

                <span>
                  {formatDashboardDate(cohort.startDate)}
                  {" â€” "}
                  {formatDashboardDate(cohort.endDate)}
                </span>
              </div>

              {/* Learning Progress */}

              <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">

                <div className="mb-3 flex items-center justify-between gap-2">

                  <span className="text-xs font-medium text-zinc-300">
                    Your Learning Progress
                  </span>

                  <span className="text-xs font-semibold text-indigo-400">
                    {progress !== null
                      ? `${progress}%`
                      : "Unavailable"}
                  </span>

                </div>

                {progress !== null ? (
                  <div
                    role="progressbar"
                    aria-label={`${cohort.name} learning progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    className="h-2 overflow-hidden rounded-full bg-zinc-800"
                  >
                    <div
                      className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-400"
                      style={{
                        width: `${progress}%`,
                      }}
                    />
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500">
                    Individual progress is not recorded yet.
                  </p>
                )}

                {learningProgress && (
                  <div className="mt-4 grid grid-cols-2 gap-3">

                    <div>
                      <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                        <BookOpen size={13} />
                        Lessons
                      </p>

                      <p className="mt-1 text-sm font-semibold text-zinc-200">
                        {learningProgress.completedLessons}/
                        {learningProgress.totalLessons}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                        <ClipboardCheck size={13} />
                        Assignments
                      </p>

                      <p className="mt-1 text-sm font-semibold text-zinc-200">
                        {learningProgress.completedAssignments}/
                        {learningProgress.totalAssignments}
                      </p>
                    </div>

                  </div>
                )}

              </div>

              {/* Assigned Mentors */}

              <div className="mt-5">

                <p className="mb-3 flex items-center gap-2 text-xs font-medium text-zinc-400">
                  <Users size={15} />
                  Assigned Mentors
                </p>

                {assignedMentors.length > 0 ? (
                  <div className="space-y-3">

                    {assignedMentors.map((mentor) => (
                      <div
                        key={mentor.id}
                        className="flex items-center gap-3"
                      >

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-semibold text-indigo-300">
                          {getDashboardInitials(
                            mentor.fullName
                          )}
                        </div>

                        <div className="min-w-0">

                          <p className="truncate text-xs font-medium text-zinc-200">
                            {mentor.fullName}
                          </p>

                          <p className="truncate text-[11px] text-zinc-500">
                            {mentor.designation}
                            {" Â· "}
                            {mentor.company}
                          </p>

                          {mentor.status !== "ACTIVE" && (
                            <p className="mt-1 text-[10px] text-amber-400">
                              Currently unavailable
                            </p>
                          )}

                        </div>

                      </div>
                    ))}

                  </div>
                ) : (
                  <p className="text-xs text-zinc-500">
                    No mentor currently available.
                  </p>
                )}

              </div>

              {/* Last Accessed */}

              {learningProgress?.lastAccessedAt && (
                <div className="mt-5 flex items-center gap-2 border-t border-zinc-800 pt-4 text-[11px] text-zinc-500">
                  <Clock size={13} />

                  Last accessed{" "}
                  {formatDashboardDate(
                    learningProgress.lastAccessedAt
                  )}
                </div>
              )}

            </article>
          )
        })}

      </div>

    </section>
  )
}
