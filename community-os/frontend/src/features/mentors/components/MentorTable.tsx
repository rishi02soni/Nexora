
import {
  Eye,
  Pencil,
  Trash2,
  UserCheck,
  ShieldAlert,
  RotateCcw,
  Star,
  Users,
} from "lucide-react"

import type {
  Mentor,
  MentorStatus,
  MentorAction,
} from "@/features/mentors/types/mentor.types"

import {
  getMentorInitials,
  formatMentorLabel,
  getWeeklyAvailabilityHours,
} from "@/features/mentors/services/mentor.service"

interface MentorTableProps {
  mentors: Mentor[]

  onView: (mentor: Mentor) => void

  onEdit: (mentor: Mentor) => void

  onAction: (
    mentor: Mentor,
    action: MentorAction
  ) => void

  canManage?: boolean
}

const statusStyles: Record<MentorStatus, string> = {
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
  "rounded-md p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-indigo-500"

export default function MentorTable({
  mentors,
  onView,
  onEdit,
  onAction,
  canManage = false,
}: MentorTableProps) {
  if (mentors.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/40 py-16 text-center">

        <Users
          size={40}
          className="mx-auto mb-4 text-zinc-600"
        />

        <h3 className="font-semibold text-white">
          No Mentors Found
        </h3>

        <p className="mt-2 text-sm text-zinc-500">
          Try adjusting your search or filters.
        </p>

      </div>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">

      <div className="flex items-center justify-between border-b border-zinc-800 p-5">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Mentor Directory
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            Manage mentor accounts and professional profiles.
          </p>
        </div>

        <span className="rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-400">
          {mentors.length} mentors
        </span>

      </div>

      <div className="overflow-x-auto">

        <table className="w-full min-w-[1250px] text-left text-sm">

          <thead className="border-b border-zinc-800 bg-zinc-950/60 text-xs text-zinc-500">

            <tr>
              {[
                "Mentor",
                "Professional Details",
                "Expertise",
                "Status",
                "Cohorts",
                "Performance",
                "Availability",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="whitespace-nowrap px-5 py-4 font-medium"
                >
                  {heading}
                </th>
              ))}
            </tr>

          </thead>

          <tbody className="divide-y divide-zinc-800">

            {mentors.map((mentor) => (
              <tr
                key={mentor.id}
                className="transition hover:bg-zinc-800/30"
              >

                {/* Mentor Identity */}
                <td className="px-5 py-5">

                  <div className="flex items-center gap-3">

                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-sm font-semibold text-indigo-400">
                      {getMentorInitials(mentor.fullName)}
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => onView(mentor)}
                        className="whitespace-nowrap font-medium text-white hover:text-indigo-400"
                      >
                        {mentor.fullName}
                      </button>

                      <p className="mt-1 text-xs text-zinc-500">
                        {mentor.email}
                      </p>
                    </div>

                  </div>

                </td>

                {/* Professional Information */}
                <td className="px-5 py-5">

                  <p className="font-medium text-zinc-200">
                    {mentor.company}
                  </p>

                  <p className="mt-1 text-xs text-zinc-400">
                    {mentor.designation}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {mentor.experienceYears} years experience
                  </p>

                </td>

                {/* Expertise */}
                <td className="px-5 py-5">

                  <p className="max-w-52 text-xs font-medium text-zinc-200">
                    {mentor.specialization}
                  </p>

                  <div className="mt-2 flex max-w-52 flex-wrap gap-1.5">

                    {mentor.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-[10px] text-zinc-400"
                      >
                        {skill}
                      </span>
                    ))}

                    {mentor.skills.length > 3 && (
                      <span className="rounded-md bg-indigo-500/10 px-2 py-1 text-[10px] text-indigo-400">
                        +{mentor.skills.length - 3}
                      </span>
                    )}

                  </div>

                </td>

                {/* Status */}
                <td className="px-5 py-5">

                  <span
                    className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-[10px] font-semibold ${statusStyles[mentor.status]}`}
                  >
                    {mentor.status}
                  </span>

                  <p className="mt-3 text-xs text-zinc-500">
                    {formatMentorLabel(mentor.mentorType)}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {formatMentorLabel(mentor.level)}
                  </p>

                </td>

                {/* Cohort Capacity */}
                <td className="px-5 py-5">

                  <p className="font-semibold text-zinc-200">
                    {mentor.cohortIds.length} / {mentor.maxCohorts}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    Assigned cohorts
                  </p>

                  <div className="mt-3 h-1.5 w-24 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{
                        width: `${
                          mentor.maxCohorts > 0
                            ? Math.min(
                                100,
                                mentor.cohortIds.length /
                                  mentor.maxCohorts * 100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>

                </td>

                {/* Performance */}
                <td className="px-5 py-5">

                  <div className="flex items-center gap-2">

                    <Star
                      size={15}
                      className="fill-yellow-400 text-yellow-400"
                    />

                    <span className="font-medium text-zinc-200">
                      {mentor.performance.totalReviews > 0
                        ? mentor.performance.averageRating.toFixed(1)
                        : "N/A"}
                    </span>

                    <span className="text-xs text-zinc-500">
                      ({mentor.performance.totalReviews})
                    </span>

                  </div>

                  <p className="mt-2 text-xs text-zinc-400">
                    {mentor.performance.totalSessions} sessions
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {mentor.performance.totalStudents} students
                  </p>

                </td>

                {/* Weekly Availability */}
                <td className="px-5 py-5">

                  <p className="whitespace-nowrap font-medium text-zinc-200">
                    {getWeeklyAvailabilityHours(mentor)} hrs/week
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {mentor.availability.filter(
                      (slot) => slot.enabled
                    ).length} time slots
                  </p>

                </td>

                {/* Actions */}
                <td className="px-5 py-5">

                  <div className="flex items-center gap-1">

                    <button
                      type="button"
                      title="View mentor"
                      aria-label={`View ${mentor.fullName}`}
                      onClick={() => onView(mentor)}
                      className={actionClass}
                    >
                      <Eye size={17} />
                    </button>

                    {canManage && (
                      <>
                        <button
                          type="button"
                          title="Edit mentor"
                          aria-label={`Edit ${mentor.fullName}`}
                          onClick={() => onEdit(mentor)}
                          className={actionClass}
                        >
                          <Pencil size={17} />
                        </button>

                        {mentor.status === "PENDING" && (
                          <button
                            type="button"
                            title="Approve mentor"
                            aria-label={`Approve ${mentor.fullName}`}
                            onClick={() =>
                              onAction(mentor, "APPROVE")
                            }
                            className={`${actionClass} hover:text-emerald-400`}
                          >
                            <UserCheck size={17} />
                          </button>
                        )}

                        {mentor.status === "ACTIVE" && (
                          <button
                            type="button"
                            title="Suspend mentor"
                            aria-label={`Suspend ${mentor.fullName}`}
                            onClick={() =>
                              onAction(mentor, "SUSPEND")
                            }
                            className={`${actionClass} hover:text-amber-400`}
                          >
                            <ShieldAlert size={17} />
                          </button>
                        )}

                        {(mentor.status === "SUSPENDED" ||
                          mentor.status === "INACTIVE") && (
                          <button
                            type="button"
                            title="Activate mentor"
                            aria-label={`Activate ${mentor.fullName}`}
                            onClick={() =>
                              onAction(mentor, "ACTIVATE")
                            }
                            className={`${actionClass} hover:text-emerald-400`}
                          >
                            <RotateCcw size={17} />
                          </button>
                        )}

                        <button
                          type="button"
                          title="Delete mentor"
                          aria-label={`Delete ${mentor.fullName}`}
                          onClick={() =>
                            onAction(mentor, "DELETE")
                          }
                          className={`${actionClass} hover:text-red-400`}
                        >
                          <Trash2 size={17} />
                        </button>
                      </>
                    )}

                  </div>

                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </section>
  )
}
