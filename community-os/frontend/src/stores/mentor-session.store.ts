
import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  mockMentorSessions,
} from "@/features/mentor-dashboard/data/mentor-dashboard.mock";

import type {
  MentorDashboardSession,
} from "@/features/mentor-dashboard/types/mentor-dashboard.types";

interface MentorSessionState {
  sessions: MentorDashboardSession[];

  createSession: (
    input: Omit<MentorDashboardSession, "id">
  ) => MentorDashboardSession;

  updateSession: (
    id: string,
    input: Partial<Omit<MentorDashboardSession, "id">>
  ) => void;

  cancelSession: (id: string) => void;

  updateSessionStatus: (
    id: string,
    status: MentorDashboardSession["status"]
  ) => void;

  getSessionById: (
    id: string
  ) => MentorDashboardSession | undefined;
}

function ensureDevelopmentMode() {
  if (!import.meta.env.DEV) {
    throw new Error("Mentor Sessions API is not connected.");
  }
}

export const useMentorSessionStore =
  create<MentorSessionState>()(
    persist(
      (set, get) => ({
        sessions: import.meta.env.DEV
          ? structuredClone(mockMentorSessions)
          : [],

        createSession: (input) => {
          ensureDevelopmentMode();

          if (!input.title.trim()) {
            throw new Error("Session title is required.");
          }

          if (
            new Date(input.endTime).getTime() <=
            new Date(input.startTime).getTime()
          ) {
            throw new Error(
              "Session end time must be after start time."
            );
          }

          const session: MentorDashboardSession = {
            ...input,
            id: crypto.randomUUID(),
          };

          set((state) => ({
            sessions: [session, ...state.sessions],
          }));

          return session;
        },

        updateSession: (id, input) => {
          ensureDevelopmentMode();

          const existing = get().sessions.find(
            (session) => session.id === id
          );

          if (!existing) {
            throw new Error("Session not found.");
          }

          const updated = {
            ...existing,
            ...input,
          };

          if (!updated.title.trim()) {
            throw new Error("Session title is required.");
          }

          if (
            new Date(updated.endTime).getTime() <=
            new Date(updated.startTime).getTime()
          ) {
            throw new Error(
              "Session end time must be after start time."
            );
          }

          set((state) => ({
            sessions: state.sessions.map((session) =>
              session.id === id ? updated : session
            ),
          }));
        },

        cancelSession: (id) => {
          ensureDevelopmentMode();

          const existing = get().sessions.find(
            (session) => session.id === id
          );

          if (!existing) {
            throw new Error("Session not found.");
          }

          if (existing.status === "COMPLETED") {
            throw new Error(
              "Completed sessions cannot be cancelled."
            );
          }

          set((state) => ({
            sessions: state.sessions.map((session) =>
              session.id === id
                ? { ...session, status: "CANCELLED" }
                : session
            ),
          }));
        },

        updateSessionStatus: (id, status) => {
          ensureDevelopmentMode();

          const existing = get().sessions.find(
            (session) => session.id === id
          );

          if (!existing) {
            throw new Error("Session not found.");
          }

          set((state) => ({
            sessions: state.sessions.map((session) =>
              session.id === id
                ? { ...session, status }
                : session
            ),
          }));
        },

        getSessionById: (id) =>
          get().sessions.find(
            (session) => session.id === id
          ),
      }),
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
  );
