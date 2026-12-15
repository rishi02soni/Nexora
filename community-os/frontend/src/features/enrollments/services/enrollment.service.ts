
import { useCohortStore } from "@/stores/cohort.store"

import type {
  StudentStatus,
} from "@/features/students/types/student.types"

export type EnrollmentResult =
  | { success: true; message: string }
  | { success: false; message: string }

interface EnrollmentChange {
  previousCohortIds: string[]
  nextCohortIds: string[]
  studentStatus: StudentStatus
}

export function validateEnrollmentChange({
  previousCohortIds,
  nextCohortIds,
  studentStatus,
}: EnrollmentChange): EnrollmentResult {
  if (!import.meta.env.DEV) {
    return {
      success: false,
      message: "Enrollment API is not connected.",
    }
  }

  const cohorts = useCohortStore.getState().cohorts

  if (
    new Set(nextCohortIds).size !== nextCohortIds.length
  ) {
    return {
      success: false,
      message: "Duplicate cohort enrollment is not allowed.",
    }
  }

  const addedIds = nextCohortIds.filter(
    (id) => !previousCohortIds.includes(id)
  )

  if (
    addedIds.length > 0 &&
    studentStatus !== "ACTIVE"
  ) {
    return {
      success: false,
      message: "Only active students can enroll in cohorts.",
    }
  }

  for (const id of addedIds) {
    const cohort = cohorts.find(
      (item) => item.id === id
    )

    if (!cohort) {
      return {
        success: false,
        message: "Selected cohort does not exist.",
      }
    }

    if (
      cohort.status !== "ACTIVE" &&
      cohort.status !== "UPCOMING"
    ) {
      return {
        success: false,
        message: `${cohort.name} is not accepting enrollments.`,
      }
    }

    if (
      cohort.enrolledStudents >= cohort.capacity
    ) {
      return {
        success: false,
        message: `${cohort.name} has reached its maximum capacity.`,
      }
    }
  }

  return {
    success: true,
    message: "Enrollment validation successful.",
  }
}

export function syncEnrollmentCounts(
  previousCohortIds: string[],
  nextCohortIds: string[]
): void {
  if (!import.meta.env.DEV) {
    throw new Error("Enrollment API is not connected.")
  }

  const addedIds = new Set(
    nextCohortIds.filter(
      (id) => !previousCohortIds.includes(id)
    )
  )

  const removedIds = new Set(
    previousCohortIds.filter(
      (id) => !nextCohortIds.includes(id)
    )
  )

  if (
    addedIds.size === 0 &&
    removedIds.size === 0
  ) {
    return
  }

  const now = new Date().toISOString()

  useCohortStore.setState((state) => ({
    cohorts: state.cohorts.map((cohort) => {
      const increment = addedIds.has(cohort.id)
        ? 1
        : 0

      const decrement = removedIds.has(cohort.id)
        ? 1
        : 0

      const difference = increment - decrement

      if (difference === 0) {
        return cohort
      }

      return {
        ...cohort,
        enrolledStudents: Math.max(
          0,
          cohort.enrolledStudents + difference
        ),
        updatedAt: now,
      }
    }),
  }))
}
