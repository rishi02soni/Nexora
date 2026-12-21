
import {
  BookOpen,
  Clock3,
  Pencil,
  Eye,
  Send,
  Archive,
  Trash2,
  Layers3,
  RotateCcw,
} from "lucide-react"

import type { Course } from "../types/course.types"

interface CourseCardProps {
  course: Course
  onEdit: (course: Course) => void
  onView: (course: Course) => void
  onPublish: (course: Course) => void
  onArchive: (course: Course) => void
  onRestore: (course: Course) => void
  onDelete: (course: Course) => void
  onManageCurriculum: (course: Course) => void
  canManage: boolean
}

const statusStyles = {
  PUBLISHED:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  DRAFT:
    "border-amber-500/20 bg-amber-500/10 text-amber-400",
  ARCHIVED:
    "border-zinc-700 bg-zinc-800 text-zinc-400",
}

const levelStyles = {
  BEGINNER: "text-emerald-400",
  INTERMEDIATE: "text-amber-400",
  ADVANCED: "text-rose-400",
}

export default function CourseCard({
  course,
  onEdit,
  onView,
  onPublish,
  onArchive,
  onRestore,
  onDelete,
  onManageCurriculum,
  canManage,
}: CourseCardProps) {
  const isArchived = course.status === "ARCHIVED"
  const isPublished = course.status === "PUBLISHED"

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/70 transition duration-200 hover:-translate-y-1 hover:border-indigo-500/30 hover:shadow-xl hover:shadow-black/20">

      {/* Course Cover */}

      <div className="relative flex h-40 shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-950 via-zinc-900 to-slate-950">

        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.style.display = "none"
            }}
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10">
            <BookOpen size={30} className="text-indigo-400" />
          </div>
        )}

        <div className="absolute left-4 top-4">
          <span
            className={`rounded-md border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${statusStyles[course.status]}`}
          >
            {course.status}
          </span>
        </div>

        <div className="absolute right-4 top-4">
          <span
            className={`rounded-md border border-white/10 bg-black/40 px-2.5 py-1 text-[10px] font-medium backdrop-blur-sm ${levelStyles[course.level]}`}
          >
            {course.level}
          </span>
        </div>

      </div>

      {/* Course Details */}

      <div className="flex flex-1 flex-col p-5">

        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-indigo-400">
          {course.category}
        </p>

        <h3 className="mt-2 line-clamp-2 min-h-12 text-base font-semibold leading-6 text-white">
          {course.title}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-relaxed text-zinc-400">
          {course.description}
        </p>

        {/* Course Metadata */}

        <div className="mt-4 flex items-center gap-4 border-y border-zinc-800 py-3">

          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Clock3 size={14} className="text-indigo-400" />
            {course.durationHours} hours
          </div>

          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Layers3 size={14} className="text-indigo-400" />
            {course.skills.length} skills
          </div>

        </div>

        {/* Skills */}

        <div className="mt-4 flex min-h-7 flex-wrap content-start gap-2">

          {course.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-[10px] text-zinc-300"
            >
              {skill}
            </span>
          ))}

          {course.skills.length > 3 && (
            <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-[10px] text-zinc-400">
              +{course.skills.length - 3} more
            </span>
          )}

        </div>

        {/* Course Actions */}

        <div className="mt-auto space-y-3 pt-5">

          <div className="flex items-center gap-2">

            <button
              type="button"
              onClick={() => onView(course)}
              className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
            >
              <Eye size={14} />
              View
            </button>

            {canManage && isArchived && (
              <button
                type="button"
                onClick={() => onRestore(course)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-2 text-xs font-medium text-indigo-400 transition hover:bg-indigo-500/20"
                aria-label="Restore course"
                title="Restore course to Draft"
              >
                <RotateCcw size={14} />
                Restore
              </button>
            )}

            {canManage && !isArchived && (
              <button
                type="button"
                onClick={() => onEdit(course)}
                className="rounded-lg border border-zinc-700 p-2 text-zinc-400 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-400"
                aria-label="Edit course"
                title="Edit course"
              >
                <Pencil size={15} />
              </button>
            )}

            {canManage && course.status === "DRAFT" && (
              <button
                type="button"
                onClick={() => onPublish(course)}
                className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-2 text-emerald-400 transition hover:bg-emerald-500/20"
                aria-label="Publish course"
                title="Publish course"
              >
                <Send size={15} />
              </button>
            )}

            {canManage && !isArchived && (
              <button
                type="button"
                onClick={() => onArchive(course)}
                className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-2 text-amber-400 transition hover:bg-amber-500/20"
                aria-label="Archive course"
                title="Archive course"
              >
                <Archive size={15} />
              </button>
            )}

            {canManage && !isPublished && (
              <button
                type="button"
                onClick={() => onDelete(course)}
                className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-2 text-rose-400 transition hover:bg-rose-500/20"
                aria-label="Delete course"
                title="Delete course"
              >
                <Trash2 size={15} />
              </button>
            )}

          </div>

          {/* Manage Curriculum */}

          <button
            type="button"
            onClick={() => onManageCurriculum(course)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs font-semibold text-indigo-400 transition hover:border-indigo-500/50 hover:bg-indigo-500/20 hover:text-indigo-300"
          >
            <BookOpen size={15} />
            Manage Curriculum
          </button>

        </div>

      </div>

    </article>
  )
}
