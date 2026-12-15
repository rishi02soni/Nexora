
import { create } from "zustand"
import { persist } from "zustand/middleware"

import { mockCohorts } from "@/features/cohorts/data/cohort.mock"

import type {
  Cohort,
  CreateCohortInput,
  UpdateCohortInput,
} from "@/features/cohorts/types/cohort.types"

import {
  cohortSchema,
} from "@/features/cohorts/schemas/cohort.schema"

import { useMentorStore } from "@/stores/mentor.store"

import {
  validateMentorAssignment,
} from "@/features/mentors/services/mentor-assignment.service"

interface CohortState {
  cohorts: Cohort[]

  createCohort: (
    input: CreateCohortInput
  ) => Cohort

  updateCohort: (
    id: string,
    input: UpdateCohortInput
  ) => void

  deleteCohort: (id: string) => void

  archiveCohort: (id: string) => void

  getCohortById: (
    id: string
  ) => Cohort | undefined

  resetCohorts: () => void
}

function generateInvitationCode() {
  return `NX-${crypto
    .randomUUID()
    .replace(/-/g, "")
    .slice(0, 12)
    .toUpperCase()}`
}

function ensureDevelopmentMode() {
  if (!import.meta.env.DEV) {
    throw new Error(
      "Cohort API is not connected"
    )
  }
}

export const useCohortStore = create<CohortState>()(
  persist(
    (set, get) => ({
      cohorts: import.meta.env.DEV
        ? structuredClone(mockCohorts)
        : [],

      // Create Cohort
      createCohort: (input) => {
        ensureDevelopmentMode()

        const validated =
          cohortSchema.parse(input)

        const assignmentResult =
          validateMentorAssignment({
            cohorts: get().cohorts,
            mentors:
              useMentorStore.getState().mentors,
            previousMentorIds: [],
            nextMentorIds: validated.mentorIds,
          })

        if (!assignmentResult.success) {
          throw new Error(
            assignmentResult.message
          )
        }

        const now = new Date().toISOString()

        const cohort: Cohort = {
          ...validated,
          id: crypto.randomUUID(),
          enrolledStudents: 0,
          progress: 0,
          invitationCode:
            generateInvitationCode(),
          createdAt: now,
          updatedAt: now,
        }

        set((state) => ({
          cohorts: [
            cohort,
            ...state.cohorts,
          ],
        }))

        return cohort
      },

      // Update Cohort
      updateCohort: (id, input) => {
        ensureDevelopmentMode()

        const existing = get().cohorts.find(
          (cohort) => cohort.id === id
        )

        if (!existing) {
          throw new Error("Cohort not found")
        }

        const validated = cohortSchema.parse({
          ...existing,
          ...input,
        })

        if (
          validated.capacity <
          existing.enrolledStudents
        ) {
          throw new Error(
            "Capacity cannot be less than enrolled students"
          )
        }

        const assignmentResult =
          validateMentorAssignment({
            cohorts: get().cohorts,
            mentors:
              useMentorStore.getState().mentors,
            cohortId: id,
            previousMentorIds:
              existing.mentorIds,
            nextMentorIds:
              validated.mentorIds,
          })

        if (!assignmentResult.success) {
          throw new Error(
            assignmentResult.message
          )
        }

        set((state) => ({
          cohorts: state.cohorts.map(
            (cohort) =>
              cohort.id === id
                ? {
                    ...cohort,
                    ...validated,
                    updatedAt:
                      new Date().toISOString(),
                  }
                : cohort
          ),
        }))
      },

      // Delete Cohort
      deleteCohort: (id) => {
        ensureDevelopmentMode()

        const cohort = get().cohorts.find(
          (item) => item.id === id
        )

        if (!cohort) {
          throw new Error("Cohort not found")
        }

        if (cohort.enrolledStudents > 0) {
          throw new Error(
            "Archive cohorts with enrolled students instead"
          )
        }

        set((state) => ({
          cohorts: state.cohorts.filter(
            (item) => item.id !== id
          ),
        }))
      },

      // Archive Cohort
      archiveCohort: (id) => {
        get().updateCohort(id, {
          status: "ARCHIVED",
        })
      },

      // Get Individual Cohort
      getCohortById: (id) =>
        get().cohorts.find(
          (cohort) => cohort.id === id
        ),

      // Disable Independent Reset
      resetCohorts: () => {
        ensureDevelopmentMode()

        throw new Error(
          "Independent cohort reset is disabled to protect mentor assignments and student enrollments."
        )
      },
    }),

    {
      name: "nexora-dev-cohorts-v1",

      skipHydration: !import.meta.env.DEV,

      partialize: (state) => ({
        cohorts: import.meta.env.DEV
          ? state.cohorts
          : [],
      }),
    }
  )
)
