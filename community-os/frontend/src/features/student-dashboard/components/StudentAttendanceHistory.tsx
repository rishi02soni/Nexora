
import { useMemo } from "react";

import {
  ClipboardCheck,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock3,
  AlertCircle,
  Users,
} from "lucide-react";

import {
  useAttendanceStore,
  type AttendanceStatus,
} from "@/services/attendance.store";

import { useMentorSessionStore } from "@/stores/mentor-session.store";

// ========================================
// Component Props
// ========================================

interface StudentAttendanceHistoryProps {
  studentId: string;
  cohorts: Array<{
    id: string;
    name: string;
  }>;
}

// ========================================
// Attendance Status Styles
// ========================================

const statusStyles: Record<AttendanceStatus, string> = {
  PRESENT:
    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",

  ABSENT:
    "bg-red-500/10 text-red-400 border-red-500/20",

  LATE:
    "bg-amber-500/10 text-amber-400 border-amber-500/20",

  EXCUSED:
    "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

// ========================================
// Date Formatter
// ========================================

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ========================================
// Student Attendance History
// ========================================

function StudentAttendanceHistory({
  studentId,
  cohorts,
}: StudentAttendanceHistoryProps) {
  const records = useAttendanceStore(
    (state) => state.records
  );

  const sessions = useMentorSessionStore(
    (state) => state.sessions
  );

  // ========================================
  // Student Attendance Records
  // ========================================

  const attendance = useMemo(() => {
    return records
      .filter(
        (record) => record.studentId === studentId
      )
      .sort(
        (a, b) =>
          new Date(b.markedAt).getTime() -
          new Date(a.markedAt).getTime()
      );
  }, [records, studentId]);

  // ========================================
  // Attendance Summary
  // ========================================

  const summary = useMemo(() => {
    const present = attendance.filter(
      (record) => record.status === "PRESENT"
    ).length;

    const absent = attendance.filter(
      (record) => record.status === "ABSENT"
    ).length;

    const late = attendance.filter(
      (record) => record.status === "LATE"
    ).length;

    const excused = attendance.filter(
      (record) => record.status === "EXCUSED"
    ).length;

    const total = attendance.length;

    const eligibleTotal = total - excused;

    const percentage =
      eligibleTotal > 0
        ? Math.round(
            ((present + late) / eligibleTotal) * 100
          )
        : 0;

    return {
      present,
      absent,
      late,
      excused,
      total,
      percentage,
    };
  }, [attendance]);

  // ========================================
  // Render
  // ========================================

  return (
    <section className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">

      {/* Header */}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
            <ClipboardCheck size={21} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Attendance Overview
            </h2>

            <p className="text-xs text-zinc-500">
              Track your session participation.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-2">
          <p className="text-xs text-indigo-300">
            Attendance Percentage
          </p>

          <p className="text-2xl font-bold text-white">
            {summary.percentage}%
          </p>
        </div>

      </div>

      {/* Attendance Statistics */}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        {[
          {
            label: "Present",
            value: summary.present,
            icon: CheckCircle2,
            color: "text-emerald-400",
          },
          {
            label: "Absent",
            value: summary.absent,
            icon: XCircle,
            color: "text-red-400",
          },
          {
            label: "Late",
            value: summary.late,
            icon: Clock3,
            color: "text-amber-400",
          },
          {
            label: "Excused",
            value: summary.excused,
            icon: AlertCircle,
            color: "text-blue-400",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-500">
                  {item.label}
                </p>

                <Icon
                  size={17}
                  className={item.color}
                />
              </div>

              <p className="mt-2 text-2xl font-bold text-white">
                {item.value}
              </p>
            </div>
          );
        })}

      </div>

      {/* Attendance History */}

      <div>

        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-white">
            Attendance History
          </h3>

          <span className="text-xs text-zinc-500">
            {summary.total} recorded sessions
          </span>
        </div>

        {attendance.length === 0 ? (

          <div className="rounded-xl border border-dashed border-zinc-700 p-8 text-center">

            <Users
              size={28}
              className="mx-auto mb-3 text-zinc-500"
            />

            <p className="text-sm font-medium text-zinc-300">
              No attendance records yet.
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              Your attendance will appear here after your mentor records it.
            </p>

          </div>

        ) : (

          <div className="space-y-2">

            {attendance.map((record) => {
              const session = sessions.find(
                (item) => item.id === record.sessionId
              );

              const cohort = cohorts.find(
                (item) => item.id === record.cohortId
              );

              return (
                <div
                  key={record.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4 sm:flex-row sm:items-center"
                >

                  <div className="min-w-0">

                    <p className="truncate text-sm font-semibold text-white">
                      {session?.title ?? "Session"}
                    </p>

                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">

                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={13} />

                        {formatDate(
                          session?.startTime ?? record.markedAt
                        )}
                      </span>

                      <span>
                        {cohort?.name ?? "Cohort"}
                      </span>

                    </div>

                  </div>

                  <span
                    className={`w-fit rounded-full border px-3 py-1 text-[11px] font-semibold ${statusStyles[record.status]}`}
                  >
                    {record.status}
                  </span>

                </div>
              );
            })}

          </div>
        )}

      </div>

    </section>
  );
}

// ========================================
// Default Export
// ========================================

export default StudentAttendanceHistory;
