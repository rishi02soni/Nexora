
import { create } from "zustand"
import {
  persist,
  createJSONStorage,
} from "zustand/middleware"

import { mockCourses } from "@/features/courses/data/course.mock"

import {
  courseSchema,
} from "@/features/courses/schemas/course.schema"

import type {
  Course,
  CourseStatus,
  CreateCourseInput,
  UpdateCourseInput,
} from "@/features/courses/types/course.types"

export type CourseResult =
  | {
      success: true
      message: string
      course?: Course
    }
  | {
      success: false
      message: string
    }

interface CourseState {
  courses: Course[]

  createCourse: (input: CreateCourseInput) => CourseResult
  updateCourse: (id: string, input: UpdateCourseInput) => CourseResult
  deleteCourse: (id: string) => CourseResult
  publishCourse: (id: string) => CourseResult
  archiveCourse: (id: string) => CourseResult
  restoreCourse: (id: string) => CourseResult
  getCourseById: (id: string) => Course | undefined
  updateCourseStatus: (id: string, status: CourseStatus) => CourseResult
}

function success(message: string, course?: Course): CourseResult {
  return {
    success: true,
    message,
    course,
  }
}

function failure(message: string): CourseResult {
  return {
    success: false,
    message,
  }
}

function ensureDevelopmentMode(): boolean {
  return import.meta.env.DEV
}

export const useCourseStore = create<CourseState>()(
  persist(
    (set, get) => ({
      courses: import.meta.env.DEV
        ? structuredClone(mockCourses)
        : [],

      // Create Course
      createCourse: (input) => {
        if (!ensureDevelopmentMode()) {
          return failure("Course API is not connected.")
        }

        const result = courseSchema.safeParse(input)

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ?? "Invalid course data."
          )
        }

        const validated = result.data

        const titleExists = get().courses.some(
          (course) =>
            course.title.toLowerCase() === validated.title.toLowerCase()
        )

        if (titleExists) {
          return failure("A course with this title already exists.")
        }

        const now = new Date().toISOString()

        const newCourse: Course = {
          ...validated,
          id: crypto.randomUUID(),
          createdAt: now,
          updatedAt: now,
        }

        set((state) => ({
          courses: [newCourse, ...state.courses],
        }))

        return success("Course created successfully.", newCourse)
      },

      // Update Course
      updateCourse: (id, input) => {
        if (!ensureDevelopmentMode()) {
          return failure("Course API is not connected.")
        }

        const existing = get().getCourseById(id)

        if (!existing) {
          return failure("Course not found.")
        }

        if (existing.status === "ARCHIVED") {
          return failure("Archived courses cannot be edited.")
        }

        const result = courseSchema.safeParse({
          ...existing,
          ...input,
        })

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ?? "Invalid course data."
          )
        }

        const validated = result.data

        const titleExists = get().courses.some(
          (course) =>
            course.id !== id &&
            course.title.toLowerCase() === validated.title.toLowerCase()
        )

        if (titleExists) {
          return failure("Another course already uses this title.")
        }

        const updatedCourse: Course = {
          ...existing,
          ...validated,
          updatedAt: new Date().toISOString(),
        }

        set((state) => ({
          courses: state.courses.map((course) =>
            course.id === id ? updatedCourse : course
          ),
        }))

        return success("Course updated successfully.", updatedCourse)
      },

      // Delete Course
      deleteCourse: (id) => {
        if (!ensureDevelopmentMode()) {
          return failure("Course API is not connected.")
        }

        const course = get().getCourseById(id)

        if (!course) {
          return failure("Course not found.")
        }

        if (course.status === "PUBLISHED") {
          return failure(
            "Published courses should be archived instead of deleted."
          )
        }

        set((state) => ({
          courses: state.courses.filter((item) => item.id !== id),
        }))

        return success("Course deleted successfully.")
      },

      // Publish Course
      publishCourse: (id) => {
        const course = get().getCourseById(id)

        if (!course) {
          return failure("Course not found.")
        }

        if (course.status !== "DRAFT") {
          return failure("Only draft courses can be published.")
        }

        return get().updateCourseStatus(id, "PUBLISHED")
      },

      // Archive Course
      archiveCourse: (id) => {
        const course = get().getCourseById(id)

        if (!course) {
          return failure("Course not found.")
        }

        if (course.status === "ARCHIVED") {
          return failure("Course is already archived.")
        }

        return get().updateCourseStatus(id, "ARCHIVED")
      },

      // Restore Archived Course to Draft
      restoreCourse: (id) => {
        if (!ensureDevelopmentMode()) {
          return failure("Course API is not connected.")
        }

        const course = get().getCourseById(id)

        if (!course) {
          return failure("Course not found.")
        }

        if (course.status !== "ARCHIVED") {
          return failure("Only archived courses can be restored.")
        }

        return get().updateCourseStatus(id, "DRAFT")
      },

      // Update Course Status
      updateCourseStatus: (id, status) => {
        if (!ensureDevelopmentMode()) {
          return failure("Course API is not connected.")
        }

        const existing = get().getCourseById(id)

        if (!existing) {
          return failure("Course not found.")
        }

        const updatedCourse: Course = {
          ...existing,
          status,
          updatedAt: new Date().toISOString(),
        }

        set((state) => ({
          courses: state.courses.map((course) =>
            course.id === id ? updatedCourse : course
          ),
        }))

        return success(`Course status updated to ${status}.`, updatedCourse)
      },

      // Get Individual Course
      getCourseById: (id) =>
        get().courses.find((course) => course.id === id),
    }),

    {
      name: "nexora-courses-v1",
      version: 1,

      storage: createJSONStorage(() => localStorage),

      skipHydration: !import.meta.env.DEV,

      partialize: (state) => ({
        courses: import.meta.env.DEV ? state.courses : [],
      }),
    }
  )
)
