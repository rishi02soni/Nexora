
import {
  BookOpen,
  CheckCircle2,
  FileEdit,
  Archive,
  Clock3,
} from "lucide-react"

import type { Course } from "../types/course.types"

interface CourseStatsProps {
  courses: Course[]
}

export default function CourseStats({
  courses,
}: CourseStatsProps) {
  const totalCourses = courses.length

  const publishedCourses = courses.filter(
    (course) => course.status === "PUBLISHED"
  ).length

  const draftCourses = courses.filter(
    (course) => course.status === "DRAFT"
  ).length

  const archivedCourses = courses.filter(
    (course) => course.status === "ARCHIVED"
  ).length

  const totalHours = courses.reduce(
    (total, course) =>
      total + course.durationHours,
    0
  )

  const stats = [
    {
      label: "Total Courses",
      value: totalCourses,
      icon: BookOpen,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
      border: "border-indigo-500/20",
    },
    {
      label: "Published",
      value: publishedCourses,
      icon: CheckCircle2,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      label: "Drafts",
      value: draftCourses,
      icon: FileEdit,
      color: "text-amber-400",
      background: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
    {
      label: "Archived",
      value: archivedCourses,
      icon: Archive,
      color: "text-zinc-400",
      background: "bg-zinc-500/10",
      border: "border-zinc-500/20",
    },
    {
      label: "Learning Hours",
      value: totalHours.toLocaleString("en-IN"),
      icon: Clock3,
      color: "text-sky-400",
      background: "bg-sky-500/10",
      border: "border-sky-500/20",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 transition hover:border-zinc-700"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-400">
                {stat.label}
              </p>

              <div
                className={`rounded-lg border ${stat.border} ${stat.background} p-2`}
              >
                <Icon
                  size={18}
                  className={stat.color}
                />
              </div>
            </div>

            <p className="mt-4 text-2xl font-bold tracking-tight text-white">
              {stat.value}
            </p>
          </div>
        )
      })}
    </div>
  )
}
