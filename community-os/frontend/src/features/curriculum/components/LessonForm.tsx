
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  createLessonSchema,
  type CurriculumLessonFormData,
  type CurriculumResourceFormData,
} from "../schemas/curriculum.schema"

import type { Lesson } from "../types/curriculum.types"
import ResourceManager from "./ResourceManager"

interface LessonFormProps {
  moduleId: string
  lesson?: Lesson | null
  onSubmit: (data: CurriculumLessonFormData) => void
  onCancel: () => void
  onAddResource: (
    lessonId: string,
    resource: CurriculumResourceFormData,
  ) => void
  onRemoveResource: (
    lessonId: string,
    resourceId: string,
  ) => void
}

const defaultValues = (
  moduleId: string,
): CurriculumLessonFormData => ({
  moduleId,
  title: "",
  description: "",
  type: "VIDEO",
  status: "DRAFT",
  durationMinutes: 10,
  videoUrl: "",
  content: "",
  order: 1,
  isPreview: false,
})

export default function LessonForm({
  moduleId,
  lesson,
  onSubmit,
  onCancel,
  onAddResource,
  onRemoveResource,
}: LessonFormProps) {
  const isEditing = Boolean(lesson)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CurriculumLessonFormData>({
    resolver: zodResolver(createLessonSchema),
    defaultValues: defaultValues(moduleId),
  })

  const selectedType = watch("type")

  useEffect(() => {
    if (lesson) {
      reset({
        moduleId: lesson.moduleId,
        title: lesson.title,
        description: lesson.description,
        type: lesson.type,
        status: lesson.status,
        durationMinutes: lesson.durationMinutes,
        videoUrl: lesson.videoUrl ?? "",
        content: lesson.content ?? "",
        order: lesson.order,
        isPreview: lesson.isPreview,
      })
    } else {
      reset(defaultValues(moduleId))
    }
  }, [lesson, moduleId, reset])

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300"

  const submitForm = (data: CurriculumLessonFormData) => {
    onSubmit({
      ...data,
      moduleId,
    })
  }

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-5">
      <div>
        <label className={labelClass}>Lesson Title *</label>
        <input
          {...register("title")}
          placeholder="e.g. Introduction to Java"
          className={inputClass}
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-400">
            {errors.title.message}
          </p>
        )}
      </div>

      <div>
        <label className={labelClass}>Description *</label>
        <textarea
          {...register("description")}
          rows={3}
          placeholder="Describe what students will learn..."
          className={inputClass}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-400">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Lesson Type *</label>
          <select {...register("type")} className={inputClass}>
            <option value="VIDEO">Video</option>
            <option value="ARTICLE">Article</option>
            <option value="DOCUMENT">Document</option>
            <option value="QUIZ">Quiz</option>
            <option value="EXTERNAL_LINK">External Link</option>
          </select>
          {errors.type && (
            <p className="mt-1 text-xs text-red-400">
              {errors.type.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Status *</label>
          <select {...register("status")} className={inputClass}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          {errors.status && (
            <p className="mt-1 text-xs text-red-400">
              {errors.status.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Duration (Minutes) *</label>
          <input
            type="number"
            min={1}
            max={1440}
            {...register("durationMinutes", {
              valueAsNumber: true,
            })}
            className={inputClass}
          />
          {errors.durationMinutes && (
            <p className="mt-1 text-xs text-red-400">
              {errors.durationMinutes.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Lesson Order *</label>
          <input
            type="number"
            min={1}
            {...register("order", {
              valueAsNumber: true,
            })}
            className={inputClass}
          />
          {errors.order && (
            <p className="mt-1 text-xs text-red-400">
              {errors.order.message}
            </p>
          )}
        </div>
      </div>

      {(selectedType === "VIDEO" ||
        selectedType === "EXTERNAL_LINK") && (
        <div>
          <label className={labelClass}>
            {selectedType === "VIDEO" ? "Video URL *" : "External URL *"}
          </label>
          <input
            {...register("videoUrl")}
            placeholder="https://..."
            className={inputClass}
          />
          {errors.videoUrl && (
            <p className="mt-1 text-xs text-red-400">
              {errors.videoUrl.message}
            </p>
          )}
        </div>
      )}

      {(selectedType === "ARTICLE" ||
        selectedType === "DOCUMENT") && (
        <div>
          <label className={labelClass}>Lesson Content *</label>
          <textarea
            {...register("content")}
            rows={7}
            placeholder="Write lesson content here..."
            className={inputClass}
          />
          {errors.content && (
            <p className="mt-1 text-xs text-red-400">
              {errors.content.message}
            </p>
          )}
        </div>
      )}

      <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4">
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            {...register("isPreview")}
            className="h-4 w-4 accent-blue-500"
          />

          <div>
            <p className="text-sm font-medium text-white">
              Free Preview Lesson
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Allow students to preview this lesson.
            </p>
          </div>
        </label>
      </div>

      {lesson && (
        <div className="border-t border-white/10 pt-5">
          <ResourceManager
            resources={lesson.resources ?? []}
            onAdd={(resource) => onAddResource(lesson.id, resource)}
            onRemove={(resourceId) =>
              onRemoveResource(lesson.id, resourceId)
            }
          />
        </div>
      )}

      {!lesson && (
        <p className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-blue-300">
          Save this lesson first. You can attach learning resources when
          editing it.
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Update Lesson"
              : "Create Lesson"}
        </button>
      </div>
    </form>
  )
}
