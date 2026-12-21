
import { useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, BookOpen, Layers3, X } from "lucide-react"

import { useCourseStore } from "@/stores/course.store"
import { useCurriculumStore } from "@/stores/curriculum.store"

import ModuleStats from "@/features/curriculum/components/ModuleStats"
import ModuleCard from "@/features/curriculum/components/ModuleCard"
import LessonForm from "@/features/curriculum/components/LessonForm"

import type { Lesson } from "@/features/curriculum/types/curriculum.types"
import type { CurriculumLessonFormData } from "@/features/curriculum/schemas/curriculum.schema"

import {
  getCurriculumStatistics,
  sortModules,
} from "@/features/curriculum/services/curriculum.service"

export default function CourseCurriculumPage() {
  const { courseId = "" } = useParams()
  const navigate = useNavigate()

  const course = useCourseStore((state) =>
    state.courses.find((item) => item.id === courseId),
  )

  const curriculum = useCurriculumStore((state) =>
    state.getCurriculumByCourseId(courseId),
  )

  const deleteModule = useCurriculumStore((state) => state.deleteModule)
  const updateLesson = useCurriculumStore((state) => state.updateLesson)
  const deleteLesson = useCurriculumStore((state) => state.deleteLesson)

  const [expandedModules, setExpandedModules] = useState<string[]>([])
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [isLessonFormOpen, setIsLessonFormOpen] = useState(false)

  const modules = useMemo(
    () => sortModules(curriculum?.modules ?? []),
    [curriculum?.modules],
  )

  const statistics = useMemo(
    () => getCurriculumStatistics(modules),
    [modules],
  )

  const toggleExpand = (moduleId: string) => {
    setExpandedModules((current) =>
      current.includes(moduleId)
        ? current.filter((id) => id !== moduleId)
        : [...current, moduleId],
    )
  }

  const handleDeleteModule = (moduleId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this module and its lessons?",
    )

    if (!confirmed) return

    const result = deleteModule(moduleId)
    window.alert(result.message)
  }

  const handleEditModule = () => {
    window.alert("Module editing will be connected separately.")
  }

  const handleEditLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson)
    setIsLessonFormOpen(true)
  }

  const handleDeleteLesson = (lessonId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lesson?",
    )

    if (!confirmed) return

    const result = deleteLesson(lessonId)
    window.alert(result.message)
  }

  const handleLessonSubmit = (data: CurriculumLessonFormData) => {
    if (!selectedLesson) return

    // The lesson stays in its existing module.
    const { moduleId, ...updateInput } = data

    if (moduleId !== selectedLesson.moduleId) {
      window.alert("Moving a lesson to another module is not supported here.")
      return
    }

    const result = updateLesson(selectedLesson.id, updateInput)

    if (!result.success) {
      window.alert(result.message)
      return
    }

    window.alert(result.message)
    setIsLessonFormOpen(false)
    setSelectedLesson(null)
  }

  const handleCloseLessonForm = () => {
    setIsLessonFormOpen(false)
    setSelectedLesson(null)
  }

  if (!course) {
    return (
      <div className="space-y-4 p-6">
        <h1 className="text-xl font-semibold text-white">
          Course not found
        </h1>

        <button
          onClick={() => navigate(-1)}
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          Go Back
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Courses
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-blue-400">
            <BookOpen className="h-4 w-4" />
            Course Curriculum
          </div>

          <h1 className="mt-2 text-2xl font-bold text-white">
            {course.title}
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage modules, lessons and learning resources.
          </p>
        </div>
      </div>

      <ModuleStats statistics={statistics} />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers3 className="h-5 w-5 text-blue-400" />
          <h2 className="text-lg font-semibold text-white">
            Course Modules
          </h2>
        </div>

        {modules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#111827] px-6 py-12 text-center">
            <Layers3 className="mx-auto h-9 w-9 text-slate-500" />

            <h3 className="mt-3 font-medium text-white">
              No modules yet
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Modules will appear here when added to this course.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {modules.map((module) => (
              <ModuleCard
                key={module.id}
                module={module}
                isExpanded={expandedModules.includes(module.id)}
                onToggleExpand={toggleExpand}
                onEdit={handleEditModule}
                onDelete={handleDeleteModule}
                onEditLesson={handleEditLesson}
                onDeleteLesson={handleDeleteLesson}
              />
            ))}
          </div>
        )}
      </section>

      {isLessonFormOpen && selectedLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Edit Lesson
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Update lesson details and save your changes.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseLessonForm}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
                aria-label="Close lesson form"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <LessonForm
                key={selectedLesson.id}
                moduleId={selectedLesson.moduleId}
                lesson={selectedLesson}
                onSubmit={handleLessonSubmit}
                onCancel={handleCloseLessonForm}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
