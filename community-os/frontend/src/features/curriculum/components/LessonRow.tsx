import {
  PlayCircle,
  FileText,
  File,
  ClipboardList,
  ExternalLink,
  Clock3,
  Pencil,
  Trash2,
  Eye,
  FolderOpen,
  Globe,
  RotateCcw,
} from "lucide-react"

import type { Lesson } from "../types/curriculum.types"
import { formatDuration } from "../services/curriculum.service"

interface LessonRowProps {
  lesson: Lesson
  onEdit: (lesson: Lesson) => void
  onDelete: (lessonId: string) => void
  onToggleStatus: (lesson: Lesson) => void
}

const lessonTypeConfig = {
  VIDEO: {
    label: "Video",
    icon: PlayCircle,
    color: "text-blue-400 bg-blue-500/10",
  },
  ARTICLE: {
    label: "Article",
    icon: FileText,
    color: "text-purple-400 bg-purple-500/10",
  },
  DOCUMENT: {
    label: "Document",
    icon: File,
    color: "text-amber-400 bg-amber-500/10",
  },
  QUIZ: {
    label: "Quiz",
    icon: ClipboardList,
    color: "text-pink-400 bg-pink-500/10",
  },
  EXTERNAL_LINK: {
    label: "External Link",
    icon: ExternalLink,
    color: "text-cyan-400 bg-cyan-500/10",
  },
} satisfies Record<
  Lesson["type"],
  {
    label: string
    icon: typeof PlayCircle
    color: string
  }
>

const statusStyles = {
  DRAFT:
    "border-amber-500/20 bg-amber-500/10 text-amber-400",
  PUBLISHED:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  ARCHIVED:
    "border-slate-500/20 bg-slate-500/10 text-slate-400",
} satisfies Record<Lesson["status"], string>

export default function LessonRow({
  lesson,
  onEdit,
  onDelete,
  onToggleStatus,
}: LessonRowProps) {
  const config = lessonTypeConfig[lesson.type]
  const Icon = config.icon

  const hasContent = Boolean(
    lesson.videoUrl || lesson.content
  )

  const handlePreview = () => {
    if (
      (lesson.type === "VIDEO" ||
        lesson.type === "EXTERNAL_LINK") &&
      lesson.videoUrl
    ) {
      window.open(
        lesson.videoUrl,
        "_blank",
        "noopener,noreferrer"
      )
      return
    }

    if (lesson.content) {
      const previewWindow = window.open(
        "",
        "_blank",
        "noopener,noreferrer"
      )

      if (previewWindow) {
        previewWindow.document.title = lesson.title

        const heading = previewWindow.document.createElement("h1")
        heading.textContent = lesson.title

        const description = previewWindow.document.createElement("p")
        description.textContent = lesson.description

        const content = previewWindow.document.createElement("pre")
        content.textContent = lesson.content
        content.style.whiteSpace = "pre-wrap"

        previewWindow.document.body.append(
          heading,
          description,
          content
        )
      }
    }
  }

  const statusActionLabel =
    lesson.status === "PUBLISHED"
      ? "Unpublish"
      : lesson.status === "DRAFT"
        ? "Publish"
        : "Restore to Draft"

  return (
    <article className="group flex flex-col gap-4 rounded-xl border border-white/10 bg-[#111827] p-4 transition duration-200 hover:border-blue-500/30 hover:bg-[#151f30] sm:flex-row sm:items-center sm:justify-between">

      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${config.color}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold text-white">
              {lesson.order}. {lesson.title}
            </h4>

            {lesson.isPreview && (
              <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/20 bg-purple-500/10 px-2 py-0.5 text-[10px] font-medium text-purple-400">
                <Eye className="h-3 w-3" />
                Free Preview
              </span>
            )}
          </div>

          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-400">
            {lesson.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Icon className="h-3.5 w-3.5" />
              {config.label}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" />
              {formatDuration(lesson.durationMinutes)}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <FolderOpen className="h-3.5 w-3.5" />
              {lesson.resources.length} Resources
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <span
          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${statusStyles[lesson.status]}`}
        >
          {lesson.status}
        </span>

        <button
          type="button"
          onClick={handlePreview}
          disabled={!hasContent}
          title={
            hasContent
              ? "Preview lesson"
              : "No preview content available"
          }
          aria-label={`Preview ${lesson.title}`}
          className="inline-flex items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 p-2 text-blue-400 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Eye className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onToggleStatus(lesson)}
          disabled={lesson.status === "ARCHIVED"}
          title={statusActionLabel}
          aria-label={`${statusActionLabel} ${lesson.title}`}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-2 text-xs font-medium text-emerald-400 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {lesson.status === "PUBLISHED" ? (
            <RotateCcw className="h-4 w-4" />
          ) : (
            <Globe className="h-4 w-4" />
          )}
          <span>{statusActionLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => onEdit(lesson)}
          disabled={lesson.status === "ARCHIVED"}
          title="Edit lesson"
          aria-label={`Edit ${lesson.title}`}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Pencil className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(lesson.id)}
          title="Delete lesson"
          aria-label={`Delete ${lesson.title}`}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
}