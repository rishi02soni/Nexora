
import { useState } from "react"
import {
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom"

import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  Briefcase,
  Building2,
  CalendarDays,
  Users,
  Star,
  Clock,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Globe,
  ExternalLink,
  Pencil,
  Layers,
  GitFork,
  Link2,
  ShieldCheck,
} from "lucide-react"

import { useMentorStore } from "@/stores/mentor.store"
import { useCohortStore } from "@/stores/cohort.store"

import MentorAvailability from "@/features/mentors/components/MentorAvailability"
import MentorForm from "@/features/mentors/components/MentorForm"

import {
  getMentorInitials,
  formatMentorDate,
  formatMentorLabel,
} from "@/features/mentors/services/mentor.service"

import type {
  MentorFormData,
} from "@/features/mentors/schemas/mentor.schema"

import type {
  MentorStatus,
} from "@/features/mentors/types/mentor.types"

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

const panelClass =
  "rounded-xl border border-zinc-800 bg-zinc-900/60 p-5"

function safeProfileUrl(value?: string): string | null {
  if (!value) return null

  try {
    const url = new URL(value)

    return url.protocol === "https:"
      ? url.href
      : null
  } catch {
    return null
  }
}

function ProgressBar({
  label,
  value,
  color = "bg-indigo-500",
}: {
  label: string
  value: number
  color?: string
}) {
  const percentage = Number.isFinite(value)
    ? Math.max(0, Math.min(100, value))
    : 0

  return (
    <div className="space-y-2">

      <div className="flex items-center justify-between gap-3">

        <span className="text-sm text-zinc-400">
          {label}
        </span>

        <span className="text-sm font-semibold text-white">
          {percentage.toFixed(0)}%
        </span>

      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className="h-2 overflow-hidden rounded-full bg-zinc-800"
      >
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

    </div>
  )
}

export default function MentorDetailsPage() {
  const { mentorId } = useParams<{
    mentorId: string
  }>()

  const navigate = useNavigate()
  const location = useLocation()

  const isDevPreview =
    import.meta.env.DEV &&
    location.pathname.startsWith("/dev/")

  const basePath = isDevPreview
    ? "/dev/admin"
    : "/dashboard/admin"

  const mentor = useMentorStore(
    (state) =>
      state.mentors.find(
        (item) => item.id === mentorId
      )
  )

  const updateMentor = useMentorStore(
    (state) => state.updateMentor
  )

  const updateAvailability = useMentorStore(
    (state) => state.updateAvailability
  )

  const cohorts = useCohortStore(
    (state) => state.cohorts
  )

  const [editOpen, setEditOpen] =
    useState(false)

  const [notification, setNotification] =
    useState("")

  // Mentor Not Found
  if (!mentor) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">

        <div className="rounded-2xl bg-zinc-900 p-5">
          <UserRound
            size={40}
            className="text-zinc-500"
          />
        </div>

        <h1 className="mt-5 text-2xl font-semibold text-white">
          Mentor Not Found
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          The requested mentor does not exist or is unavailable.
        </p>

        <button
          type="button"
          onClick={() =>
            navigate(`${basePath}/mentors`)
          }
          className="mt-6 flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm text-white hover:bg-indigo-500"
        >
          <ArrowLeft size={17} />
          Back to Mentors
        </button>

      </div>
    )
  }

  const performance = mentor.performance

  // Existing cohort relationships
  const assignedCohorts = cohorts.filter(
    (cohort) =>
      mentor.cohortIds.includes(cohort.id)
  )

  const sessionCompletionRate =
    performance.totalSessions > 0
      ? performance.completedSessions /
        performance.totalSessions * 100
      : 0

  const assignmentReviewRate =
    performance.totalAssignments > 0
      ? performance.reviewedAssignments /
        performance.totalAssignments * 100
      : 0

  const performanceCards = [
    {
      title: "Total Students",
      value: performance.totalStudents,
      description: "Students mentored",
      icon: Users,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
    },
    {
      title: "Active Students",
      value: performance.activeStudents,
      description: "Currently mentoring",
      icon: GraduationCap,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
    {
      title: "Total Sessions",
      value: performance.totalSessions,
      description: "All recorded sessions",
      icon: CalendarDays,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Average Rating",
      value: performance.totalReviews > 0
        ? `${performance.averageRating.toFixed(1)}/5`
        : "N/A",
      description: `${performance.totalReviews} student reviews`,
      icon: Star,
      color: "text-yellow-400",
      background: "bg-yellow-500/10",
    },
    {
      title: "Mentoring Hours",
      value: performance.mentoringHours,
      description: "Total mentoring time",
      icon: Clock,
      color: "text-violet-400",
      background: "bg-violet-500/10",
    },
    {
      title: "Reviewed Assignments",
      value: performance.reviewedAssignments,
      description: "Assignments evaluated",
      icon: BookOpen,
      color: "text-cyan-400",
      background: "bg-cyan-500/10",
    },
  ]

  const personalInformation = [
    {
      label: "Email Address",
      value: mentor.email,
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: mentor.phone || "Not provided",
      icon: Phone,
    },
    {
      label: "Company",
      value: mentor.company,
      icon: Building2,
    },
    {
      label: "Designation",
      value: mentor.designation,
      icon: Briefcase,
    },
    {
      label: "Professional Experience",
      value: `${mentor.experienceYears} years`,
      icon: Clock,
    },
    {
      label: "Timezone",
      value: mentor.timezone,
      icon: Globe,
    },
  ]

  const socialProfiles = [
    {
      name: "GitHub",
      url: safeProfileUrl(
        mentor.socialProfiles.github
      ),
      icon: GitFork,
    },
    {
      name: "LinkedIn",
      url: safeProfileUrl(
        mentor.socialProfiles.linkedin
      ),
      icon: Briefcase,
    },
    {
      name: "Portfolio",
      url: safeProfileUrl(
        mentor.socialProfiles.portfolio
      ),
      icon: Globe,
    },
  ]

  function handleEditSubmit(data: MentorFormData) {
    if (!isDevPreview || !mentor) {
      return {
        success: false as const,
        message: "Mentor API is not connected.",
      }
    }

    const result = updateMentor(
      mentor.id,
      data
    )

    if (result.success) {
      setNotification(result.message)
    }

    return result
  }

  return (
    <div className="space-y-6 pb-8">

      {/* Back Navigation */}
      <button
        type="button"
        onClick={() =>
          navigate(`${basePath}/mentors`)
        }
        className="flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
      >
        <ArrowLeft size={18} />
        Back to Mentors
      </button>

      {/* Success Notification */}
      {notification && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          <CheckCircle2 size={20} />

          <span className="flex-1">
            {notification}
          </span>

          <button
            type="button"
            onClick={() => setNotification("")}
            className="text-xs underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mentor Profile Header */}
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">

        <div className="h-28 bg-gradient-to-r from-indigo-950 via-violet-950 to-zinc-900" />

        <div className="relative px-6 pb-6">

          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">

            <div className="flex size-24 items-center justify-center rounded-2xl border-4 border-zinc-900 bg-indigo-600 text-3xl font-bold text-white shadow-xl">
              {getMentorInitials(mentor.fullName)}
            </div>

            {isDevPreview && (
              <button
                type="button"
                onClick={() => {
                  setNotification("")
                  setEditOpen(true)
                }}
                className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}

          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">

            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              {mentor.fullName}
            </h1>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[mentor.status]}`}
            >
              {mentor.status}
            </span>

          </div>

          <p className="mt-2 text-sm text-zinc-300">
            {mentor.designation} at {mentor.company}
          </p>

          <p className="mt-2 text-sm text-indigo-400">
            {mentor.specialization}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">

            <span className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-400">
              {formatMentorLabel(mentor.level)}
            </span>

            <span className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-400">
              {formatMentorLabel(mentor.mentorType)}
            </span>

            <span className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-400">
              {mentor.experienceYears}+ years experience
            </span>

          </div>

          {mentor.bio && (
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-zinc-400">
              {mentor.bio}
            </p>
          )}

        </div>
      </section>

      {/* Performance Overview */}
      <section>

        <h2 className="mb-4 text-lg font-semibold text-white">
          Performance Overview
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {performanceCards.map((card) => (
            <div
              key={card.title}
              className={panelClass}
            >

              <div className="flex items-center justify-between gap-3">

                <p className="text-sm text-zinc-400">
                  {card.title}
                </p>

                <div className={`rounded-lg p-3 ${card.background}`}>
                  <card.icon
                    size={20}
                    className={card.color}
                  />
                </div>

              </div>

              <p className="mt-4 text-3xl font-bold text-white">
                {card.value}
              </p>

              <p className="mt-2 text-xs text-zinc-500">
                {card.description}
              </p>

            </div>
          ))}

        </div>
      </section>

      {/* Professional Information and Expertise */}
      <div className="grid gap-6 xl:grid-cols-2">

        <section className={panelClass}>

          <h2 className="mb-5 text-lg font-semibold text-white">
            Professional Information
          </h2>

          <div className="space-y-5">

            {personalInformation.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3"
              >

                <div className="rounded-lg bg-zinc-800 p-3">
                  <item.icon
                    size={18}
                    className="text-zinc-400"
                  />
                </div>

                <div className="min-w-0">

                  <p className="text-xs text-zinc-500">
                    {item.label}
                  </p>

                  <p className="mt-1 break-words text-sm font-medium text-zinc-200">
                    {item.value}
                  </p>

                </div>

              </div>
            ))}

          </div>
        </section>

        <section className={panelClass}>

          <h2 className="mb-5 text-lg font-semibold text-white">
            Technical Expertise
          </h2>

          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">

            <p className="text-xs text-zinc-500">
              Primary Specialization
            </p>

            <p className="mt-2 font-semibold text-indigo-400">
              {mentor.specialization}
            </p>

          </div>

          <h3 className="mb-3 mt-6 text-sm font-medium text-zinc-300">
            Technical Skills ({mentor.skills.length})
          </h3>

          <div className="flex flex-wrap gap-2">

            {mentor.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-2 text-xs font-medium text-indigo-300"
              >
                {skill}
              </span>
            ))}

          </div>

          <h3 className="mb-4 mt-7 text-sm font-medium text-zinc-300">
            Mentoring Capacity
          </h3>

          <div className="space-y-5">

            <ProgressBar
              label={`Cohorts (${assignedCohorts.length}/${mentor.maxCohorts})`}
              value={
                mentor.maxCohorts > 0
                  ? assignedCohorts.length /
                    mentor.maxCohorts * 100
                  : 0
              }
            />

            <ProgressBar
              label={`Students (${performance.activeStudents}/${mentor.maxStudents})`}
              value={
                mentor.maxStudents > 0
                  ? performance.activeStudents /
                    mentor.maxStudents * 100
                  : 0
              }
              color="bg-emerald-500"
            />

          </div>

        </section>

      </div>

      {/* Mentoring Analytics */}
      <div className="grid gap-6 xl:grid-cols-2">

        <section className={panelClass}>

          <h2 className="mb-6 text-lg font-semibold text-white">
            Mentoring Performance
          </h2>

          <div className="space-y-6">

            <ProgressBar
              label="Session Completion"
              value={sessionCompletionRate}
              color="bg-indigo-500"
            />

            <ProgressBar
              label="Student Attendance"
              value={performance.attendancePercentage}
              color="bg-emerald-500"
            />

            <ProgressBar
              label="Course Completion"
              value={performance.completionRate}
              color="bg-violet-500"
            />

            <ProgressBar
              label="Assignment Review Rate"
              value={assignmentReviewRate}
              color="bg-blue-500"
            />

          </div>

        </section>

        <section className={panelClass}>

          <h2 className="mb-5 text-lg font-semibold text-white">
            Session Overview
          </h2>

          <div className="grid grid-cols-2 gap-4">

            {[
              {
                title: "Total Sessions",
                value: performance.totalSessions,
                color: "text-white",
              },
              {
                title: "Completed",
                value: performance.completedSessions,
                color: "text-emerald-400",
              },
              {
                title: "Upcoming",
                value: performance.upcomingSessions,
                color: "text-blue-400",
              },
              {
                title: "Cancelled",
                value: performance.cancelledSessions,
                color: "text-red-400",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
              >

                <p className="text-xs text-zinc-500">
                  {item.title}
                </p>

                <p className={`mt-3 text-2xl font-bold ${item.color}`}>
                  {item.value}
                </p>

              </div>
            ))}

          </div>
        </section>

      </div>

      {/* Assigned Cohorts */}
      <section className={panelClass}>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-3">

            <Layers
              size={21}
              className="text-indigo-400"
            />

            <h2 className="text-lg font-semibold text-white">
              Assigned Cohorts
            </h2>

          </div>

          <span className="text-xs text-zinc-400">
            {assignedCohorts.length} / {mentor.maxCohorts} assigned
          </span>

        </div>

        {assignedCohorts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 py-10 text-center">

            <Layers
              size={32}
              className="mx-auto mb-3 text-zinc-600"
            />

            <p className="text-sm text-zinc-400">
              No synchronized cohort assignments.
            </p>

            <p className="mt-2 text-xs text-zinc-600">
              Mentor and cohort synchronization is pending.
            </p>

          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">

            {assignedCohorts.map((cohort) => (
              <button
                key={cohort.id}
                type="button"
                onClick={() =>
                  navigate(
                    `${basePath}/cohorts/${cohort.id}`
                  )
                }
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-left transition hover:border-indigo-500/50"
              >

                <div className="flex items-center justify-between gap-3">

                  <h3 className="font-medium text-white">
                    {cohort.name}
                  </h3>

                  <ExternalLink
                    size={15}
                    className="shrink-0 text-zinc-500"
                  />

                </div>

                <p className="mt-2 text-xs text-zinc-500">
                  {cohort.category}
                </p>

                <p className="mt-3 text-xs text-indigo-400">
                  {cohort.enrolledStudents} enrolled students
                </p>

              </button>
            ))}

          </div>
        )}

      </section>

      {/* Social Profiles */}
      <section className={panelClass}>

        <div className="mb-5 flex items-center gap-3">

          <Link2
            size={21}
            className="text-indigo-400"
          />

          <h2 className="text-lg font-semibold text-white">
            Developer & Social Profiles
          </h2>

        </div>

        <div className="grid gap-4 md:grid-cols-3">

          {socialProfiles.map((profile) => (
            <div
              key={profile.name}
              className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
            >

              <div className="flex items-center gap-3">

                <profile.icon
                  size={21}
                  className="text-indigo-400"
                />

                <p className="font-medium text-white">
                  {profile.name}
                </p>

              </div>

              {profile.url ? (
                <a
                  href={profile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex items-center gap-2 text-xs text-indigo-400 hover:underline"
                >
                  View Profile
                  <ExternalLink size={13} />
                </a>
              ) : (
                <p className="mt-4 text-xs text-zinc-500">
                  Not configured
                </p>
              )}

            </div>
          ))}

        </div>
      </section>

      {/* Weekly Availability Manager */}
      <MentorAvailability
        mentor={mentor}
        canManage={isDevPreview}
        onSave={(availability) => {
          if (!isDevPreview) {
            return {
              success: false,
              message: "Mentor API is not connected.",
            }
          }

          return updateAvailability(
            mentor.id,
            availability
          )
        }}
      />

      {/* Account Metadata */}
      <section className={panelClass}>

        <div className="mb-5 flex items-center gap-3">

          <ShieldCheck
            size={21}
            className="text-indigo-400"
          />

          <h2 className="text-lg font-semibold text-white">
            Account Information
          </h2>

        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {[
            {
              label: "Mentor ID",
              value: mentor.id,
            },
            {
              label: "Account Status",
              value: mentor.status,
            },
            {
              label: "Joined On",
              value: formatMentorDate(
                mentor.joinedAt
              ),
            },
            {
              label: "Approved On",
              value: mentor.approvedAt
                ? formatMentorDate(
                    mentor.approvedAt
                  )
                : "Not approved",
            },
            {
              label: "Last Updated",
              value: formatMentorDate(
                mentor.updatedAt
              ),
            },
            {
              label: "Last Active",
              value: mentor.lastActiveAt
                ? formatMentorDate(
                    mentor.lastActiveAt
                  )
                : "Not available",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-4"
            >

              <p className="text-xs text-zinc-500">
                {item.label}
              </p>

              <p className="mt-2 break-all text-sm font-medium text-zinc-200">
                {item.value}
              </p>

            </div>
          ))}

        </div>

      </section>

      {/* Development Notice */}
      <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-xs leading-relaxed text-zinc-400">

        {isDevPreview
          ? "This mentor profile uses local development records. Performance metrics are mock values. Profile and availability changes are saved in browser storage. Cohort synchronization and backend integration are pending."
          : "Secure mentor profile APIs and database integration are pending."}

      </div>

      {/* Edit Mentor Dialog */}
      <MentorForm
        open={editOpen}
        mentor={mentor}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
      />

    </div>
  )
}
