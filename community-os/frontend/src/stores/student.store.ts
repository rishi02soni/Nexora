
import { create } from "zustand"
import {
  persist,
  createJSONStorage,
} from "zustand/middleware"

import {
  mockStudents,
  createEmptyPerformance,
} from "@/features/students/data/student.mock"

import {
  studentSchema,
  type StudentFormData,
} from "@/features/students/schemas/student.schema"

import type {
  Student,
  StudentStatus,
  StudentStatistics,
} from "@/features/students/types/student.types"

import {
  validateEnrollmentChange,
  syncEnrollmentCounts,
} from "@/features/enrollments/services/enrollment.service"

// ========================================
// Student Result
// ========================================

export type StudentResult =
  | { success: true; message: string }
  | { success: false; message: string }

// ========================================
// Student State
// ========================================

interface StudentState {
  students: Student[]

  addStudent: (data: StudentFormData) => StudentResult

  updateStudent: (
    id: string,
    data: StudentFormData
  ) => StudentResult

  deleteStudent: (id: string) => StudentResult

  updateStudentStatus: (
    id: string,
    status: StudentStatus
  ) => StudentResult

  approveStudent: (id: string) => StudentResult

  suspendStudent: (id: string) => StudentResult

  activateStudent: (id: string) => StudentResult

  enrollStudent: (
    studentId: string,
    cohortId: string
  ) => StudentResult

  removeStudentFromCohort: (
    studentId: string,
    cohortId: string
  ) => StudentResult

  getStudentById: (
    id: string
  ) => Student | undefined

  getStatistics: () => StudentStatistics

  resetStudents: () => void
}

// ========================================
// Result Helpers
// ========================================

function success(message: string): StudentResult {
  return { success: true, message }
}

function failure(message: string): StudentResult {
  return { success: false, message }
}

// ========================================
// Persisted Data Migration
// ========================================

interface PersistedStudentData {
  students?: Student[]
}

function migrateStudentData(
  persistedState: unknown,
  version: number
): PersistedStudentData {
  const persisted =
    (persistedState ?? {}) as PersistedStudentData

  if (version < 2) {
    const mockStudentsById = new Map(
      mockStudents.map((student) => [
        student.id,
        student,
      ])
    )

    const migratedStudents = (
      persisted.students ?? []
    ).map((student) => {
      const sourceStudent =
        mockStudentsById.get(student.id)

      if (!sourceStudent) {
        return student
      }

      return {
        ...sourceStudent,
        ...student,

        // Preserve existing non-empty assignments.
        // Restore mock assignments only when empty.
        cohortIds:
          student.cohortIds?.length > 0
            ? student.cohortIds
            : sourceStudent.cohortIds,
      }
    })

    return {
      ...persisted,
      students: migratedStudents,
    }
  }

  return persisted
}

// ========================================
// Student Store
// ========================================

export const useStudentStore = create<StudentState>()(
  persist(
    (set, get) => ({
      students: import.meta.env.DEV
        ? structuredClone(mockStudents)
        : [],

      // ======================================
      // Add Student
      // ======================================

      addStudent: (data) => {
        if (!import.meta.env.DEV) {
          return failure("Student API is not connected.")
        }

        const result = studentSchema.safeParse(data)

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ??
              "Invalid student data."
          )
        }

        const validated = result.data

        const emailExists = get().students.some(
          (student) =>
            student.email.toLowerCase() ===
            validated.email.toLowerCase()
        )

        if (emailExists) {
          return failure(
            "A student with this email already exists."
          )
        }

        const enrollmentResult =
          validateEnrollmentChange({
            previousCohortIds: [],
            nextCohortIds: validated.cohortIds,
            studentStatus: validated.status,
          })

        if (!enrollmentResult.success) {
          return enrollmentResult
        }

        const now = new Date().toISOString()

        const newStudent: Student = {
          ...validated,
          id: crypto.randomUUID(),
          codingProfiles: [],
          performance: createEmptyPerformance(),
          joinedAt: now,
          updatedAt: now,
        }

        set((state) => ({
          students: [
            newStudent,
            ...state.students,
          ],
        }))

        syncEnrollmentCounts(
          [],
          newStudent.cohortIds
        )

        return success("Student added successfully.")
      },

      // ======================================
      // Update Student
      // ======================================

      updateStudent: (id, data) => {
        if (!import.meta.env.DEV) {
          return failure("Student API is not connected.")
        }

        const existing = get().getStudentById(id)

        if (!existing) {
          return failure("Student not found.")
        }

        const result = studentSchema.safeParse(data)

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ??
              "Invalid student data."
          )
        }

        const validated = result.data

        const emailExists = get().students.some(
          (student) =>
            student.id !== id &&
            student.email.toLowerCase() ===
              validated.email.toLowerCase()
        )

        if (emailExists) {
          return failure(
            "This email is already assigned to another student."
          )
        }

        const enrollmentResult =
          validateEnrollmentChange({
            previousCohortIds: existing.cohortIds,
            nextCohortIds: validated.cohortIds,
            studentStatus: validated.status,
          })

        if (!enrollmentResult.success) {
          return enrollmentResult
        }

        set((state) => ({
          students: state.students.map((student) =>
            student.id === id
              ? {
                  ...student,
                  ...validated,
                  updatedAt: new Date().toISOString(),
                }
              : student
          ),
        }))

        syncEnrollmentCounts(
          existing.cohortIds,
          validated.cohortIds
        )

        return success("Student updated successfully.")
      },

      // ======================================
      // Delete Student
      // ======================================

      deleteStudent: (id) => {
        if (!import.meta.env.DEV) {
          return failure("Student API is not connected.")
        }

        const student = get().getStudentById(id)

        if (!student) {
          return failure("Student not found.")
        }

        if (student.cohortIds.length > 0) {
          return failure(
            "Remove the student from all cohorts before deletion."
          )
        }

        set((state) => ({
          students: state.students.filter(
            (item) => item.id !== id
          ),
        }))

        return success("Student deleted successfully.")
      },

      // ======================================
      // Update Account Status
      // ======================================

      updateStudentStatus: (id, status) => {
        if (!import.meta.env.DEV) {
          return failure("Student API is not connected.")
        }

        const student = get().getStudentById(id)

        if (!student) {
          return failure("Student not found.")
        }

        if (student.status === status) {
          return failure(
            "Student already has this account status."
          )
        }

        set((state) => ({
          students: state.students.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status,
                  updatedAt: new Date().toISOString(),
                }
              : item
          ),
        }))

        return success(
          "Student status updated successfully."
        )
      },

      // ======================================
      // Approve Student
      // ======================================

      approveStudent: (id) => {
        const student = get().getStudentById(id)

        if (!student) {
          return failure("Student not found.")
        }

        if (student.status !== "PENDING") {
          return failure(
            "Only pending students can be approved."
          )
        }

        return get().updateStudentStatus(
          id,
          "ACTIVE"
        )
      },

      // ======================================
      // Suspend Student
      // ======================================

      suspendStudent: (id) => {
        const student = get().getStudentById(id)

        if (!student) {
          return failure("Student not found.")
        }

        if (student.status !== "ACTIVE") {
          return failure(
            "Only active students can be suspended."
          )
        }

        return get().updateStudentStatus(
          id,
          "SUSPENDED"
        )
      },

      // ======================================
      // Activate Student
      // ======================================

      activateStudent: (id) => {
        const student = get().getStudentById(id)

        if (!student) {
          return failure("Student not found.")
        }

        if (
          student.status !== "SUSPENDED" &&
          student.status !== "INACTIVE"
        ) {
          return failure(
            "Only suspended or inactive students can be activated."
          )
        }

        return get().updateStudentStatus(
          id,
          "ACTIVE"
        )
      },

      // ======================================
      // Enroll Student
      // ======================================

      enrollStudent: (studentId, cohortId) => {
        const student =
          get().getStudentById(studentId)

        if (!student) {
          return failure("Student not found.")
        }

        if (!cohortId.trim()) {
          return failure("Invalid cohort.")
        }

        if (student.cohortIds.includes(cohortId)) {
          return failure(
            "Student is already enrolled in this cohort."
          )
        }

        const nextCohortIds = [
          ...student.cohortIds,
          cohortId,
        ]

        const enrollmentResult =
          validateEnrollmentChange({
            previousCohortIds: student.cohortIds,
            nextCohortIds,
            studentStatus: student.status,
          })

        if (!enrollmentResult.success) {
          return enrollmentResult
        }

        set((state) => ({
          students: state.students.map((item) =>
            item.id === studentId
              ? {
                  ...item,
                  cohortIds: nextCohortIds,
                  updatedAt: new Date().toISOString(),
                }
              : item
          ),
        }))

        syncEnrollmentCounts(
          student.cohortIds,
          nextCohortIds
        )

        return success(
          "Student enrolled successfully."
        )
      },

      // ======================================
      // Remove Student From Cohort
      // ======================================

      removeStudentFromCohort: (
        studentId,
        cohortId
      ) => {
        const student =
          get().getStudentById(studentId)

        if (!student) {
          return failure("Student not found.")
        }

        if (!student.cohortIds.includes(cohortId)) {
          return failure(
            "Student is not enrolled in this cohort."
          )
        }

        const nextCohortIds =
          student.cohortIds.filter(
            (id) => id !== cohortId
          )

        const enrollmentResult =
          validateEnrollmentChange({
            previousCohortIds: student.cohortIds,
            nextCohortIds,
            studentStatus: student.status,
          })

        if (!enrollmentResult.success) {
          return enrollmentResult
        }

        set((state) => ({
          students: state.students.map((item) =>
            item.id === studentId
              ? {
                  ...item,
                  cohortIds: nextCohortIds,
                  updatedAt: new Date().toISOString(),
                }
              : item
          ),
        }))

        syncEnrollmentCounts(
          student.cohortIds,
          nextCohortIds
        )

        return success(
          "Student removed from cohort."
        )
      },

      // ======================================
      // Get Student
      // ======================================

      getStudentById: (id) =>
        get().students.find(
          (student) => student.id === id
        ),

      // ======================================
      // Calculate Statistics
      // ======================================

      getStatistics: () => {
        const students = get().students

        const totalStudents = students.length

        const averageProgress =
          totalStudents === 0
            ? 0
            : Math.round(
                students.reduce(
                  (sum, student) =>
                    sum +
                    student.performance.courseProgress,
                  0
                ) / totalStudents
              )

        return {
          totalStudents,

          activeStudents: students.filter(
            (student) =>
              student.status === "ACTIVE"
          ).length,

          pendingStudents: students.filter(
            (student) =>
              student.status === "PENDING"
          ).length,

          suspendedStudents: students.filter(
            (student) =>
              student.status === "SUSPENDED"
          ).length,

          inactiveStudents: students.filter(
            (student) =>
              student.status === "INACTIVE"
          ).length,

          averageProgress,
        }
      },

      // ======================================
      // Reset Development Data
      // ======================================

      resetStudents: () => {
        if (!import.meta.env.DEV) return

        for (const student of get().students) {
          syncEnrollmentCounts(
            student.cohortIds,
            []
          )
        }

        const initialStudents =
          structuredClone(mockStudents)

        set({
          students: initialStudents,
        })

        for (const student of initialStudents) {
          syncEnrollmentCounts(
            [],
            student.cohortIds
          )
        }
      },
    }),

    // ======================================
    // Zustand Persist Configuration
    // ======================================

    {
      name: "nexora-students-v1",

      version: 2,

      migrate: migrateStudentData,

      storage: createJSONStorage(
        () => localStorage
      ),

      skipHydration: !import.meta.env.DEV,

      partialize: (state) => ({
        students: import.meta.env.DEV
          ? state.students
          : [],
      }),
    }
  )
)
