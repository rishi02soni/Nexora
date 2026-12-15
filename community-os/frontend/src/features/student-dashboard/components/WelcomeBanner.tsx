
import {
  CalendarDays,
  Flame,
  Trophy,
  GraduationCap,
  Sparkles,
  Code2,
  ArrowUpRight,
} from "lucide-react"

import type {
  Student,
} from "@/features/students/types/student.types"

import type {
  DashboardOverview,
} from "../types/dashboard.types"

import {
  getGreeting,
  getStudentFirstName,
  getDashboardInitials,
  getSafeExternalUrl,
  clampPercentage,
} from "../services/dashboard.service"

interface WelcomeBannerProps {
  student: Student
  overview: DashboardOverview
  isPreview?: boolean
}

export default function WelcomeBanner({
  student,
  overview,
  isPreview = false,
}: WelcomeBannerProps) {
  const greeting = getGreeting()

  const firstName = getStudentFirstName(
    student.fullName
  )

  const avatarUrl = getSafeExternalUrl(
    student.avatarUrl
  )

  const progress = clampPercentage(
    overview.courseProgress
  )

  const today = new Intl.DateTimeFormat(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  ).format(new Date())

  return (
    <section
      className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/80 via-zinc-950 to-zinc-950 p-6 md:p-8"
    >
      {/* Background Decoration */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-indigo-600/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl"
      />

      <Code2
        aria-hidden="true"
        size={160}
        strokeWidth={0.6}
        className="pointer-events-none absolute right-10 top-10 hidden rotate-12 text-indigo-400/5 xl:block"
      />

      <div className="relative z-10">

        {/* Workspace Header */}

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-2">

            <span className="flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300">
              <Sparkles size={13} />
              Student Workspace
            </span>

            {isPreview && (
              <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-400">
                Demo Preview
              </span>
            )}

          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <CalendarDays size={15} />
            {today}
          </div>

        </div>

        {/* Student Information */}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-start gap-4">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-indigo-400/20 bg-indigo-500/15 text-xl font-bold text-indigo-300">

              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={`${student.fullName}'s avatar`}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                getDashboardInitials(
                  student.fullName
                )
              )}

            </div>

            <div className="min-w-0">

              <p className="mb-1 text-sm font-medium text-indigo-300">
                {greeting}
              </p>

              <h1 className="wrap-break-word text-2xl font-bold tracking-tight text-white md:text-4xl">
                Welcome back, {firstName}!
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
                Every problem you solve and every skill
                you learn brings you one step closer
                to becoming a better developer.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-400">

                <GraduationCap size={16} />

                <span>{student.college}</span>

                <span className="text-zinc-600">
                  |
                </span>

                <span>
                  Class of {student.graduationYear}
                </span>

              </div>

            </div>

          </div>

          {/* Quick Highlights */}

          <div className="grid shrink-0 grid-cols-2 gap-3">

            <div className="min-w-32 rounded-xl border border-orange-500/15 bg-orange-500/5 p-4">

              <Flame
                size={23}
                className="mb-3 text-orange-400"
              />

              <p className="text-2xl font-bold text-white">
                {overview.currentStreak}
                <span className="ml-1 text-sm font-normal text-zinc-400">
                  days
                </span>
              </p>

              <p className="mt-1 text-xs text-zinc-400">
                Current streak
              </p>

            </div>

            <div className="min-w-32 rounded-xl border border-amber-500/15 bg-amber-500/5 p-4">

              <Trophy
                size={23}
                className="mb-3 text-amber-400"
              />

              <p className="text-2xl font-bold text-white">
                {overview.globalRank !== null
                  ? `#${overview.globalRank}`
                  : "Unranked"}
              </p>

              <p className="mt-1 text-xs text-zinc-400">
                Community rank
              </p>

            </div>

          </div>

        </div>

        {/* Learning Progress */}

        <div className="mt-8 rounded-xl border border-white/5 bg-black/20 p-4">

          <div className="mb-3 flex items-center justify-between gap-3">

            <div className="flex items-center gap-2">

              <ArrowUpRight
                size={17}
                className="text-indigo-400"
              />

              <span className="text-sm font-medium text-zinc-300">
                Overall Learning Progress
              </span>

            </div>

            <span className="text-sm font-semibold text-indigo-300">
              {progress}%
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Overall learning progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-2 overflow-hidden rounded-full bg-zinc-800"
          >

            <div
              className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-400 transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />

          </div>

          <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-zinc-500">

            <span>
              {overview.activeCohorts} active cohorts
            </span>

            <span>
              {overview.connectedPlatforms}/7 platforms connected
            </span>

          </div>

        </div>

      </div>

    </section>
  )
}
