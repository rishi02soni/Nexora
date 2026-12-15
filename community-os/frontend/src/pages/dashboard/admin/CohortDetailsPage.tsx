
import { useState } from "react"

import {
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom"

import {
  ArrowLeft,
  Users,
  CalendarDays,
  GraduationCap,
  Copy,
  Check,
  Layers,
  Activity,
  UserRound,
  AlertCircle,
} from "lucide-react"

import { useCohortStore } from "@/stores/cohort.store"
import { useMentorStore } from "@/stores/mentor.store"

import {
  getMentorInitials,
} from "@/features/mentors/services/mentor.service"

import type {
  MentorStatus,
} from "@/features/mentors/types/mentor.types"

const statusStyles: Record<MentorStatus, string> = {
  ACTIVE:
    "bg-emerald-500/10 text-emerald-400",

  PENDING:
    "bg-amber-500/10 text-amber-400",

  SUSPENDED:
    "bg-red-500/10 text-red-400",

  INACTIVE:
    "bg-zinc-800 text-zinc-400",
}

export default function CohortDetailsPage() {
  const { cohortId } = useParams()

  const navigate = useNavigate()
  const location = useLocation()

  const [copyMessage, setCopyMessage] =
    useState("")

  const cohort = useCohortStore((state) =>
    state.cohorts.find(
      (item) => item.id === cohortId
    )
  )

  const allMentors = useMentorStore(
    (state) => state.mentors
  )

  const isDevPreview =
    import.meta.env.DEV &&
    location.pathname.startsWith("/dev/")

  const basePath = isDevPreview
    ? "/dev/admin/cohorts"
    : "/dashboard/admin/cohorts"

  // Cohort Not Found
  if (!cohort) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">

        <Layers
          size={45}
          className="text-zinc-600"
        />

        <h1 className="text-xl font-bold text-white">
          Cohort not found
        </h1>

        <button
          type="button"
          onClick={() => navigate(basePath)}
          className="text-sm text-indigo-400"
        >
          Back to Cohorts
        </button>

      </div>
    )
  }

  // Live Mentor Records
  const mentors = allMentors.filter(
    (mentor) =>
      cohort.mentorIds.includes(mentor.id)
  )

  const missingMentorIds = cohort.mentorIds.filter(
    (id) =>
      !allMentors.some(
        (mentor) => mentor.id === id
      )
  )

  const progress = Math.min(
    100,
    Math.max(0, cohort.progress)
  )

  const stats = [
    {
      title: "Enrolled Students",
      value: cohort.enrolledStudents,
      icon: Users,
    },
    {
      title: "Student Capacity",
      value: cohort.capacity,
      icon: GraduationCap,
    },
    {
      title: "Assigned Mentors",
      value: cohort.mentorIds.length,
      icon: UserRound,
    },
    {
      title: "Course Progress",
      value: `${progress}%`,
      icon: Activity,
    },
  ]

  async function copyInvitationCode(
    code: string
  ) {
    try {
      await navigator.clipboard.writeText(code)

      setCopyMessage("Copied!")
    } catch {
      setCopyMessage(
        "Unable to copy. Copy the code manually."
      )
    }
  }

  return (
    <div className="space-y-8">

      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigate(basePath)}
        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
      >
        <ArrowLeft size={18} />
        Back to Cohorts
      </button>

      {/* Cohort Header */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">

        <div className="flex flex-wrap items-start justify-between gap-4">

          <div>

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-500/10">

              <Layers
                size={28}
                className="text-indigo-400"
              />

            </div>

            <h1 className="text-3xl font-bold text-white">
              {cohort.name}
            </h1>

            <p className="mt-2 text-sm text-indigo-400">
              {cohort.category}
            </p>

          </div>

          <span className="rounded-full bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-400">
            {cohort.status}
          </span>

        </div>

        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-zinc-400">
          {cohort.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-5 text-sm text-zinc-400">

          <span className="flex items-center gap-2">

            <CalendarDays size={17} />

            {cohort.startDate} — {cohort.endDate}

          </span>

          <span className="flex items-center gap-2">

            <GraduationCap size={17} />

            {cohort.level}

          </span>

        </div>

      </section>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => (
          <article
            key={stat.title}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5"
          >

            <div className="flex items-center justify-between gap-3">

              <p className="text-sm text-zinc-400">
                {stat.title}
              </p>

              <stat.icon
                size={21}
                className="text-indigo-400"
              />

            </div>

            <p className="mt-4 text-3xl font-bold text-white">
              {stat.value}
            </p>

          </article>
        ))}

      </div>

      {/* Learning Progress */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">

        <h2 className="text-lg font-semibold text-white">
          Learning Progress
        </h2>

        <div className="mt-5 flex justify-between text-sm">

          <span className="text-zinc-400">
            Overall completion
          </span>

          <span className="text-indigo-400">
            {progress}%
          </span>

        </div>

        <div
          role="progressbar"
          aria-label="Learning progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-3 h-3 overflow-hidden rounded-full bg-zinc-800"
        >

          <div
            className="h-full rounded-full bg-indigo-500"
            style={{
              width: `${progress}%`,
            }}
          />

        </div>

      </section>

      <div className="grid gap-6 xl:grid-cols-2">

        {/* Live Assigned Mentors */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-lg font-semibold text-white">
              Assigned Mentors
            </h2>

            <span className="rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-400">
              {cohort.mentorIds.length} assigned
            </span>

          </div>

          <div className="mt-5 space-y-3">

            {cohort.mentorIds.length === 0 && (
              <div className="rounded-xl border border-dashed border-zinc-800 p-6 text-center">

                <UserRound
                  size={30}
                  className="mx-auto mb-3 text-zinc-600"
                />

                <p className="text-sm text-zinc-500">
                  No mentors assigned yet.
                </p>

              </div>
            )}

            {mentors.map((mentor) => (
              <div
                key={mentor.id}
                className="flex items-start gap-4 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4"
              >

                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 font-semibold text-indigo-400">

                  {getMentorInitials(
                    mentor.fullName
                  )}

                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">

                    <p className="text-sm font-semibold text-white">
                      {mentor.fullName}
                    </p>

                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-semibold ${statusStyles[mentor.status]}`}
                    >
                      {mentor.status}
                    </span>

                  </div>

                  <p className="mt-1 text-xs text-indigo-400">
                    {mentor.specialization}
                  </p>

                  <p className="mt-2 text-xs text-zinc-400">
                    {mentor.designation} at {mentor.company}
                  </p>

                  <p className="mt-1 break-all text-xs text-zinc-500">
                    {mentor.email}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">

                    <span className="rounded-md border border-zinc-800 px-2 py-1 text-[10px] text-zinc-400">
                      {mentor.experienceYears} years experience
                    </span>

                    <span className="rounded-md border border-zinc-800 px-2 py-1 text-[10px] text-zinc-400">
                      {mentor.performance.totalReviews > 0
                        ? `${mentor.performance.averageRating.toFixed(1)}/5 rating`
                        : "Not rated"}
                    </span>

                  </div>

                  {mentor.status !== "ACTIVE" && (
                    <p className="mt-3 text-xs text-amber-400">
                      This assigned mentor is currently not active.
                    </p>
                  )}

                </div>

              </div>
            ))}

            {/* Missing Mentor Records */}
            {missingMentorIds.map((id) => (
              <div
                key={id}
                className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4"
              >

                <AlertCircle
                  size={18}
                  className="shrink-0 text-amber-400"
                />

                <div>

                  <p className="text-sm text-amber-400">
                    Mentor record unavailable
                  </p>

                  <p className="mt-1 break-all text-xs text-zinc-500">
                    {id}
                  </p>

                  <p className="mt-2 text-xs text-zinc-400">
                    Review this assignment from the cohort edit form.
                  </p>

                </div>

              </div>
            ))}

          </div>

        </section>

        {/* Invitation Code */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">

          <h2 className="text-lg font-semibold text-white">
            Cohort Invitation
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            Invitation code for this cohort.
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-dashed border-indigo-500/40 bg-indigo-500/5 p-4">

            <code className="break-all text-lg font-bold tracking-wider text-indigo-400">
              {cohort.invitationCode}
            </code>

            <button
              type="button"
              aria-label="Copy invitation code"
              onClick={() =>
                void copyInvitationCode(
                  cohort.invitationCode
                )
              }
              className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400 hover:bg-indigo-500/20"
            >

              {copyMessage === "Copied!" ? (
                <Check size={20} />
              ) : (
                <Copy size={20} />
              )}

            </button>

          </div>

          {copyMessage && (
            <p
              role="status"
              className="mt-2 text-xs text-zinc-400"
            >
              {copyMessage}
            </p>
          )}

          <p className="mt-4 text-xs text-amber-400">
            Preview code only. Student enrollment API is pending.
          </p>

        </section>

      </div>

      {/* Development Notice */}
      <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-xs leading-relaxed text-zinc-400">

        {isDevPreview
          ? "Assigned mentor information is synchronized with the local Mentor Store. Performance metrics use development data. Secure backend integration is pending."
          : "Secure cohort and mentor APIs are not connected."}

      </div>

    </div>
  )
}
