
import { useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, BookOpen, Layers3, X, Plus } from "lucide-react"

import { useCourseStore } from "@/stores/course.store"
import { useCurriculumStore } from "@/stores/curriculum.store"

import ModuleStats from "@/features/curriculum/components/ModuleStats"
import ModuleCard from "@/features/curriculum/components/ModuleCard"
import ModuleForm from "@/features/curriculum/components/ModuleForm"
import LessonForm from "@/features/curriculum/components/LessonForm"

import type {
  CourseModule,
  Lesson,
} from "@/features/curriculum/types/curriculum.types"

import type {
  CurriculumLessonFormData,
  CurriculumModuleFormData,
  CurriculumResourceFormData,
} from "@/features/curriculum/schemas/curriculum.schema"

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

  const createModule = useCurriculumStore((state) => state.createModule)
  const updateModule = useCurriculumStore((state) => state.updateModule)
  const deleteModule = useCurriculumStore((state) => state.deleteModule)
  const updateModuleStatus = useCurriculumStore(
    (state) => state.updateModuleStatus,
  )

  const createLesson = useCurriculumStore((state) => state.createLesson)
  const updateLesson = useCurriculumStore((state) => state.updateLesson)
  const deleteLesson = useCurriculumStore((state) => state.deleteLesson)
  const updateLessonStatus = useCurriculumStore(
    (state) => state.updateLessonStatus,
  )

  const addResource = useCurriculumStore((state) => state.addResource)
  const removeResource = useCurriculumStore((state) => state.removeResource)

  const [expandedModules, setExpandedModules] = useState<string[]>([])
  const [selectedModule, setSelectedModule] =
    useState<CourseModule | null>(null)
  const [selectedLesson, setSelectedLesson] =
    useState<Lesson | null>(null)
  const [selectedModuleId, setSelectedModuleId] =
    useState<string | null>(null)

  const [isModuleFormOpen, setIsModuleFormOpen] = useState(false)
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

  // MODULE MANAGEMENT

  const handleAddModule = () => {
    setSelectedModule(null)
    setIsModuleFormOpen(true)
  }

  const handleEditModule = (module: CourseModule) => {
    setSelectedModule(module)
    setIsModuleFormOpen(true)
  }

  const handleCloseModuleForm = () => {
    setIsModuleFormOpen(false)
    setSelectedModule(null)
  }

  const handleModuleSubmit = (data: CurriculumModuleFormData) => {
    if (selectedModule) {
      const { courseId: _courseId, ...updateInput } = data
      const result = updateModule(selectedModule.id, updateInput)

      if (!result.success) {
        window.alert(result.message)
        return
      }

      window.alert(result.message)
    } else {
      const result = createModule(data)

      if (!result.success) {
        window.alert(result.message)
        return
      }

      window.alert(result.message)
    }

    handleCloseModuleForm()
  }

  const handleDeleteModule = (moduleId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this module and its lessons?",
    )

    if (!confirmed) return

    const result = deleteModule(moduleId)
    window.alert(result.message)
  }

  const handleToggleModuleStatus = (module: CourseModule) => {
    const nextStatus =
      module.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"

    if (module.status === "ARCHIVED") {
      const result = updateModuleStatus(module.id, "DRAFT")
      window.alert(result.message)
      return
    }

    const message =
      nextStatus === "PUBLISHED"
        ? "Publish this module? All its lessons must already be published."
        : "Unpublish this module and move it back to draft?"

    if (!window.confirm(message)) return

    const result = updateModuleStatus(module.id, nextStatus)
    window.alert(result.message)
  }

  // LESSON MANAGEMENT

  const handleAddLesson = (moduleId: string) => {
    setSelectedLesson(null)
    setSelectedModuleId(moduleId)
    setIsLessonFormOpen(true)
  }

  const handleEditLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson)
    setSelectedModuleId(lesson.moduleId)
    setIsLessonFormOpen(true)
  }

  const handleCloseLessonForm = () => {
    setIsLessonFormOpen(false)
    setSelectedLesson(null)
    setSelectedModuleId(null)
  }

  const handleDeleteLesson = (lessonId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lesson?",
    )

    if (!confirmed) return

    const result = deleteLesson(lessonId)
    window.alert(result.message)
  }

  const handleToggleLessonStatus = (lesson: Lesson) => {
    const nextStatus =
      lesson.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"

    if (lesson.status === "ARCHIVED") {
      const result = updateLessonStatus(lesson.id, "DRAFT")
      window.alert(result.message)
      return
    }

    if (nextStatus === "PUBLISHED") {
      if (
        (lesson.type === "VIDEO" || lesson.type === "EXTERNAL_LINK") &&
        !lesson.videoUrl?.trim()
      ) {
        window.alert("Add a valid video or external link URL before publishing.")
        return
      }

      if (
        (lesson.type === "ARTICLE" || lesson.type === "DOCUMENT") &&
        !lesson.content?.trim()
      ) {
        window.alert("Add lesson content before publishing.")
        return
      }
    }

    const message =
      nextStatus === "PUBLISHED"
        ? "Publish this lesson?"
        : "Unpublish this lesson and move it back to draft?"

    if (!window.confirm(message)) return

    const result = updateLessonStatus(lesson.id, nextStatus)

    if (!result.success) {
      window.alert(result.message)
      return
    }

    // Keep the parent module in draft if one of its lessons is unpublished.
    const parentModule = modules.find(
      (module) => module.id === lesson.moduleId,
    )

    if (nextStatus === "DRAFT" && parentModule?.status === "PUBLISHED") {
      const moduleResult = updateModuleStatus(parentModule.id, "DRAFT")

      if (!moduleResult.success) {
        window.alert(moduleResult.message)
        return
      }
    }

    window.alert(result.message)
  }

  const handleLessonSubmit = (data: CurriculumLessonFormData) => {
    if (selectedLesson) {
      const { moduleId, ...updateInput } = data

      if (moduleId !== selectedLesson.moduleId) {
        window.alert(
          "Moving a lesson to another module is not supported here.",
        )
        return
      }

      const result = updateLesson(selectedLesson.id, updateInput)

      if (!result.success) {
        window.alert(result.message)
        return
      }

      window.alert(result.message)
    } else {
      const result = createLesson(data)

      if (!result.success) {
        window.alert(result.message)
        return
      }

      window.alert(result.message)
    }

    handleCloseLessonForm()
  }

  // RESOURCE MANAGEMENT

  const handleAddResource = (
    lessonId: string,
    resource: CurriculumResourceFormData,
  ) => {
    const result = addResource(lessonId, resource)
    window.alert(result.message)

    if (result.success) {
      const updatedLesson = useCurriculumStore
        .getState()
        .getCurriculumByCourseId(courseId)
        ?.modules.flatMap((module) => module.lessons)
        .find((item) => item.id === lessonId)

      if (updatedLesson) setSelectedLesson(updatedLesson)
    }
  }

  const handleRemoveResource = (
    lessonId: string,
    resourceId: string,
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this resource?",
    )

    if (!confirmed) return

    const result = removeResource(lessonId, resourceId)
    window.alert(result.message)

    if (result.success) {
      const updatedLesson = useCurriculumStore
        .getState()
        .getCurriculumByCourseId(courseId)
        ?.modules.flatMap((module) => module.lessons)
        .find((item) => item.id === lessonId)

      if (updatedLesson) setSelectedLesson(updatedLesson)
    }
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

        <button
          type="button"
          onClick={handleAddModule}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          Add Module
        </button>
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
              Add your first module to start building the curriculum.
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
                onAddLesson={handleAddLesson}
                onEditLesson={handleEditLesson}
                onDeleteLesson={handleDeleteLesson}
                onToggleLessonStatus={handleToggleLessonStatus}
                onToggleModuleStatus={handleToggleModuleStatus}
              />
            ))}
          </div>
        )}
      </section>

      {/* MODULE FORM MODAL */}

      {isModuleFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {selectedModule ? "Edit Module" : "Create Module"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Manage module information and publication status.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModuleForm}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
                aria-label="Close module form"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <ModuleForm
                key={selectedModule?.id ?? "new-module"}
                courseId={courseId}
                module={selectedModule}
                onSubmit={handleModuleSubmit}
                onCancel={handleCloseModuleForm}
              />
            </div>
          </div>
        </div>
      )}

      {/* LESSON FORM MODAL */}

      {isLessonFormOpen && selectedModuleId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {selectedLesson ? "Edit Lesson" : "Add New Lesson"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {selectedLesson
                    ? "Update lesson details and learning resources."
                    : "Add a new lesson to this course module."}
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
                key={`${selectedModuleId}-${selectedLesson?.id ?? "new"}`}
                moduleId={selectedModuleId}
                lesson={selectedLesson ?? undefined}
                onSubmit={handleLessonSubmit}
                onCancel={handleCloseLessonForm}
                onAddResource={handleAddResource}
                onRemoveResource={handleRemoveResource}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
