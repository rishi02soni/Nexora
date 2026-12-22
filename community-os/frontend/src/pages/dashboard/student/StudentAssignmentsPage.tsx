
import { useState } from "react";

import {
  GraduationCap,
  AlertCircle,
  ShieldCheck,
  Users,
  Info,
  ClipboardList,
  ArrowLeft,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useStudentStore } from "@/stores/student.store";

import { useStudentDashboard } from "@/features/student-dashboard/hooks/useStudentDashboard";

import { PREVIEW_STUDENT_ID } from "@/features/student-dashboard/data/dashboard.mock";

import PendingAssignments from "@/features/student-dashboard/components/PendingAssignments";

// ========================================
// Dashboard Empty State
// ========================================

function DashboardUnavailable({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex min-h-100 items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10">
          <AlertCircle
            size={30}
            className="text-amber-400"
          />
        </div>

        <h2 className="text-lg font-semibold text-white">
          Assignments Unavailable
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          {message}
        </p>
      </div>
    </div>
  );
}

// ========================================
// Development Student Assignments Workspace
// ========================================

function StudentAssignmentsPreview() {
  const students = useStudentStore(
    (state) => state.students
  );

  const [selectedStudentId, setSelectedStudentId] =
    useState(PREVIEW_STUDENT_ID);

  // Active Students

  const activeStudents = students
    .filter((student) => student.status === "ACTIVE")
    .sort((first, second) =>
      first.fullName.localeCompare(second.fullName)
    );

  // Resolve Selected Student

  const selectedStudent =
    activeStudents.find(
      (student) => student.id === selectedStudentId
    ) ?? activeStudents[0];

  const resolvedStudentId = selectedStudent?.id ?? "";

  // Centralized Student Dashboard Data

  const { data, error } = useStudentDashboard(
    resolvedStudentId
  );

  return (
    <div className="mx-auto w-full min-w-0 max-w-400 space-y-6">

      {/* Workspace Header */}

      <section className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
              <GraduationCap
                size={23}
                className="text-indigo-400"
              />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white">
                Student Assignments Workspace
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Manage submissions, deadlines and mentor feedback.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5">
            <ShieldCheck
              size={14}
              className="text-amber-400"
            />

            <span className="text-[11px] font-medium text-amber-400">
              Development Only
            </span>
          </div>
        </div>

        {/* Student Selector */}

        <div className="mt-5 flex flex-wrap items-end gap-4">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="assignment-preview-student"
              className="mb-2 block text-xs font-medium text-zinc-400"
            >
              Select Student
            </label>

            <select
              id="assignment-preview-student"
              value={resolvedStudentId}
              disabled={activeStudents.length === 0}
              onChange={(event) =>
                setSelectedStudentId(event.target.value)
              }
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 outline-none transition-colors focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {activeStudents.length === 0 && (
                <option value="">
                  No active students available
                </option>
              )}

              {activeStudents.map((student) => (
                <option
                  key={student.id}
                  value={student.id}
                >
                  {student.fullName} — {student.email}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3">
            <Users
              size={17}
              className="text-emerald-400"
            />

            <span className="text-xs text-zinc-400">
              {activeStudents.length} Active Students
            </span>
          </div>
        </div>

        {/* Preview Notice */}

        <div className="mt-4 flex items-start gap-2">
          <Info
            size={14}
            className="mt-0.5 shrink-0 text-zinc-500"
          />

          <p className="text-[11px] leading-relaxed text-zinc-500">
            Development preview only. Student selection does not
            authenticate or impersonate a real user.
          </p>
        </div>
      </section>

      {/* Page Heading */}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardList
                size={22}
                className="text-violet-400"
              />

              <h1 className="text-2xl font-bold text-white">
                My Assignments
              </h1>
            </div>

            <p className="mt-2 text-sm text-zinc-500">
              View tasks, submit your work and track evaluations.
            </p>
          </div>

          <Link
            to="/dev/student"
            className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800"
          >
            <ArrowLeft size={14} />
            Dashboard
          </Link>
        </div>
      </section>

      {/* Assignment Content */}

      {data ? (
        <PendingAssignments
          key={data.student.id}
          cohorts={data.cohorts}
          studentId={data.student.id}
          isPreview={true}
        />
      ) : (
        <DashboardUnavailable
          message={
            error ??
            "No student assignment data is available."
          }
        />
      )}
    </div>
  );
}

// ========================================
// Main Student Assignments Page
// ========================================

export default function StudentAssignmentsPage() {
  if (import.meta.env.DEV) {
    return <StudentAssignmentsPreview />;
  }

  return (
    <DashboardUnavailable
      message="Secure assignment access will be available after backend authentication and API integration."
    />
  );
}
