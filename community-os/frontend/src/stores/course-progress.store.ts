import { create } from "zustand"
import { persist } from "zustand/middleware"

// ========================================
// Types
// ========================================

export interface CourseProgress {
  courseId: string
  completedLessonIds: string[]
  lastAccessedLessonId: string | null
  updatedAt: string
}

interface CourseProgressState {
  progress: Record<string, CourseProgress>

  markLessonComplete: (
    courseId: string,
    lessonId: string
  ) => void

  markLessonIncomplete: (
    courseId: string,
    lessonId: string
  ) => void

  setLastAccessedLesson: (
    courseId: string,
    lessonId: string
  ) => void

  isLessonCompleted: (
    courseId: string,
    lessonId: string
  ) => boolean

  getCompletedLessons: (
    courseId: string
  ) => string[]

  getCourseProgress: (
    courseId: string,
    totalLessons: number
  ) => number

  resetCourseProgress: (
    courseId: string
  ) => void
}

// ========================================
// Helper
// ========================================

function createEmptyProgress(
  courseId: string
): CourseProgress {
  return {
    courseId,
    completedLessonIds: [],
    lastAccessedLessonId: null,
    updatedAt: new Date().toISOString(),
  }
}

// ========================================
// Course Progress Store
// ========================================

export const useCourseProgressStore =
  create<CourseProgressState>()(
    persist(
      (set, get) => ({

        progress: {},

        // Mark lesson as completed

        markLessonComplete: (
          courseId,
          lessonId
        ) => {
          set((state) => {
            const current =
              state.progress[courseId] ??
              createEmptyProgress(courseId)

            const completedLessonIds =
              current.completedLessonIds.includes(lessonId)
                ? current.completedLessonIds
                : [
                    ...current.completedLessonIds,
                    lessonId,
                  ]

            return {
              progress: {
                ...state.progress,
                [courseId]: {
                  ...current,
                  completedLessonIds,
                  lastAccessedLessonId: lessonId,
                  updatedAt: new Date().toISOString(),
                },
              },
            }
          })
        },

        // Mark lesson as incomplete

        markLessonIncomplete: (
          courseId,
          lessonId
        ) => {
          set((state) => {
            const current =
              state.progress[courseId] ??
              createEmptyProgress(courseId)

            return {
              progress: {
                ...state.progress,
                [courseId]: {
                  ...current,
                  completedLessonIds:
                    current.completedLessonIds.filter(
                      (id) => id !== lessonId
                    ),
                  updatedAt: new Date().toISOString(),
                },
              },
            }
          })
        },

        // Save last accessed lesson

        setLastAccessedLesson: (
          courseId,
          lessonId
        ) => {
          set((state) => {
            const current =
              state.progress[courseId] ??
              createEmptyProgress(courseId)

            return {
              progress: {
                ...state.progress,
                [courseId]: {
                  ...current,
                  lastAccessedLessonId: lessonId,
                  updatedAt: new Date().toISOString(),
                },
              },
            }
          })
        },

        // Check lesson completion

        isLessonCompleted: (
          courseId,
          lessonId
        ) => {
          return (
            get().progress[courseId]
              ?.completedLessonIds
              .includes(lessonId) ?? false
          )
        },

        // Get completed lesson IDs

        getCompletedLessons: (courseId) => {
          return (
            get().progress[courseId]
              ?.completedLessonIds ?? []
          )
        },

        // Calculate course progress percentage

        getCourseProgress: (
          courseId,
          totalLessons
        ) => {
          if (totalLessons <= 0) return 0

          const completed =
            get().progress[courseId]
              ?.completedLessonIds.length ?? 0

          return Math.min(
            100,
            Math.round(
              (completed / totalLessons) * 100
            )
          )
        },

        // Reset course progress

        resetCourseProgress: (courseId) => {
          set((state) => {
            const updatedProgress = {
              ...state.progress,
            }

            delete updatedProgress[courseId]

            return {
              progress: updatedProgress,
            }
          })
        },
      }),
      {
        name: "nexora-course-progress-v1",
      }
    )
  )