import {
  CalendarDays,
  Clock3,
  GraduationCap,
  Star,
} from "lucide-react"

import type {
  Mentor,
} from "@/features/mentors/types/mentor.types"

import type {
  MentorDashboardOverview,
} from "../types/mentor-dashboard.types"

interface MentorWelcomeBannerProps {
  mentor: Mentor
  overview: MentorDashboardOverview
  isPreview?: boolean
}

export default function MentorWelcomeBanner({
  mentor,
  overview,
  isPreview = false,
}: MentorWelcomeBannerProps) {
  const hour = new Date().getHours()

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening"

  const initials = mentor.fullName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <section className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950 via-zinc-900 to-zinc-950 p-5 md:p-7">

      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

        <div className="flex items-start gap-4">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-indigo-400/30 bg-indigo-500/20 text-lg font-bold text-indigo-300">

            {mentor.avatarUrl ? (
              <img
                src={mentor.avatarUrl}
                alt={mentor.fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}

          </div>

          <div>

            <p className="text-sm font-medium text-indigo-300">
              {greeting},
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white md:text-3xl">
              {mentor.fullName}
            </h1>

            <p className="mt-2 text-sm text-zinc-400">
              {mentor.designation} · {mentor.company}
            </p>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
              Welcome to your mentoring workspace.
              Track your students, manage sessions and
              help your cohorts achieve their goals.
            </p>

          </div>

        </div>

        <div className="grid grid-cols-2 gap-3 sm:min-w-75">

          <div className="rounded-xl border border-white/10 bg-white/5 p-3">

            <div className="flex items-center gap-2 text-zinc-400">
              <GraduationCap size={16} />
              <span className="text-xs">Students</span>
            </div>

            <p className="mt-2 text-2xl font-bold text-white">
              {overview.activeStudents}
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              Active students
            </p>

          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3">

            <div className="flex items-center gap-2 text-zinc-400">
              <Star size={16} />
              <span className="text-xs">Rating</span>
            </div>

            <p className="mt-2 text-2xl font-bold text-white">
              {overview.averageRating.toFixed(1)}
              <span className="ml-1 text-sm text-amber-400">★</span>
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              {overview.totalReviews} reviews
            </p>

          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3">

            <div className="flex items-center gap-2 text-zinc-400">
              <CalendarDays size={16} />
              <span className="text-xs">Cohorts</span>
            </div>

            <p className="mt-2 text-2xl font-bold text-white">
              {overview.activeCohorts}
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              Active cohorts
            </p>

          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3">

            <div className="flex items-center gap-2 text-zinc-400">
              <Clock3 size={16} />
              <span className="text-xs">Mentoring</span>
            </div>

            <p className="mt-2 text-2xl font-bold text-white">
              {overview.mentoringHours}h
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              Total hours
            </p>

          </div>

        </div>

      </div>

      {isPreview && (
        <p className="relative z-10 mt-5 border-t border-white/10 pt-3 text-[11px] text-amber-300">
          Development preview · Illustrative dashboard data
        </p>
      )}

    </section>
  )
}