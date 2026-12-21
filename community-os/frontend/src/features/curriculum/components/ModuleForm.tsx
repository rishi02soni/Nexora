import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  createModuleSchema,
  type CurriculumModuleFormData,
} from "../schemas/curriculum.schema"

import type {
  CourseModule,
} from "../types/curriculum.types"

interface ModuleFormProps {
  courseId: string
  module?: CourseModule | null
  onSubmit: (data: CurriculumModuleFormData) => void
  onCancel: () => void
}

export default function ModuleForm({
  courseId,
  module,
  onSubmit,
  onCancel,
}: ModuleFormProps) {
  const isEditing = Boolean(module)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CurriculumModuleFormData>({
    resolver: zodResolver(createModuleSchema),
    defaultValues: {
      courseId,
      title: "",
      description: "",
      status: "DRAFT",
      order: 1,
    },
  })

  useEffect(() => {
    if (module) {
      reset({
        courseId: module.courseId,
        title: module.title,
        description: module.description,
        status: module.status,
        order: module.order,
      })
    } else {
      reset({
        courseId,
        title: "",
        description: "",
        status: "DRAFT",
        order: 1,
      })
    }
  }, [module, courseId, reset])

  const submitForm = (data: CurriculumModuleFormData) => {
    onSubmit(data)
  }

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"

  const labelClass = "mb-2 block text-sm font-medium text-slate-300"

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-5">
      <div>
        <label className={labelClass}>Module Title *</label>
        <input
          {...register("title")}
          placeholder="e.g. Java Fundamentals"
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
          rows={4}
          placeholder="Describe what students will learn in this module..."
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
          <label className={labelClass}>Module Order *</label>
          <input
            type="number"
            min={1}
            {...register("order", { valueAsNumber: true })}
            className={inputClass}
          />
          {errors.order && (
            <p className="mt-1 text-xs text-red-400">
              {errors.order.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Status *</label>
          <select
            {...register("status")}
            className={inputClass}
          >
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
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Update Module"
              : "Create Module"}
        </button>
      </div>
    </form>
  )
}