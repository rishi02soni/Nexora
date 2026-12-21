
import { create } from "zustand"
import {
  persist,
  createJSONStorage,
} from "zustand/middleware"

import {
  mockCurriculum,
} from "@/features/curriculum/data/curriculum.mock"

import {
  createModuleSchema,
  updateModuleSchema,
  createLessonSchema,
  updateLessonSchema,
  createResourceSchema,
} from "@/features/curriculum/schemas/curriculum.schema"

import type {
  CourseCurriculum,
  CourseModule,
  Lesson,
  LearningResource,
  CreateModuleInput,
  UpdateModuleInput,
  CreateLessonInput,
  UpdateLessonInput,
  CreateResourceInput,
  ModuleStatus,
  LessonStatus,
} from "@/features/curriculum/types/curriculum.types"

// ========================================
// Result Types
// ========================================

export type CurriculumResult =
  | {
      success: true
      message: string
      module?: CourseModule
      lesson?: Lesson
      resource?: LearningResource
    }
  | {
      success: false
      message: string
    }

// ========================================
// Store Interface
// ========================================

interface CurriculumState {
  curriculums: CourseCurriculum[]

  getCurriculumByCourseId: (
    courseId: string
  ) => CourseCurriculum | undefined

  getModuleById: (
    moduleId: string
  ) => CourseModule | undefined

  getLessonById: (
    lessonId: string
  ) => Lesson | undefined

  createModule: (
    input: CreateModuleInput
  ) => CurriculumResult

  updateModule: (
    moduleId: string,
    input: UpdateModuleInput
  ) => CurriculumResult

  deleteModule: (
    moduleId: string
  ) => CurriculumResult

  updateModuleStatus: (
    moduleId: string,
    status: ModuleStatus
  ) => CurriculumResult

  reorderModules: (
    courseId: string,
    orderedIds: string[]
  ) => CurriculumResult

  createLesson: (
    input: CreateLessonInput
  ) => CurriculumResult

  updateLesson: (
    lessonId: string,
    input: UpdateLessonInput
  ) => CurriculumResult

  deleteLesson: (
    lessonId: string
  ) => CurriculumResult

  updateLessonStatus: (
    lessonId: string,
    status: LessonStatus
  ) => CurriculumResult

  reorderLessons: (
    moduleId: string,
    orderedIds: string[]
  ) => CurriculumResult

  addResource: (
    lessonId: string,
    input: CreateResourceInput
  ) => CurriculumResult

  removeResource: (
    lessonId: string,
    resourceId: string
  ) => CurriculumResult
}

// ========================================
// Utility Functions
// ========================================

function success(
  message: string,
  data?: {
    module?: CourseModule
    lesson?: Lesson
    resource?: LearningResource
  }
): CurriculumResult {
  return {
    success: true,
    message,
    ...data,
  }
}

function failure(message: string): CurriculumResult {
  return {
    success: false,
    message,
  }
}

function isDevelopmentMode(): boolean {
  return import.meta.env.DEV
}

function createId(): string {
  return crypto.randomUUID()
}

function getNow(): string {
  return new Date().toISOString()
}

// ========================================
// Curriculum Store
// ========================================

export const useCurriculumStore = create<CurriculumState>()(
  persist(
    (set, get) => ({
      // =====================================
      // INITIAL STATE
      // =====================================

      curriculums: import.meta.env.DEV
        ? structuredClone(mockCurriculum)
        : [],

      // =====================================
      // GETTERS
      // =====================================

      getCurriculumByCourseId: (courseId) =>
        get().curriculums.find(
          (item) => item.courseId === courseId
        ),

      getModuleById: (moduleId) => {
        for (const curriculum of get().curriculums) {
          const module = curriculum.modules.find(
            (item) => item.id === moduleId
          )

          if (module) return module
        }

        return undefined
      },

      getLessonById: (lessonId) => {
        for (const curriculum of get().curriculums) {
          for (const module of curriculum.modules) {
            const lesson = module.lessons.find(
              (item) => item.id === lessonId
            )

            if (lesson) return lesson
          }
        }

        return undefined
      },

      // =====================================
      // MODULE MANAGEMENT
      // =====================================

      createModule: (input) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const result = createModuleSchema.safeParse(input)

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ??
              "Invalid module data."
          )
        }

        const curriculum = get().getCurriculumByCourseId(
          input.courseId
        )

        if (!curriculum) {
          return failure("Course curriculum not found.")
        }

        const titleExists = curriculum.modules.some(
          (module) =>
            module.title.toLowerCase() ===
            result.data.title.toLowerCase()
        )

        if (titleExists) {
          return failure(
            "A module with this title already exists."
          )
        }

        const now = getNow()

        const newModule: CourseModule = {
          ...result.data,
          id: createId(),
          lessons: [],
          createdAt: now,
          updatedAt: now,
        }

        set((state) => ({
          curriculums: state.curriculums.map((item) =>
            item.courseId === input.courseId
              ? {
                  ...item,
                  modules: [
                    ...item.modules,
                    newModule,
                  ],
                  updatedAt: now,
                }
              : item
          ),
        }))

        return success(
          "Module created successfully.",
          { module: newModule }
        )
      },

      updateModule: (moduleId, input) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const existing = get().getModuleById(moduleId)

        if (!existing) {
          return failure("Module not found.")
        }

        if (existing.status === "ARCHIVED") {
          return failure("Archived modules cannot be edited.")
        }

        const result = updateModuleSchema.safeParse({
          title: existing.title,
          description: existing.description,
          status: existing.status,
          order: existing.order,
          ...input,
        })

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ??
              "Invalid module data."
          )
        }

        const titleExists = get()
          .getCurriculumByCourseId(existing.courseId)
          ?.modules.some(
            (module) =>
              module.id !== moduleId &&
              module.title.toLowerCase() ===
                result.data.title?.toLowerCase()
          )

        if (titleExists) {
          return failure(
            "Another module already uses this title."
          )
        }

        const now = getNow()

        const updatedModule: CourseModule = {
          ...existing,
          ...result.data,
          updatedAt: now,
        }

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.map((module) =>
              module.id === moduleId
                ? updatedModule
                : module
            ),
            updatedAt:
              curriculum.modules.some(
                (module) => module.id === moduleId
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success(
          "Module updated successfully.",
          { module: updatedModule }
        )
      },

      deleteModule: (moduleId) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const existing = get().getModuleById(moduleId)

        if (!existing) {
          return failure("Module not found.")
        }

        const now = getNow()

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.filter(
              (module) => module.id !== moduleId
            ),
            updatedAt:
              curriculum.modules.some(
                (module) => module.id === moduleId
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success(
          "Module and its lessons deleted successfully."
        )
      },

      updateModuleStatus: (moduleId, status) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const existing = get().getModuleById(moduleId)

        if (!existing) {
          return failure("Module not found.")
        }

        if (
          status === "PUBLISHED" &&
          (
            existing.lessons.length === 0 ||
            existing.lessons.some(
              (lesson) => lesson.status !== "PUBLISHED"
            )
          )
        ) {
          return failure(
            "Add and publish all lessons before publishing this module."
          )
        }

        const now = getNow()

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.map((module) =>
              module.id === moduleId
                ? {
                    ...module,
                    status,
                    updatedAt: now,
                  }
                : module
            ),
            updatedAt:
              curriculum.modules.some(
                (module) => module.id === moduleId
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success(
          `Module status updated to ${status}.`
        )
      },

      reorderModules: (courseId, orderedIds) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const curriculum = get().getCurriculumByCourseId(courseId)

        if (!curriculum) {
          return failure("Course curriculum not found.")
        }

        if (
          orderedIds.length !== curriculum.modules.length ||
          new Set(orderedIds).size !== orderedIds.length ||
          orderedIds.some(
            (id) =>
              !curriculum.modules.some(
                (module) => module.id === id
              )
          )
        ) {
          return failure("Invalid module ordering.")
        }

        const moduleMap = new Map(
          curriculum.modules.map((module) => [
            module.id,
            module,
          ])
        )

        const now = getNow()

        const reordered = orderedIds.map(
          (id, index) => ({
            ...moduleMap.get(id)!,
            order: index + 1,
            updatedAt: now,
          })
        )

        set((state) => ({
          curriculums: state.curriculums.map((item) =>
            item.courseId === courseId
              ? {
                  ...item,
                  modules: reordered,
                  updatedAt: now,
                }
              : item
          ),
        }))

        return success("Modules reordered successfully.")
      },

      // =====================================
      // LESSON MANAGEMENT
      // =====================================

      createLesson: (input) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const result = createLessonSchema.safeParse(input)

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ??
              "Invalid lesson data."
          )
        }

        const module = get().getModuleById(input.moduleId)

        if (!module) {
          return failure("Module not found.")
        }

        if (module.status === "ARCHIVED") {
          return failure(
            "Cannot add lessons to an archived module."
          )
        }

        const titleExists = module.lessons.some(
          (lesson) =>
            lesson.title.toLowerCase() ===
            result.data.title.toLowerCase()
        )

        if (titleExists) {
          return failure(
            "A lesson with this title already exists in this module."
          )
        }

        const now = getNow()

        const newLesson: Lesson = {
          ...result.data,
          id: createId(),
          resources: [],
          createdAt: now,
          updatedAt: now,
        }

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.map((item) =>
              item.id === input.moduleId
                ? {
                    ...item,
                    lessons: [
                      ...item.lessons,
                      newLesson,
                    ],
                    updatedAt: now,
                  }
                : item
            ),
            updatedAt:
              curriculum.modules.some(
                (item) => item.id === input.moduleId
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success(
          "Lesson created successfully.",
          { lesson: newLesson }
        )
      },

      updateLesson: (lessonId, input) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const existing = get().getLessonById(lessonId)

        if (!existing) {
          return failure("Lesson not found.")
        }

        if (existing.status === "ARCHIVED") {
          return failure("Archived lessons cannot be edited.")
        }

        const result = updateLessonSchema.safeParse({
          title: existing.title,
          description: existing.description,
          type: existing.type,
          status: existing.status,
          durationMinutes: existing.durationMinutes,
          videoUrl: existing.videoUrl,
          content: existing.content,
          order: existing.order,
          isPreview: existing.isPreview,
          ...input,
        })

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ??
              "Invalid lesson data."
          )
        }

        const updatedLesson: Lesson = {
          ...existing,
          ...result.data,
          updatedAt: getNow(),
        }

        const now = getNow()

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.map((module) => ({
              ...module,
              lessons: module.lessons.map((lesson) =>
                lesson.id === lessonId
                  ? updatedLesson
                  : lesson
              ),
              updatedAt:
                module.lessons.some(
                  (lesson) => lesson.id === lessonId
                )
                  ? now
                  : module.updatedAt,
            })),
            updatedAt:
              curriculum.modules.some((module) =>
                module.lessons.some(
                  (lesson) => lesson.id === lessonId
                )
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success(
          "Lesson updated successfully.",
          { lesson: updatedLesson }
        )
      },

      deleteLesson: (lessonId) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const existing = get().getLessonById(lessonId)

        if (!existing) {
          return failure("Lesson not found.")
        }

        const now = getNow()

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.map((module) => ({
              ...module,
              lessons: module.lessons.filter(
                (lesson) => lesson.id !== lessonId
              ),
              updatedAt:
                module.lessons.some(
                  (lesson) => lesson.id === lessonId
                )
                  ? now
                  : module.updatedAt,
            })),
            updatedAt:
              curriculum.modules.some((module) =>
                module.lessons.some(
                  (lesson) => lesson.id === lessonId
                )
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success("Lesson deleted successfully.")
      },

      updateLessonStatus: (lessonId, status) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const existing = get().getLessonById(lessonId)

        if (!existing) {
          return failure("Lesson not found.")
        }

        const now = getNow()

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.map((module) => ({
              ...module,
              lessons: module.lessons.map((lesson) =>
                lesson.id === lessonId
                  ? {
                      ...lesson,
                      status,
                      updatedAt: now,
                    }
                  : lesson
              ),
              updatedAt:
                module.lessons.some(
                  (lesson) => lesson.id === lessonId
                )
                  ? now
                  : module.updatedAt,
            })),
            updatedAt:
              curriculum.modules.some((module) =>
                module.lessons.some(
                  (lesson) => lesson.id === lessonId
                )
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success(
          `Lesson status updated to ${status}.`
        )
      },

      reorderLessons: (moduleId, orderedIds) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const module = get().getModuleById(moduleId)

        if (!module) {
          return failure("Module not found.")
        }

        if (
          orderedIds.length !== module.lessons.length ||
          new Set(orderedIds).size !== orderedIds.length ||
          orderedIds.some(
            (id) =>
              !module.lessons.some(
                (lesson) => lesson.id === id
              )
          )
        ) {
          return failure("Invalid lesson ordering.")
        }

        const lessonMap = new Map(
          module.lessons.map((lesson) => [
            lesson.id,
            lesson,
          ])
        )

        const now = getNow()

        const reordered = orderedIds.map(
          (id, index) => ({
            ...lessonMap.get(id)!,
            order: index + 1,
            updatedAt: now,
          })
        )

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.map((item) =>
              item.id === moduleId
                ? {
                    ...item,
                    lessons: reordered,
                    updatedAt: now,
                  }
                : item
            ),
            updatedAt:
              curriculum.modules.some(
                (item) => item.id === moduleId
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success("Lessons reordered successfully.")
      },

      // =====================================
      // LEARNING RESOURCE MANAGEMENT
      // =====================================

      addResource: (lessonId, input) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const result = createResourceSchema.safeParse(input)

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ??
              "Invalid resource data."
          )
        }

        const lesson = get().getLessonById(lessonId)

        if (!lesson) {
          return failure("Lesson not found.")
        }

        const resource: LearningResource = {
          ...result.data,
          id: createId(),
          createdAt: getNow(),
        }

        const now = getNow()

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.map((module) => ({
              ...module,
              lessons: module.lessons.map((item) =>
                item.id === lessonId
                  ? {
                      ...item,
                      resources: [
                        ...item.resources,
                        resource,
                      ],
                      updatedAt: now,
                    }
                  : item
              ),
              updatedAt:
                module.lessons.some(
                  (item) => item.id === lessonId
                )
                  ? now
                  : module.updatedAt,
            })),
            updatedAt:
              curriculum.modules.some((module) =>
                module.lessons.some(
                  (item) => item.id === lessonId
                )
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success(
          "Learning resource added successfully.",
          { resource }
        )
      },

      removeResource: (lessonId, resourceId) => {
        if (!isDevelopmentMode()) {
          return failure("Curriculum API is not connected.")
        }

        const lesson = get().getLessonById(lessonId)

        if (!lesson) {
          return failure("Lesson not found.")
        }

        if (
          !lesson.resources.some(
            (resource) => resource.id === resourceId
          )
        ) {
          return failure("Learning resource not found.")
        }

        const now = getNow()

        set((state) => ({
          curriculums: state.curriculums.map((curriculum) => ({
            ...curriculum,
            modules: curriculum.modules.map((module) => ({
              ...module,
              lessons: module.lessons.map((item) =>
                item.id === lessonId
                  ? {
                      ...item,
                      resources: item.resources.filter(
                        (resource) => resource.id !== resourceId
                      ),
                      updatedAt: now,
                    }
                  : item
              ),
              updatedAt:
                module.lessons.some(
                  (item) => item.id === lessonId
                )
                  ? now
                  : module.updatedAt,
            })),
            updatedAt:
              curriculum.modules.some((module) =>
                module.lessons.some(
                  (item) => item.id === lessonId
                )
              )
                ? now
                : curriculum.updatedAt,
          })),
        }))

        return success("Learning resource removed successfully.")
      },
    }),

    // =====================================
    // PERSISTENCE
    // =====================================

    {
      name: "nexora-curriculum-v1",
      version: 1,

      storage: createJSONStorage(
        () => localStorage
      ),

      skipHydration: !import.meta.env.DEV,

      partialize: (state) => ({
        curriculums: import.meta.env.DEV
          ? state.curriculums
          : [],
      }),
    }
  )
)
