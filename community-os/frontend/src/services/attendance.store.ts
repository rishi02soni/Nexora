
import { create } from "zustand";
import { persist } from "zustand/middleware";

// ========================================
// Attendance Types
// ========================================

export type AttendanceStatus =
  | "PRESENT"
  | "ABSENT"
  | "LATE"
  | "EXCUSED";

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  cohortId: string;
  studentId: string;
  status: AttendanceStatus;
  markedBy: string;
  markedAt: string;
  updatedAt: string;
}

export interface MarkAttendanceInput {
  sessionId: string;
  cohortId: string;
  studentId: string;
  status: AttendanceStatus;
}

interface AttendanceState {
  records: AttendanceRecord[];

  markAttendance: (
    sessionId: string,
    cohortId: string,
    markedBy: string,
    entries: Array<{
      studentId: string;
      status: AttendanceStatus;
    }>
  ) => void;

  getAttendanceBySession: (
    sessionId: string
  ) => AttendanceRecord[];

  getAttendanceByStudent: (
    studentId: string
  ) => AttendanceRecord[];

  getStudentAttendancePercentage: (
    studentId: string
  ) => number;

  getSessionAttendanceCount: (
    sessionId: string
  ) => {
    present: number;
    absent: number;
    late: number;
    excused: number;
    total: number;
  };

  deleteSessionAttendance: (
    sessionId: string
  ) => void;
}

// ========================================
// Development Protection
// ========================================

function ensureDevelopmentMode() {
  if (!import.meta.env.DEV) {
    throw new Error(
      "Attendance API is not connected."
    );
  }
}

// ========================================
// Attendance Store
// ========================================

export const useAttendanceStore =
  create<AttendanceState>()(
    persist(
      (set, get) => ({
        records: [],

        // ========================================
        // Mark / Update Attendance
        // ========================================

        markAttendance: (
          sessionId,
          cohortId,
          markedBy,
          entries
        ) => {
          ensureDevelopmentMode();

          if (!sessionId || !cohortId || !markedBy) {
            throw new Error(
              "Session, cohort and mentor are required."
            );
          }

          if (!entries.length) {
            throw new Error(
              "At least one student is required."
            );
          }

          const studentIds = new Set<string>();

          for (const entry of entries) {
            if (!entry.studentId) {
              throw new Error(
                "Invalid student ID."
              );
            }

            if (studentIds.has(entry.studentId)) {
              throw new Error(
                "Duplicate student attendance entry."
              );
            }

            studentIds.add(entry.studentId);
          }

          const now = new Date().toISOString();

          set((state) => {
            const updatedRecords = [...state.records];

            for (const entry of entries) {
              const existingIndex =
                updatedRecords.findIndex(
                  (record) =>
                    record.sessionId === sessionId &&
                    record.studentId === entry.studentId
                );

              if (existingIndex >= 0) {
                const existing =
                  updatedRecords[existingIndex];

                updatedRecords[existingIndex] = {
                  ...existing,
                  cohortId,
                  status: entry.status,
                  markedBy,
                  updatedAt: now,
                };
              } else {
                updatedRecords.push({
                  id: crypto.randomUUID(),
                  sessionId,
                  cohortId,
                  studentId: entry.studentId,
                  status: entry.status,
                  markedBy,
                  markedAt: now,
                  updatedAt: now,
                });
              }
            }

            return {
              records: updatedRecords,
            };
          });
        },

        // ========================================
        // Get Session Attendance
        // ========================================

        getAttendanceBySession: (sessionId) =>
          get().records.filter(
            (record) =>
              record.sessionId === sessionId
          ),

        // ========================================
        // Get Student Attendance
        // ========================================

        getAttendanceByStudent: (studentId) =>
          get().records.filter(
            (record) =>
              record.studentId === studentId
          ),

        // ========================================
        // Calculate Student Attendance Percentage
        // ========================================

        getStudentAttendancePercentage: (studentId) => {
          const records = get().records.filter(
            (record) =>
              record.studentId === studentId &&
              record.status !== "EXCUSED"
          );

          if (!records.length) return 0;

          const attended = records.filter(
            (record) =>
              record.status === "PRESENT" ||
              record.status === "LATE"
          ).length;

          return Math.round(
            (attended / records.length) * 100
          );
        },

        // ========================================
        // Session Attendance Summary
        // ========================================

        getSessionAttendanceCount: (sessionId) => {
          const records = get().records.filter(
            (record) =>
              record.sessionId === sessionId
          );

          return {
            present: records.filter(
              (record) => record.status === "PRESENT"
            ).length,

            absent: records.filter(
              (record) => record.status === "ABSENT"
            ).length,

            late: records.filter(
              (record) => record.status === "LATE"
            ).length,

            excused: records.filter(
              (record) => record.status === "EXCUSED"
            ).length,

            total: records.length,
          };
        },

        // ========================================
        // Delete Session Attendance
        // ========================================

        deleteSessionAttendance: (sessionId) => {
          ensureDevelopmentMode();

          set((state) => ({
            records: state.records.filter(
              (record) =>
                record.sessionId !== sessionId
            ),
          }));
        },
      }),

      {
        name: "nexora-attendance-v1",

        skipHydration: !import.meta.env.DEV,

        partialize: (state) => ({
          records: import.meta.env.DEV
            ? state.records
            : [],
        }),
      }
    )
  );
