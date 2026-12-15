
import type { Cohort } from "@/features/cohorts/types/cohort.types"
import type { Mentor } from "@/features/mentors/types/mentor.types"

export type MentorAssignmentResult =
  | { success: true; message: string }
  | { success: false; message: string }

interface ValidateAssignmentInput {
  cohorts: Cohort[]
  mentors: Mentor[]
  cohortId?: string
  previousMentorIds: string[]
  nextMentorIds: string[]
}

export function getMentorCohortIds(
  mentorId: string,
  cohorts: Cohort[]
): string[] {
  return cohorts
    .filter((cohort) =>
      cohort.mentorIds.includes(mentorId)
    )
    .map((cohort) => cohort.id)
}

export function getMentorAssignedCohorts(
  mentorId: string,
  cohorts: Cohort[]
): Cohort[] {
  return cohorts.filter((cohort) =>
    cohort.mentorIds.includes(mentorId)
  )
}

export function getActiveMentorCohorts(
  mentorId: string,
  cohorts: Cohort[]
): Cohort[] {
  return getMentorAssignedCohorts(
    mentorId,
    cohorts
  ).filter(
    (cohort) =>
      cohort.status === "ACTIVE" ||
      cohort.status === "UPCOMING"
  )
}

export function validateMentorAssignment({
  cohorts,
  mentors,
  cohortId,
  previousMentorIds,
  nextMentorIds,
}: ValidateAssignmentInput): MentorAssignmentResult {
  if (!import.meta.env.DEV) {
    return {
      success: false,
      message: "Mentor assignment API is not connected.",
    }
  }

  if (
    new Set(nextMentorIds).size !==
    nextMentorIds.length
  ) {
    return {
      success: false,
      message: "Duplicate mentor assignments are not allowed.",
    }
  }

  const addedMentorIds = nextMentorIds.filter(
    (id) => !previousMentorIds.includes(id)
  )

  for (const mentorId of addedMentorIds) {
    const mentor = mentors.find(
      (item) => item.id === mentorId
    )

    if (!mentor) {
      return {
        success: false,
        message: `Mentor ${mentorId} does not exist.`,
      }
    }

    if (mentor.status !== "ACTIVE") {
      return {
        success: false,
        message: `${mentor.fullName} must be active before assignment.`,
      }
    }

    const assignedCohorts =
      getMentorAssignedCohorts(
        mentorId,
        cohorts
      ).filter(
        (cohort) => cohort.id !== cohortId
      )

    if (
      assignedCohorts.length >= mentor.maxCohorts
    ) {
      return {
        success: false,
        message: `${mentor.fullName} has reached the maximum cohort capacity.`,
      }
    }
  }

  return {
    success: true,
    message: "Mentor assignment is valid.",
  }
}

export function synchronizeMentorCohortIds(
  mentors: Mentor[],
  cohorts: Cohort[]
): Mentor[] {
  const now = new Date().toISOString()

  let changed = false

  const synchronized = mentors.map((mentor) => {
    const cohortIds = getMentorCohortIds(
      mentor.id,
      cohorts
    )

    const hasChanged =
      mentor.cohortIds.length !== cohortIds.length ||
      cohortIds.some(
        (id) => !mentor.cohortIds.includes(id)
      )

    if (!hasChanged) {
      return mentor
    }

    changed = true

    return {
      ...mentor,
      cohortIds,
      updatedAt: now,
    }
  })

  return changed ? synchronized : mentors
}

export function getAssignableMentors(
  mentors: Mentor[],
  cohorts: Cohort[],
  currentCohortId?: string
): Mentor[] {
  return mentors.filter((mentor) => {
    if (mentor.status !== "ACTIVE") {
      return false
    }

    const assignedCohorts =
      getMentorAssignedCohorts(
        mentor.id,
        cohorts
      ).filter(
        (cohort) =>
          cohort.id !== currentCohortId
      )

    return (
      assignedCohorts.length <
      mentor.maxCohorts
    )
  })
}
