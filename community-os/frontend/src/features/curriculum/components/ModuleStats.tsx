import {
  BookOpen,
  BookCheck,
  GraduationCap,
  Clock3,
  FolderOpen,
} from "lucide-react"

import type { CurriculumStatistics } from "../types/curriculum.types"
import { formatDuration } from "../services/curriculum.service"

interface ModuleStatsProps {
  statistics: CurriculumStatistics
}

export default function ModuleStats({
  statistics,
}: ModuleStatsProps) {
  const stats = [
    {
      label: "Total Modules",
      value: statistics.totalModules,
      icon: BookOpen,
      description: "Course modules",
    },
    {
      label: "Published Modules",
      value: statistics.publishedModules,
      icon: BookCheck,
      description: "Available modules",
    },
    {
      label: "Total Lessons",
      value: statistics.totalLessons,
      icon: GraduationCap,
      description: "Across all modules",
    },
    {
      label: "Learning Duration",
      value: formatDuration(statistics.totalDurationMinutes),
      icon: Clock3,
      description: "Total lesson duration",
    },
    {
      label: "Resources",
      value: statistics.totalResources,
      icon: FolderOpen,
      description: "Learning materials",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-white/10 bg-[#111827] p-5 transition-colors hover:border-white/20"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400">
                  {stat.label}
                </p>

                <h3 className="mt-3 text-2xl font-semibold text-white">
                  {stat.value}
                </h3>
              </div>

              <div className="rounded-lg bg-blue-500/10 p-2.5">
                <Icon className="h-5 w-5 text-blue-400" />
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              {stat.description}
            </p>
          </div>
        )
      })}
    </div>
  )
}