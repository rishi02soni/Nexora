import {
  Users,
  GraduationCap,
  CalendarCheck,
  ClipboardCheck,
  Clock3,
  Star,
  TrendingUp,
  CalendarClock,
} from "lucide-react"

import type {
  MentorDashboardOverview,
} from "../types/mentor-dashboard.types"

interface MentorOverviewStatsProps {
  overview: MentorDashboardOverview
}

export default function MentorOverviewStats({
  overview,
}: MentorOverviewStatsProps) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">

        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">
            Total Students
          </span>
          <Users size={19} className="text-indigo-400" />
        </div>

        <p className="mt-3 text-2xl font-bold text-white">
          {overview.totalStudents}
        </p>

        <p className="mt-1 text-xs text-emerald-400">
          {overview.activeStudents} currently active
        </p>

      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">

        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">
            Active Cohorts
          </span>
          <GraduationCap size={19} className="text-blue-400" />
        </div>

        <p className="mt-3 text-2xl font-bold text-white">
          {overview.activeCohorts}
        </p>

        <p className="mt-1 text-xs text-zinc-500">
          {overview.totalCohorts} total assigned
        </p>

      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">

        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">
            Completed Sessions
          </span>
          <CalendarCheck size={19} className="text-emerald-400" />
        </div>

        <p className="mt-3 text-2xl font-bold text-white">
          {overview.completedSessions}
        </p>

        <p className="mt-1 text-xs text-zinc-500">
          {overview.upcomingSessions} upcoming
        </p>

      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">

        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">
            Pending Reviews
          </span>
          <ClipboardCheck size={19} className="text-amber-400" />
        </div>

        <p className="mt-3 text-2xl font-bold text-white">
          {overview.pendingReviews}
        </p>

        <p className="mt-1 text-xs text-amber-400">
          Require attention
        </p>

      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">

        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">
            Mentoring Hours
          </span>
          <Clock3 size={19} className="text-cyan-400" />
        </div>

        <p className="mt-3 text-2xl font-bold text-white">
          {overview.mentoringHours}h
        </p>

        <p className="mt-1 text-xs text-zinc-500">
          Total mentoring time
        </p>

      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">

        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">
            Average Rating
          </span>
          <Star size={19} className="text-amber-400" />
        </div>

        <p className="mt-3 text-2xl font-bold text-white">
          {overview.averageRating.toFixed(1)}/5
        </p>

        <p className="mt-1 text-xs text-zinc-500">
          Based on {overview.totalReviews} reviews
        </p>

      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">

        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">
            Attendance
          </span>
          <TrendingUp size={19} className="text-emerald-400" />
        </div>

        <p className="mt-3 text-2xl font-bold text-white">
          {overview.attendancePercentage}%
        </p>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-emerald-500"
            style={{
              width: `${Math.min(100, Math.max(0, overview.attendancePercentage))}%`,
            }}
          />
        </div>

      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">

        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">
            Upcoming Sessions
          </span>
          <CalendarClock size={19} className="text-violet-400" />
        </div>

        <p className="mt-3 text-2xl font-bold text-white">
          {overview.upcomingSessions}
        </p>

        <p className="mt-1 text-xs text-zinc-500">
          Scheduled sessions
        </p>

      </div>

    </section>
  )
}