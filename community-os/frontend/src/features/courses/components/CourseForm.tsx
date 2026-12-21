
import { useState } from "react"
import type { FormEvent } from "react"

import {
  X,
  BookOpen,
  Plus,
  Trash2,
} from "lucide-react"

import type { Course } from "../types/course.types"
import { courseCategories } from "../data/course.mock"
import type { CourseFormData } from "../schemas/course.schema"
import type { CourseResult } from "@/stores/course.store"

interface CourseFormProps {
  open: boolean
  course?: Course
  onClose: () => void
  onSubmit: (data: CourseFormData) => CourseResult
}

const initialForm: CourseFormData = {
  title: "",
  description: "",
  category: "Other",
  level: "BEGINNER",
  status: "DRAFT",
  thumbnailUrl: "",
  durationHours: 10,
  skills: [],
}

const inputClass =
  "w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-200 outline-none transition placeholder:text-zinc-600 focus:border-indigo-500"

function getInitialForm(
  course?: Course
): CourseFormData {
  if (!course) {
    return { ...initialForm, skills: [] }
  }

  return {
    title: course.title,
    description: course.description,
    category: course.category,
    level: course.level,
    status: course.status,
    thumbnailUrl: course.thumbnailUrl ?? "",
    durationHours: course.durationHours,
    skills: [...course.skills],
  }
}

export default function CourseForm({
  open,
  course,
  onClose,
  onSubmit,
}: CourseFormProps) {
  if (!open) return null

  return (
    <CourseFormContent
      key={course?.id ?? "new-course"}
      course={course}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}

interface CourseFormContentProps {
  course?: Course
  onClose: () => void
  onSubmit: (data: CourseFormData) => CourseResult
}

function CourseFormContent({
  course,
  onClose,
  onSubmit,
}: CourseFormContentProps) {
  const [form, setForm] = useState<CourseFormData>(
    () => getInitialForm(course)
  )

  const [skillInput, setSkillInput] = useState("")
  const [error, setError] = useState("")

  function updateField<K extends keyof CourseFormData>(
    key: K,
    value: CourseFormData[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }))
  }

  function handleAddSkill() {
    const skill = skillInput.trim()

    if (!skill) return

    if (
      form.skills.some(
        (item) =>
          item.toLowerCase() === skill.toLowerCase()
      )
    ) {
      setError("This skill has already been added.")
      return
    }

    if (form.skills.length >= 20) {
      setError("You can add up to 20 skills.")
      return
    }

    setForm((previous) => ({
      ...previous,
      skills: [...previous.skills, skill],
    }))

    setSkillInput("")
    setError("")
  }

  function handleRemoveSkill(skill: string) {
    setForm((previous) => ({
      ...previous,
      skills: previous.skills.filter(
        (item) => item !== skill
      ),
    }))

    setError("")
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    setError("")

    const result = onSubmit(form)

    if (result.success) {
      onClose()
    } else {
      setError(result.message)
    }
  }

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
        aria-labelledby="course-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
      >
        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-2.5">
              <BookOpen
                size={21}
                className="text-indigo-400"
              />
            </div>

            <div>
              <h2
                id="course-form-title"
                className="text-lg font-bold text-white"
              >
                {course ? "Edit Course" : "Create New Course"}
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Configure course information and learning details.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <X size={19} />
          </button>
        </div>

        {/* Form */}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-6"
        >
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Course Title *
            </label>

            <input
              required
              minLength={3}
              maxLength={100}
              value={form.title}
              onChange={(event) =>
                updateField("title", event.target.value)
              }
              placeholder="e.g. Full Stack Development"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Description *
            </label>

            <textarea
              required
              minLength={20}
              maxLength={1000}
              rows={4}
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              placeholder="Describe what students will learn..."
              className={`${inputClass} resize-y`}
            />

            <p className="mt-1 text-right text-[10px] text-zinc-500">
              {form.description.length}/1000 characters
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Category *
              </label>

              <select
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                className={inputClass}
              >
                {courseCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Difficulty *
              </label>

              <select
                value={form.level}
                onChange={(event) =>
                  updateField(
                    "level",
                    event.target.value as CourseFormData["level"]
                  )
                }
                className={inputClass}
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Duration (Hours) *
              </label>

              <input
                type="number"
                required
                min={1}
                max={2000}
                step={1}
                value={form.durationHours}
                onChange={(event) =>
                  updateField(
                    "durationHours",
                    Number(event.target.value)
                  )
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Course Status *
              </label>

              <select
                value={form.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value as CourseFormData["status"]
                  )
                }
                className={inputClass}
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Thumbnail URL
            </label>

            <input
              type="url"
              value={form.thumbnailUrl ?? ""}
              onChange={(event) =>
                updateField("thumbnailUrl", event.target.value)
              }
              placeholder="https://example.com/course-image.jpg"
              className={inputClass}
            />

            <p className="mt-1 text-[10px] text-zinc-500">
              Optional. Use a valid image URL.
            </p>
          </div>

          {/* Skills */}

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Skills *
            </label>

            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(event) => {
                  setSkillInput(event.target.value)
                  setError("")
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    handleAddSkill()
                  }
                }}
                placeholder="Enter a skill..."
                className={inputClass}
              />

              <button
                type="button"
                onClick={handleAddSkill}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-500"
              >
                <Plus size={15} />
                Add
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-300"
                >
                  {skill}

                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="text-indigo-300 transition hover:text-rose-400"
                  >
                    <Trash2 size={13} />
                  </button>
                </span>
              ))}
            </div>

            <p className="mt-2 text-[10px] text-zinc-500">
              Add at least one skill. Maximum 20 skills.
            </p>
          </div>

          {/* Error */}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-xs text-rose-400"
            >
              {error}
            </div>
          )}

          {/* Footer */}

          <div className="flex flex-wrap justify-end gap-3 border-t border-zinc-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              {course ? "Save Changes" : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
