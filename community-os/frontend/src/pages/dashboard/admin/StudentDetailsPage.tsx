
import { useLocation, useNavigate, useParams } from "react-router-dom"

import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  GraduationCap,
  Building2,
  CalendarDays,
  Code2,
  GitFork,
  Flame,
  Trophy,
  Target,
  BookOpen,
  ClipboardCheck,
  Users,
  ExternalLink,
  Link2,
  Activity,
  TrendingUp,
  ShieldCheck,
  Info,
} from "lucide-react"

import { useStudentStore } from "@/stores/student.store"
import { useCohortStore } from "@/stores/cohort.store"

import {
  getStudentInitials,
  formatStudentDate,
} from "@/features/students/services/student.service"

import type {
  CodingPlatform,
  StudentStatus,
} from "@/features/students/types/student.types"

const platforms: {
  id: CodingPlatform
  name: string
  color: string
}[] = [
  {
    id: "GITHUB",
    name: "GitHub",
    color: "text-zinc-200",
  },
  {
    id: "LEETCODE",
    name: "LeetCode",
    color: "text-amber-400",
  },
  {
    id: "CODEFORCES",
    name: "Codeforces",
    color: "text-blue-400",
  },
  {
    id: "CODECHEF",
    name: "CodeChef",
    color: "text-orange-400",
  },
  {
    id: "HACKERRANK",
    name: "HackerRank",
    color: "text-emerald-400",
  },
  {
    id: "GEEKSFORGEEKS",
    name: "GeeksforGeeks",
    color: "text-green-400",
  },
  {
    id: "LINKEDIN",
    name: "LinkedIn",
    color: "text-sky-400",
  },
]

const statusStyles: Record<StudentStatus, string> = {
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

function safeProfileUrl(value?: string) {
  if (!value) return undefined

  try {
    const url = new URL(value)

    return url.protocol === "https:"
      ? url.href
      : undefined
  } catch {
    return undefined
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
    ? Math.min(100, Math.max(0, value))
    : 0

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-zinc-400">
          {label}
        </span>

        <span className="text-sm font-semibold text-white">
          {Math.round(percentage)}%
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

export default function StudentDetailsPage() {
  const { studentId } = useParams<{
    studentId: string
  }>()

  const navigate = useNavigate()
  const location = useLocation()

  const isDevPreview =
    import.meta.env.DEV &&
    location.pathname.startsWith("/dev/")

  const basePath = isDevPreview
    ? "/dev/admin/students"
    : "/dashboard/admin/students"

  const student = useStudentStore((state) =>
    state.students.find(
      (item) => item.id === studentId
    )
  )

  const cohorts = useCohortStore(
    (state) => state.cohorts
  )

  // Student Not Found
  if (!student) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">

        <div className="mb-5 rounded-full bg-zinc-800 p-6">
          <UserRound
            size={40}
            className="text-zinc-500"
          />
        </div>

        <h1 className="text-2xl font-bold text-white">
          Student Not Found
        </h1>

        <p className="mt-3 text-sm text-zinc-400">
          This student may have been removed or does not exist.
        </p>

        <button
          type="button"
          onClick={() => navigate(basePath)}
          className="mt-6 flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-500"
        >
          <ArrowLeft size={17} />
          Back to Students
        </button>

      </div>
    )
  }

  const performance = student.performance

  const enrolledCohorts = cohorts.filter(
    (cohort) => student.cohortIds.includes(cohort.id)
  )

  const assignmentProgress =
    performance.totalAssignments > 0
      ? (
          performance.assignmentsCompleted /
          performance.totalAssignments
        ) * 100
      : 0

  const connectedPlatforms =
    student.codingProfiles.filter(
      (profile) => profile.connected
    ).length

  const performanceCards = [
    {
      title: "Problems Solved",
      value: performance.problemsSolved,
      icon: Code2,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
    },
    {
  title: "GitHub Contributions",
  value: performance.githubContributions,
  icon: GitFork,
  color: "text-zinc-200",
  background: "bg-zinc-800",
},
    {
      title: "Current Streak",
      value: `${performance.currentStreak} days`,
      icon: Flame,
      color: "text-orange-400",
      background: "bg-orange-500/10",
    },
    {
      title: "Longest Streak",
      value: `${performance.longestStreak} days`,
      icon: Activity,
      color: "text-amber-400",
      background: "bg-amber-500/10",
    },
    {
      title: "Leaderboard Rank",
      value:
        performance.leaderboardRank !== null
          ? `#${performance.leaderboardRank}`
          : "Unranked",
      icon: Trophy,
      color: "text-yellow-400",
      background: "bg-yellow-500/10",
    },
    {
      title: "Total Points",
      value: performance.totalPoints.toLocaleString(),
      icon: Target,
      color: "text-violet-400",
      background: "bg-violet-500/10",
    },
  ]

  const personalInformation = [
    {
      label: "Email Address",
      value: student.email,
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: student.phone || "Not provided",
      icon: Phone,
    },
    {
      label: "College / University",
      value: student.college,
      icon: Building2,
    },
    {
      label: "Department",
      value: student.department,
      icon: GraduationCap,
    },
    {
      label: "Graduation Year",
      value: student.graduationYear,
      icon: CalendarDays,
    },
    {
      label: "Joined On",
      value: formatStudentDate(student.joinedAt),
      icon: CalendarDays,
    },
  ]

  return (
    <div className="space-y-6">

      {/* Navigation */}
      <button
        type="button"
        onClick={() => navigate(basePath)}
        className="flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
      >
        <ArrowLeft size={18} />
        Back to Students
      </button>

      {/* Profile Header */}
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">

        <div className="h-28 bg-gradient-to-r from-indigo-950 via-violet-950 to-zinc-900" />

        <div className="px-6 pb-6">

          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">

            <div className="flex size-24 items-center justify-center rounded-2xl border-4 border-zinc-900 bg-indigo-600 text-3xl font-bold text-white shadow-xl">
              {getStudentInitials(student.fullName)}
            </div>

            <span
              className={`rounded-full border px-4 py-2 text-xs font-semibold ${statusStyles[student.status]}`}
            >
              {student.status}
            </span>

          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
            {student.fullName}
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            {student.department} · Class of{" "}
            {student.graduationYear}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-zinc-500">

            <span className="flex items-center gap-2">
              <Building2 size={15} />
              {student.college}
            </span>

            <span className="flex items-center gap-2">
              <CalendarDays size={15} />
              Joined {formatStudentDate(student.joinedAt)}
            </span>

            <span className="flex items-center gap-2">
              <ShieldCheck size={15} />
              Student Account
            </span>

          </div>

        </div>
      </section>

      {/* Development Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

        <Info
          size={18}
          className="shrink-0 text-amber-400"
        />

        <p className="text-xs leading-relaxed text-zinc-400">
          This profile currently displays development data.
          Coding statistics, account permissions and platform
          synchronization are not connected to live APIs.
        </p>

      </div>

      {/* Performance Overview */}
      <section className="space-y-4">

        <div className="flex items-center gap-2">
          <TrendingUp
            size={20}
            className="text-indigo-400"
          />

          <h2 className="text-lg font-semibold text-white">
            Performance Overview
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">

          {performanceCards.map((card) => (
            <div
              key={card.title}
              className={panelClass}
            >

              <div className="flex items-center justify-between gap-3">

                <p className="text-xs font-medium text-zinc-400">
                  {card.title}
                </p>

                <div
                  className={`rounded-lg p-3 ${card.background}`}
                >
                  <card.icon
                    size={20}
                    className={card.color}
                  />
                </div>

              </div>

              <p className="mt-4 text-2xl font-bold text-white">
                {card.value}
              </p>

            </div>
          ))}

        </div>
      </section>

      {/* Information and Learning Progress */}
      <div className="grid gap-5 xl:grid-cols-2">

        {/* Personal Information */}
        <section className={panelClass}>

          <div className="mb-6 flex items-center gap-3">
            <UserRound
              size={20}
              className="text-indigo-400"
            />

            <h2 className="text-lg font-semibold text-white">
              Personal Information
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">

            {personalInformation.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-3"
              >

                <div className="rounded-lg bg-zinc-800 p-2.5">
                  <item.icon
                    size={17}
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

        {/* Learning Progress */}
        <section className={panelClass}>

          <div className="mb-6 flex items-center gap-3">
            <BookOpen
              size={20}
              className="text-indigo-400"
            />

            <h2 className="text-lg font-semibold text-white">
              Learning Progress
            </h2>
          </div>

          <div className="space-y-6">

            <ProgressBar
              label="Overall Course Progress"
              value={performance.courseProgress}
            />

            <ProgressBar
              label="Assignment Completion"
              value={assignmentProgress}
              color="bg-emerald-500"
            />

            <ProgressBar
              label="Session Attendance"
              value={performance.attendancePercentage}
              color="bg-violet-500"
            />

          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">

            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">

              <ClipboardCheck
                size={19}
                className="mb-3 text-emerald-400"
              />

              <p className="text-xl font-bold text-white">
                {performance.assignmentsCompleted}/
                {performance.totalAssignments}
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Assignments Completed
              </p>

            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">

              <CalendarDays
                size={19}
                className="mb-3 text-violet-400"
              />

              <p className="text-xl font-bold text-white">
                {performance.sessionsAttended}/
                {performance.totalSessions}
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Sessions Attended
              </p>

            </div>

          </div>
        </section>

      </div>

      {/* Coding Platforms */}
      <section className={panelClass}>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-3">
            <Link2
              size={21}
              className="text-indigo-400"
            />

            <div>
              <h2 className="text-lg font-semibold text-white">
                Connected Coding Profiles
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Unified developer identity across platforms.
              </p>
            </div>
          </div>

          <span className="rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-400">
            {connectedPlatforms} / {platforms.length} connected
          </span>

        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {platforms.map((platform) => {
            const profile = student.codingProfiles.find(
              (item) => item.platform === platform.id
            )

            const connected = Boolean(profile?.connected)

            const profileUrl = safeProfileUrl(
              profile?.profileUrl
            )

            return (
              <div
                key={platform.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 transition hover:border-indigo-500/30"
              >

                <div className="flex items-center justify-between gap-3">

                  <div className="flex items-center gap-3">

                    <div className="rounded-lg bg-zinc-800 p-3">
                      <Code2
                        size={20}
                        className={platform.color}
                      />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {platform.name}
                      </h3>

                      <p className="mt-1 text-xs text-zinc-500">
                        {profile?.username || "No profile linked"}
                      </p>
                    </div>

                  </div>

                  <span
                    className={`size-2 rounded-full ${
                      connected
                        ? "bg-emerald-400"
                        : "bg-zinc-600"
                    }`}
                  />

                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3">

                  <span
                    className={`text-xs ${
                      connected
                        ? "text-emerald-400"
                        : "text-zinc-500"
                    }`}
                  >
                    {connected
                      ? "Connected"
                      : "Not Connected"}
                  </span>

                  {connected && profileUrl ? (
                    <a
                      href={profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
                    >
                      View Profile
                      <ExternalLink size={13} />
                    </a>
                  ) : (
                    <span className="text-xs text-zinc-600">
                      Integration pending
                    </span>
                  )}

                </div>

                {profile?.lastSyncedAt && (
                  <p className="mt-3 text-xs text-zinc-500">
                    Last synced:{" "}
                    {formatStudentDate(profile.lastSyncedAt)}
                  </p>
                )}

              </div>
            )
          })}

        </div>
      </section>

      {/* Enrolled Cohorts */}
      <section className={panelClass}>

        <div className="mb-6 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <Users
              size={21}
              className="text-indigo-400"
            />

            <h2 className="text-lg font-semibold text-white">
              Enrolled Cohorts
            </h2>

          </div>

          <span className="text-sm text-zinc-500">
            {enrolledCohorts.length} cohorts
          </span>

        </div>

        {enrolledCohorts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 py-12 text-center">

            <Users
              size={32}
              className="mx-auto mb-4 text-zinc-600"
            />

            <h3 className="text-sm font-medium text-zinc-300">
              No Cohort Enrollment
            </h3>

            <p className="mt-2 text-xs text-zinc-500">
              This student has not been assigned to an available cohort.
            </p>

          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {enrolledCohorts.map((cohort) => (
              <div
                key={cohort.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5"
              >

                <div className="flex items-center justify-between gap-3">

                  <BookOpen
                    size={22}
                    className="text-indigo-400"
                  />

                  <span className="rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-400">
                    {cohort.status}
                  </span>

                </div>

                <h3 className="mt-4 font-semibold text-white">
                  {cohort.name}
                </h3>

                <p className="mt-2 text-xs text-zinc-500">
                  {cohort.category} · {cohort.level}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `${
                        isDevPreview
                          ? "/dev/admin/cohorts"
                          : "/dashboard/admin/cohorts"
                      }/${cohort.id}`
                    )
                  }
                  className="mt-5 flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300"
                >
                  View Cohort
                  <ExternalLink size={14} />
                </button>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* Account Metadata */}
      <section className={panelClass}>

        <h2 className="mb-5 text-lg font-semibold text-white">
          Account Information
        </h2>

        <div className="grid gap-5 sm:grid-cols-3">

          <div>
            <p className="text-xs text-zinc-500">
              Student ID
            </p>

            <p className="mt-2 break-all font-mono text-xs text-zinc-300">
              {student.id}
            </p>
          </div>

          <div>
            <p className="text-xs text-zinc-500">
              Last Updated
            </p>

            <p className="mt-2 text-sm text-zinc-300">
              {formatStudentDate(student.updatedAt)}
            </p>
          </div>

          <div>
            <p className="text-xs text-zinc-500">
              Last Active
            </p>

            <p className="mt-2 text-sm text-zinc-300">
              {student.lastActiveAt
                ? formatStudentDate(student.lastActiveAt)
                : "Not available"}
            </p>
          </div>

        </div>
      </section>

    </div>
  )
}
