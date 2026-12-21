
import {
  X,
  Send,
  Archive,
  Trash2,
  AlertTriangle,
} from "lucide-react"

import type { Course } from "../types/course.types"

export type CourseAction =
  | "PUBLISH"
  | "ARCHIVE"
  | "DELETE"

interface CourseActionDialogProps {
  open: boolean
  course: Course | null
  action: CourseAction
  onClose: () => void
  onConfirm: () => void
}

const actionConfig = {
  PUBLISH: {
    title: "Publish Course",
    description:
      "This course will become available as a published course. Confirm only after checking its content.",
    button: "Publish Course",
    icon: Send,
    color: "emerald",
  },
  ARCHIVE: {
    title: "Archive Course",
    description:
      "This course will be moved to archived status. It will no longer appear as a published course.",
    button: "Archive Course",
    icon: Archive,
    color: "amber",
  },
  DELETE: {
    title: "Delete Course",
    description:
      "This action permanently removes this course from the local demo store. This cannot be undone.",
    button: "Delete Course",
    icon: Trash2,
    color: "rose",
  },
} as const

export default function CourseActionDialog({
  open,
  course,
  action,
  onClose,
  onConfirm,
}: CourseActionDialogProps) {
  if (!open || !course) return null

  const config = actionConfig[action]
  const Icon = config.icon

  const buttonStyles = {
    emerald: "bg-emerald-600 hover:bg-emerald-500",
    amber: "bg-amber-600 hover:bg-amber-500",
    rose: "bg-rose-600 hover:bg-rose-500",
  }

  const iconStyles = {
    emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="course-action-title"
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div
            className={`rounded-xl border p-3 ${iconStyles[config.color]}`}
          >
            <Icon size={22} />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation"
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <h2
          id="course-action-title"
          className="mt-5 text-lg font-bold text-white"
        >
          {config.title}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {config.description}
        </p>

        <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Selected Course
          </p>

          <p className="mt-2 text-sm font-semibold text-white">
            {course.title}
          </p>

          <p className="mt-1 text-xs text-zinc-500">
            {course.category} · {course.level}
          </p>
        </div>

        {action === "DELETE" && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/20 bg-rose-500/5 p-3">
            <AlertTriangle
              size={16}
              className="mt-0.5 shrink-0 text-rose-400"
            />

            <p className="text-xs leading-relaxed text-rose-300">
              Deletion is permanent in this local demo store. Make sure you selected the correct course.
            </p>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition ${buttonStyles[config.color]}`}
          >
            {config.button}
          </button>
        </div>
      </div>
    </div>
  )
}
