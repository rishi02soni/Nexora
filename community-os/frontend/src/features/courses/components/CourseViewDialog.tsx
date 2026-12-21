
import {
  X,
  BookOpen,
  Clock3,
  Layers3,
  CalendarDays,
  CheckCircle2,
} from "lucide-react"

import type { Course } from "../types/course.types"

interface CourseViewDialogProps {
  open: boolean
  course: Course | null
  onClose: () => void
}

const statusStyles = {
  PUBLISHED:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  DRAFT:
    "border-amber-500/20 bg-amber-500/10 text-amber-400",
  ARCHIVED:
    "border-zinc-700 bg-zinc-800 text-zinc-400",
}

export default function CourseViewDialog({
  open,
  course,
  onClose,
}: CourseViewDialogProps) {
  if (!open || !course) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-view-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
      >
        {/* Header */}

        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Course Details
            </p>

            <h2
              id="course-view-title"
              className="mt-2 text-xl font-bold text-white"
            >
              {course.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close course details"
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Thumbnail */}

          <div className="flex h-48 items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-gradient-to-br from-indigo-950 via-zinc-900 to-slate-950">
            {course.thumbnailUrl ? (
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <BookOpen
                size={48}
                className="text-indigo-400"
              />
            )}
          </div>

          {/* Status */}

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-md border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${statusStyles[course.status]}`}
            >
              {course.status}
            </span>

            <span className="rounded-md border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-400">
              {course.level}
            </span>

            <span className="text-xs text-zinc-400">
              {course.category}
            </span>
          </div>

          {/* Description */}

          <div>
            <h3 className="text-sm font-semibold text-white">
              About this course
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {course.description}
            </p>
          </div>

          {/* Metadata */}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <Clock3
                size={18}
                className="text-indigo-400"
              />

              <p className="mt-3 text-xl font-bold text-white">
                {course.durationHours}
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Learning Hours
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <Layers3
                size={18}
                className="text-indigo-400"
              />

              <p className="mt-3 text-xl font-bold text-white">
                {course.skills.length}
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Skills Covered
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <CalendarDays
                size={18}
                className="text-indigo-400"
              />

              <p className="mt-3 text-sm font-semibold text-white">
                {new Date(course.createdAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }
                )}
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Created On
              </p>
            </div>
          </div>

          {/* Skills */}

          <div>
            <h3 className="text-sm font-semibold text-white">
              Skills Covered
            </h3>

            <div className="mt-3 flex flex-wrap gap-2">
              {course.skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-300"
                >
                  <CheckCircle2
                    size={13}
                    className="text-emerald-400"
                  />
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Timestamps */}

          <div className="grid grid-cols-1 gap-3 border-t border-zinc-800 pt-5 sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                Created At
              </p>

              <p className="mt-1 text-xs text-zinc-300">
                {new Date(course.createdAt).toLocaleString("en-IN")}
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                Last Updated
              </p>

              <p className="mt-1 text-xs text-zinc-300">
                {new Date(course.updatedAt).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

        </div>

        {/* Footer */}

        <div className="flex justify-end border-t border-zinc-800 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  )
}
