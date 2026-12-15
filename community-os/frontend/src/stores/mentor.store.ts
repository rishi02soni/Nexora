
import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

import {
  mockMentors,
  createEmptyMentorPerformance,
} from "@/features/mentors/data/mentor.mock"

import {
  mentorSchema,
  type MentorFormData,
} from "@/features/mentors/schemas/mentor.schema"

import type {
  Mentor,
  MentorStatus,
  MentorStatistics,
  MentorAvailabilitySlot,
} from "@/features/mentors/types/mentor.types"

import { useCohortStore } from "@/stores/cohort.store"

import {
  getMentorCohortIds,
  synchronizeMentorCohortIds,
} from "@/features/mentors/services/mentor-assignment.service"

export type MentorResult =
  | { success: true; message: string }
  | { success: false; message: string }

interface MentorState {
  mentors: Mentor[]

  addMentor: (
    data: MentorFormData
  ) => MentorResult

  updateMentor: (
    id: string,
    data: MentorFormData
  ) => MentorResult

  deleteMentor: (
    id: string
  ) => MentorResult

  updateMentorStatus: (
    id: string,
    status: MentorStatus
  ) => MentorResult

  approveMentor: (
    id: string
  ) => MentorResult

  suspendMentor: (
    id: string
  ) => MentorResult

  activateMentor: (
    id: string
  ) => MentorResult

  updateAvailability: (
    id: string,
    availability: MentorAvailabilitySlot[]
  ) => MentorResult

  getMentorById: (
    id: string
  ) => Mentor | undefined

  getStatistics: () => MentorStatistics

  resetMentors: () => void
}

const allowedStatusTransitions: Record<
  MentorStatus,
  MentorStatus[]
> = {
  PENDING: ["ACTIVE"],
  ACTIVE: ["SUSPENDED", "INACTIVE"],
  SUSPENDED: ["ACTIVE"],
  INACTIVE: ["ACTIVE"],
}

function success(message: string): MentorResult {
  return { success: true, message }
}

function failure(message: string): MentorResult {
  return { success: false, message }
}

export const useMentorStore = create<MentorState>()(
  persist(
    (set, get) => ({
      mentors: import.meta.env.DEV
        ? structuredClone(mockMentors)
        : [],

      // Add Mentor
      addMentor: (data) => {
        if (!import.meta.env.DEV) {
          return failure("Mentor API is not connected.")
        }

        const result = mentorSchema.safeParse(data)

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ??
              "Invalid mentor data."
          )
        }

        const validated = result.data

        const emailExists = get().mentors.some(
          (mentor) =>
            mentor.email.toLowerCase() ===
            validated.email.toLowerCase()
        )

        if (emailExists) {
          return failure(
            "A mentor with this email already exists."
          )
        }

        if (validated.status !== "PENDING") {
          return failure(
            "New mentors must complete the approval process."
          )
        }

        if (validated.cohortIds.length > 0) {
          return failure(
            "Assign mentors through the Cohorts module."
          )
        }

        const now = new Date().toISOString()

        const newMentor: Mentor = {
          ...validated,
          id: crypto.randomUUID(),
          performance: createEmptyMentorPerformance(),
          joinedAt: now,
          updatedAt: now,
        }

        set((state) => ({
          mentors: [
            newMentor,
            ...state.mentors,
          ],
        }))

        return success(
          "Mentor added successfully."
        )
      },

      // Update Mentor
      updateMentor: (id, data) => {
        if (!import.meta.env.DEV) {
          return failure("Mentor API is not connected.")
        }

        const existing = get().getMentorById(id)

        if (!existing) {
          return failure("Mentor not found.")
        }

        const cohorts =
          useCohortStore.getState().cohorts

        const actualCohortIds =
          getMentorCohortIds(id, cohorts)

        if (data.status !== existing.status) {
          return failure(
            "Use dedicated account actions to change mentor status."
          )
        }

        // Cohort Store is the source of truth
        const result = mentorSchema.safeParse({
          ...data,
          cohortIds: actualCohortIds,
          status: existing.status,
        })

        if (!result.success) {
          return failure(
            result.error.issues[0]?.message ??
              "Invalid mentor data."
          )
        }

        const validated = result.data

        const emailExists = get().mentors.some(
          (mentor) =>
            mentor.id !== id &&
            mentor.email.toLowerCase() ===
              validated.email.toLowerCase()
        )

        if (emailExists) {
          return failure(
            "This email is already assigned to another mentor."
          )
        }

        if (
          actualCohortIds.length >
          validated.maxCohorts
        ) {
          return failure(
            "Maximum cohorts cannot be less than current assignments."
          )
        }

        if (
          validated.maxStudents <
          existing.performance.activeStudents
        ) {
          return failure(
            "Maximum students cannot be less than recorded active students."
          )
        }

        const now = new Date().toISOString()

        set((state) => ({
          mentors: state.mentors.map((mentor) =>
            mentor.id === id
              ? {
                  ...mentor,
                  ...validated,
                  updatedAt: now,
                }
              : mentor
          ),
        }))

        return success(
          "Mentor updated successfully."
        )
      },

      // Delete Mentor
      deleteMentor: (id) => {
        if (!import.meta.env.DEV) {
          return failure("Mentor API is not connected.")
        }

        const mentor = get().getMentorById(id)

        if (!mentor) {
          return failure("Mentor not found.")
        }

        const cohorts =
          useCohortStore.getState().cohorts

        const assignedCohorts = cohorts.filter(
          (cohort) =>
            cohort.mentorIds.includes(id)
        )

        if (assignedCohorts.length > 0) {
          return failure(
            `Remove the mentor from ${assignedCohorts.length} assigned cohort(s) before deletion.`
          )
        }

        if (
          mentor.performance.upcomingSessions > 0
        ) {
          return failure(
            "Reassign upcoming sessions before deleting this mentor."
          )
        }

        set((state) => ({
          mentors: state.mentors.filter(
            (item) => item.id !== id
          ),
        }))

        return success(
          "Mentor deleted successfully."
        )
      },

      // Update Mentor Status
      updateMentorStatus: (id, status) => {
        if (!import.meta.env.DEV) {
          return failure("Mentor API is not connected.")
        }

        const mentor = get().getMentorById(id)

        if (!mentor) {
          return failure("Mentor not found.")
        }

        if (mentor.status === status) {
          return failure(
            "Mentor already has this account status."
          )
        }

        if (
          !allowedStatusTransitions[
            mentor.status
          ].includes(status)
        ) {
          return failure(
            `Invalid status transition from ${mentor.status} to ${status}.`
          )
        }

        const now = new Date().toISOString()

        set((state) => ({
          mentors: state.mentors.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status,
                  updatedAt: now,
                  approvedAt:
                    item.approvedAt ??
                    (
                      status === "ACTIVE"
                        ? now
                        : undefined
                    ),
                }
              : item
          ),
        }))

        return success(
          "Mentor status updated successfully."
        )
      },

      // Approve Mentor
      approveMentor: (id) => {
        const mentor = get().getMentorById(id)

        if (!mentor) {
          return failure("Mentor not found.")
        }

        if (mentor.status !== "PENDING") {
          return failure(
            "Only pending mentors can be approved."
          )
        }

        return get().updateMentorStatus(
          id,
          "ACTIVE"
        )
      },

      // Suspend Mentor
      suspendMentor: (id) => {
        const mentor = get().getMentorById(id)

        if (!mentor) {
          return failure("Mentor not found.")
        }

        if (mentor.status !== "ACTIVE") {
          return failure(
            "Only active mentors can be suspended."
          )
        }

        return get().updateMentorStatus(
          id,
          "SUSPENDED"
        )
      },

      // Activate Mentor
      activateMentor: (id) => {
        const mentor = get().getMentorById(id)

        if (!mentor) {
          return failure("Mentor not found.")
        }

        if (
          mentor.status !== "SUSPENDED" &&
          mentor.status !== "INACTIVE"
        ) {
          return failure(
            "Only suspended or inactive mentors can be activated."
          )
        }

        return get().updateMentorStatus(
          id,
          "ACTIVE"
        )
      },

      // Update Weekly Availability
      updateAvailability: (id, availability) => {
        const mentor = get().getMentorById(id)

        if (!mentor) {
          return failure("Mentor not found.")
        }

        return get().updateMentor(id, {
          ...mentor,
          availability,
        })
      },

      // Get Individual Mentor
      getMentorById: (id) =>
        get().mentors.find(
          (mentor) => mentor.id === id
        ),

      // Dashboard Statistics
      getStatistics: () => {
        const mentors = get().mentors

        const totalReviews = mentors.reduce(
          (sum, mentor) =>
            sum + mentor.performance.totalReviews,
          0
        )

        const weightedRating = mentors.reduce(
          (sum, mentor) =>
            sum +
            mentor.performance.averageRating *
              mentor.performance.totalReviews,
          0
        )

        const averageRating =
          totalReviews > 0
            ? Number(
                (
                  weightedRating / totalReviews
                ).toFixed(2)
              )
            : 0

        return {
          totalMentors: mentors.length,

          activeMentors: mentors.filter(
            (mentor) =>
              mentor.status === "ACTIVE"
          ).length,

          pendingMentors: mentors.filter(
            (mentor) =>
              mentor.status === "PENDING"
          ).length,

          suspendedMentors: mentors.filter(
            (mentor) =>
              mentor.status === "SUSPENDED"
          ).length,

          inactiveMentors: mentors.filter(
            (mentor) =>
              mentor.status === "INACTIVE"
          ).length,

          totalSessions: mentors.reduce(
            (sum, mentor) =>
              sum + mentor.performance.totalSessions,
            0
          ),

          averageRating,

          totalMentoringHours: mentors.reduce(
            (sum, mentor) =>
              sum + mentor.performance.mentoringHours,
            0
          ),
        }
      },

      // Protected Development Reset
      resetMentors: () => {
        if (!import.meta.env.DEV) return

        const cohorts =
          useCohortStore.getState().cohorts

        const assignedIds = new Set(
          cohorts.flatMap(
            (cohort) => cohort.mentorIds
          )
        )

        const resetRecords =
          structuredClone(mockMentors)

        const preservedMentors =
          get().mentors.filter(
            (mentor) =>
              assignedIds.has(mentor.id) ||
              mentor.performance.upcomingSessions > 0
          )

        const preservedIds = new Set(
          preservedMentors.map(
            (mentor) => mentor.id
          )
        )

        const nextMentors = [
          ...resetRecords.filter(
            (mentor) =>
              !preservedIds.has(mentor.id)
          ),
          ...preservedMentors,
        ]

        set({
          mentors: synchronizeMentorCohortIds(
            nextMentors,
            cohorts
          ),
        })
      },
    }),

    {
      name: "nexora-mentors-v1",

      version: 1,

      storage: createJSONStorage(
        () => localStorage
      ),

      skipHydration: !import.meta.env.DEV,

      partialize: (state) => ({
        mentors: import.meta.env.DEV
          ? state.mentors
          : [],
      }),
    }
  )
)
