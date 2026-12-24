
import {
  Layers,
  GraduationCap,
  Users,
  CalendarDays,
  LayoutDashboard,
} from "lucide-react"

import StatCard from "@/components/dashboard/StatCard"
import GrowthChart from "@/components/dashboard/GrowthChart"
import CohortProgress from "@/components/dashboard/CohortProgress"
import UpcomingSessions from "@/components/dashboard/UpcomingSessions"
import RecentActivity from "@/components/dashboard/RecentActivity"

import AdminAttendanceAnalytics from "@/features/attendance/components/AdminAttendanceAnalytics"
import StudentPerformanceAnalytics from "@/features/students/components/StudentPerformanceAnalytics"

import {
  dashboardStats,
  growthData,
  activeCohorts,
  upcomingSessions,
  recentActivities,
} from "@/features/dashboard/data/dashboard.mock"

const statIcons = [
  Layers,
  GraduationCap,
  Users,
  CalendarDays,
]

export default function AdminDashboard() {
  return (
    <div className="mx-auto max-w-[1600px] space-y-8">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-indigo-400">
            <LayoutDashboard size={15} />
            ADMIN WORKSPACE
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Monitor your community, cohorts, students,
            mentors and overall platform performance.
          </p>
        </div>

        <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-400">
          Preview Data
        </span>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat, index) => (
          <StatCard
            key={stat.title}
            stat={stat}
            icon={statIcons[index] ?? LayoutDashboard}
          />
        ))}
      </div>

      {/* Analytics and Cohort Progress */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        <div className="min-w-0 xl:col-span-2">
          <GrowthChart data={growthData} />
        </div>

        <CohortProgress cohorts={activeCohorts} />

      </div>

      {/* Sessions and Activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <UpcomingSessions
          sessions={upcomingSessions}
        />

        <RecentActivity
          activities={recentActivities}
        />

      </div>

      {/* Attendance Analytics */}
      <AdminAttendanceAnalytics />

      {/* Student Performance Analytics */}
      <StudentPerformanceAnalytics />

    </div>
  )
}
