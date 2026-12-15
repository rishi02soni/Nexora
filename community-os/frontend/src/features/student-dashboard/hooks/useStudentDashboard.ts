import { useStudentStore } from "@/stores/student.store"
import { useCohortStore } from "@/stores/cohort.store"
import { useMentorStore } from "@/stores/mentor.store"

import type { StudentDashboardData } from "../types/dashboard.types"

import { buildStudentDashboard } from "../services/dashboard.service"

import { PREVIEW_STUDENT_ID } from "../data/dashboard.mock"

// ========================================
// Hook Result
// ========================================

interface UseStudentDashboardResult {
  data: StudentDashboardData | null
  error: string | null
  isPreview: boolean
}

// ========================================
// Student Dashboard Hook
// ========================================

export function useStudentDashboard(
  studentId: string = PREVIEW_STUDENT_ID
): UseStudentDashboardResult {

  // Reactive Store Subscriptions

  const students = useStudentStore(
    (state) => state.students
  )

  const cohorts = useCohortStore(
    (state) => state.cohorts
  )

  const mentors = useMentorStore(
    (state) => state.mentors
  )

  // Development Preview Protection

  if (!import.meta.env.DEV) {
    return {
      data: null,
      error:
        "Student dashboard requires backend integration.",
      isPreview: false,
    }
  }

  // Find Selected Student

  const student = students.find(
    (item) => item.id === studentId
  )

  if (!student) {
    return {
      data: null,
      error: "Student account was not found.",
      isPreview: true,
    }
  }

  // Account Status Validation

  if (student.status !== "ACTIVE") {
    return {
      data: null,
      error:
        "Dashboard access is available only for active students.",
      isPreview: true,
    }
  }

  // Build Centralized Dashboard Data

  try {
    const data = buildStudentDashboard({
      student,
      students,
      cohorts,
      mentors,
      isPreview: true,
    })

    return {
      data,
      error: null,
      isPreview: true,
    }
  } catch (error: unknown) {
    return {
      data: null,
      error:
        error instanceof Error
          ? error.message
          : "Unable to prepare student dashboard.",
      isPreview: true,
    }
  }
}