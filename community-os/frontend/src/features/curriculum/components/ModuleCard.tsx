
import {
  BookOpen,
  Clock3,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  Layers3,
  Plus,
} from "lucide-react"

import type { CourseModule, Lesson } from "../types/curriculum.types"

import {
  formatDuration,
  getModuleDuration,
  getPublishedLessonCount,
} from "../services/curriculum.service"

import LessonRow from "./LessonRow"

interface ModuleCardProps {
  module: CourseModule
  onEdit: (module: CourseModule) => void
  onDelete: (moduleId: string) => void
  onToggleExpand: (moduleId: string) => void
  onEditLesson: (lesson: Lesson) => void
  onDeleteLesson: (lessonId: string) => void
  onAddLesson: (moduleId: string) => void
  onToggleLessonStatus: (lesson: Lesson) => void
  onToggleModuleStatus: (module: CourseModule) => void
  isExpanded: boolean
}

export default function ModuleCard({
  module,
  onEdit,
  onDelete,
  onToggleExpand,
  onEditLesson,
  onDeleteLesson,
  onAddLesson,
  onToggleLessonStatus,
  onToggleModuleStatus,
  isExpanded,
}: ModuleCardProps) {
  const publishedLessons = getPublishedLessonCount(module)
  const totalDuration = getModuleDuration(module)

  const statusStyles = {
    DRAFT: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    PUBLISHED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    ARCHIVED: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111827]">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
            <Layers3 className="h-5 w-5 text-blue-400" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-white">
                {module.order}. {module.title}
              </h3>

              <span
                className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[module.status]}`}
              >
                {module.status}
              </span>
            </div>

            <p className="mt-1 line-clamp-2 text-sm text-slate-400">
              {module.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" />
                {module.lessons.length} Lessons
              </span>

              <span className="flex items-center gap-1.5">
                <Clock3 className="h-3.5 w-3.5" />
                {formatDuration(totalDuration)}
              </span>

              <span>{publishedLessons} Published</span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleModuleStatus(module)}
            disabled={
              module.status === "ARCHIVED" ||
              module.lessons.length === 0 ||
              module.lessons.some(
                (lesson) => lesson.status !== "PUBLISHED"
              )
            }
            title={
              module.status === "PUBLISHED"
                ? "Unpublish module"
                : "Publish module (all lessons must be published)"
            }
            className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-400 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {module.status === "PUBLISHED" ? "Unpublish" : "Publish"}
          </button>

          <button
            type="button"
            onClick={() => onEdit(module)}
            disabled={module.status === "ARCHIVED"}
            title="Edit module"
            className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(module.id)}
            title="Delete module"
            className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onToggleExpand(module.id)}
            title={isExpanded ? "Collapse lessons" : "Expand lessons"}
            className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-white/10 bg-[#0B1220] p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h4 className="text-sm font-semibold text-slate-300">
              Module Lessons
            </h4>

            <button
              type="button"
              onClick={() => onAddLesson(module.id)}
              disabled={module.status === "ARCHIVED"}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add Lesson
            </button>
          </div>

          {module.lessons.length === 0 ? (
            <p className="py-3 text-sm text-slate-500">
              No lessons added to this module yet.
            </p>
          ) : (
            <div className="space-y-3">
              {module.lessons
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((lesson) => (
                  <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    onEdit={onEditLesson}
                    onDelete={onDeleteLesson}
                    onToggleStatus={onToggleLessonStatus}
                  />
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
