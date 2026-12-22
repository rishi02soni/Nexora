
import { create } from "zustand"
import { persist } from "zustand/middleware"

import {
  mockMentorSessions,
} from "@/features/mentor-dashboard/data/mentor-dashboard.mock"

import type {
  MentorDashboardSession,
  MentorSessionStatus,
} from "@/features/mentor-dashboard/types/mentor-dashboard.types"

// ========================================
// Session Store Interface
// ========================================

interface MentorSessionState {
  sessions: MentorDashboardSession[]

  createSession: (
    input: Omit<MentorDashboardSession, "id">
  ) => MentorDashboardSession

  updateSession: (
    id: string,
    input: Partial<Omit<MentorDashboardSession, "id">>
  ) => void

  cancelSession: (id: string) => void

  updateSessionStatus: (
    id: string,
    status: MentorSessionStatus
  ) => void

  getSessionById: (
    id: string
  ) => MentorDashboardSession | undefined
}

// ========================================
// Development Protection
// ========================================

function ensureDevelopmentMode() {
  if (!import.meta.env.DEV) {
    throw new Error(
      "Mentor Sessions API is not connected."
    )
  }
}

// ========================================
// Session Validation
// ========================================

function validateSession(
  session: Pick<
    MentorDashboardSession,
    | "title"
    | "startTime"
    | "endTime"
    | "maxAttendees"
    | "attendeeCount"
  >
) {
  if (!session.title.trim()) {
    throw new Error("Session title is required.")
  }

  const start = new Date(session.startTime).getTime()
  const end = new Date(session.endTime).getTime()

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end)
  ) {
    throw new Error("Invalid session date or time.")
  }

  if (end <= start) {
    throw new Error(
      "Session end time must be after start time."
    )
  }

  if (
    !Number.isInteger(session.maxAttendees) ||
    session.maxAttendees < 1
  ) {
    throw new Error(
      "Maximum attendees must be at least 1."
    )
  }

  if (
    !Number.isInteger(session.attendeeCount) ||
    session.attendeeCount < 0
  ) {
    throw new Error(
      "Attendee count cannot be negative."
    )
  }

  if (
    session.attendeeCount > session.maxAttendees
  ) {
    throw new Error(
      "Maximum attendees cannot be less than current attendees."
    )
  }
}

// ========================================
// Allowed Status Transitions
// ========================================

const allowedStatusTransitions: Record<
  MentorSessionStatus,
  MentorSessionStatus[]
> = {
  UPCOMING: ["LIVE", "CANCELLED"],
  LIVE: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
}

// ========================================
// Session Store
// ========================================

export const useMentorSessionStore =
  create<MentorSessionState>()(
    persist(
      (set, get) => ({
        sessions: import.meta.env.DEV
          ? structuredClone(mockMentorSessions)
          : [],

        // ========================================
        // Create Session
        // ========================================

        createSession: (input) => {
          ensureDevelopmentMode()

          const session: MentorDashboardSession = {
            ...input,
            id: crypto.randomUUID(),
          }

          validateSession(session)

          set((state) => ({
            sessions: [
              session,
              ...state.sessions,
            ],
          }))

          return session
        },

        // ========================================
        // Update Session
        // ========================================

        updateSession: (id, input) => {
          ensureDevelopmentMode()

          const existing = get().sessions.find(
            (session) => session.id === id
          )

          if (!existing) {
            throw new Error("Session not found.")
          }

          if (
            existing.status === "COMPLETED" ||
            existing.status === "CANCELLED"
          ) {
            throw new Error(
              "Completed or cancelled sessions cannot be edited."
            )
          }

if (
  input.status !== undefined ||
  input.attendeeCount !== undefined
) {
  throw new Error(
    "Session status and attendance cannot be changed through the edit operation."
  )
}

          const updated: MentorDashboardSession = {
            ...existing,
            ...input,
          }

          validateSession(updated)

          set((state) => ({
            sessions: state.sessions.map(
              (session) =>
                session.id === id
                  ? updated
                  : session
            ),
          }))
        },

        // ========================================
        // Cancel Session
        // ========================================

        cancelSession: (id) => {
          ensureDevelopmentMode()

          const existing = get().sessions.find(
            (session) => session.id === id
          )

          if (!existing) {
            throw new Error("Session not found.")
          }

          if (
            existing.status === "COMPLETED" ||
            existing.status === "CANCELLED"
          ) {
            throw new Error(
              "This session cannot be cancelled."
            )
          }

          set((state) => ({
            sessions: state.sessions.map(
              (session) =>
                session.id === id
                  ? {
                      ...session,
                      status: "CANCELLED",
                    }
                  : session
            ),
          }))
        },

        // ========================================
        // Update Session Status
        // ========================================

        updateSessionStatus: (id, status) => {
          ensureDevelopmentMode()

          const existing = get().sessions.find(
            (session) => session.id === id
          )

          if (!existing) {
            throw new Error("Session not found.")
          }

          if (
            !allowedStatusTransitions[
              existing.status
            ].includes(status)
          ) {
            throw new Error(
              `Invalid session status transition: ${existing.status} to ${status}.`
            )
          }

          set((state) => ({
            sessions: state.sessions.map(
              (session) =>
                session.id === id
                  ? {
                      ...session,
                      status,
                    }
                  : session
            ),
          }))
        },

        // ========================================
        // Get Session By ID
        // ========================================

        getSessionById: (id) =>
          get().sessions.find(
            (session) => session.id === id
          ),
      }),

      // ========================================
      // Persistence
      // ========================================

      {
        name: "nexora-mentor-sessions-v1",

        skipHydration: !import.meta.env.DEV,

        partialize: (state) => ({
          sessions: import.meta.env.DEV
            ? state.sessions
            : [],
        }),
      }
    )
  )
