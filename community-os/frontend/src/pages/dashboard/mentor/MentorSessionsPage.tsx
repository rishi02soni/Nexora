
import { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Users,
  Plus,
  Search,
  Pencil,
  XCircle,
  Video,
  ClipboardCheck,
  Save,
  Check,
} from "lucide-react";

import { useMentorDashboard } from "@/features/mentor-dashboard/hooks/useMentorDashboard";
import { useMentorSessionStore } from "@/stores/mentor-session.store";
import {
  useAttendanceStore,
  type AttendanceStatus,
} from "@/services/attendance.store";

import type {
  MentorDashboardSession,
  MentorSessionType,
} from "@/features/mentor-dashboard/types/mentor-dashboard.types";

type SessionFilter = "ALL" | "UPCOMING" | "COMPLETED" | "CANCELLED";

const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white";

const sessionTypes: MentorSessionType[] = [
  "LECTURE",
  "WORKSHOP",
  "DOUBT_SESSION",
  "MOCK_INTERVIEW",
  "MENTORSHIP",
  "CONTEST",
];

const attendanceStatuses: AttendanceStatus[] = [
  "PRESENT",
  "ABSENT",
  "LATE",
  "EXCUSED",
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusClass(status: string) {
  switch (status) {
    case "UPCOMING":
      return "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400";
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";
    case "CANCELLED":
      return "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400";
    case "LIVE":
      return "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400";
    default:
      return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }
}

function attendanceStatusClass(status: AttendanceStatus) {
  switch (status) {
    case "PRESENT":
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";
    case "ABSENT":
      return "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400";
    case "LATE":
      return "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400";
    case "EXCUSED":
      return "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400";
  }
}

export default function MentorSessionsPage() {
  const { data, mentor, isAvailable, isPreview } =
    useMentorDashboard();

  const sessions = useMentorSessionStore((state) => state.sessions);
  const createSession = useMentorSessionStore(
    (state) => state.createSession
  );
  const updateSession = useMentorSessionStore(
    (state) => state.updateSession
  );
  const cancelSession = useMentorSessionStore(
    (state) => state.cancelSession
  );

  const attendanceRecords = useAttendanceStore(
    (state) => state.records
  );
  const markAttendance = useAttendanceStore(
    (state) => state.markAttendance
  );

  const [filter, setFilter] = useState<SessionFilter>("ALL");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingSession, setEditingSession] =
    useState<MentorDashboardSession | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [attendanceSession, setAttendanceSession] =
    useState<MentorDashboardSession | null>(null);
  const [attendanceDraft, setAttendanceDraft] = useState<
    Record<string, AttendanceStatus>
  >({});
  const [attendanceError, setAttendanceError] = useState("");
  const [attendanceSuccess, setAttendanceSuccess] = useState("");

  const assignedCohorts = data?.cohorts ?? [];

  const mentorSessions = useMemo(() => {
    if (!mentor) return [];

    const cohortIds = assignedCohorts.map((cohort) => cohort.id);

    return sessions.filter(
      (session) =>
        session.mentorId === mentor.id &&
        cohortIds.includes(session.cohortId)
    );
  }, [sessions, mentor, assignedCohorts]);

  const filteredSessions = useMemo(() => {
    return mentorSessions
      .filter((session) => {
        if (filter === "ALL") return true;
        return session.status === filter;
      })
      .filter((session) => {
        const cohort = assignedCohorts.find(
          (item) => item.id === session.cohortId
        );

        const searchText =
          `${session.title} ${cohort?.name ?? ""}`.toLowerCase();

        return searchText.includes(search.toLowerCase());
      })
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() -
          new Date(b.startTime).getTime()
      );
  }, [mentorSessions, filter, search, assignedCohorts]);

  const attendanceStudents = useMemo(() => {
    if (!attendanceSession || !data) return [];

    return data.students.filter((student) =>
      student.cohortIds.includes(attendanceSession.cohortId)
    );
  }, [attendanceSession, data]);

  const sessionAttendanceRecords = useMemo(() => {
    if (!attendanceSession) return [];

    return attendanceRecords.filter(
      (record) => record.sessionId === attendanceSession.id
    );
  }, [attendanceRecords, attendanceSession]);

  const attendanceSummary = useMemo(() => {
    return {
      present: sessionAttendanceRecords.filter(
        (record) => record.status === "PRESENT"
      ).length,
      absent: sessionAttendanceRecords.filter(
        (record) => record.status === "ABSENT"
      ).length,
      late: sessionAttendanceRecords.filter(
        (record) => record.status === "LATE"
      ).length,
      excused: sessionAttendanceRecords.filter(
        (record) => record.status === "EXCUSED"
      ).length,
      total: sessionAttendanceRecords.length,
    };
  }, [sessionAttendanceRecords]);

  const upcomingCount = mentorSessions.filter(
    (item) => item.status === "UPCOMING"
  ).length;

  const completedCount = mentorSessions.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  const cancelledCount = mentorSessions.filter(
    (item) => item.status === "CANCELLED"
  ).length;

  function openCreateForm() {
    setEditingSession(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(session: MentorDashboardSession) {
    setEditingSession(session);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function handleCancel(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this session?"
    );

    if (!confirmed) return;

    try {
      cancelSession(id);
      setSuccess("Session cancelled successfully.");
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to cancel session."
      );
      setSuccess("");
    }
  }

  function openAttendance(session: MentorDashboardSession) {
    if (session.status !== "COMPLETED") {
      setAttendanceError("Attendance can only be marked for completed sessions.");
      return;
    }

    const eligibleStudents =
      data?.students.filter((student) =>
        student.cohortIds.includes(session.cohortId)
      ) ?? [];

    const existingRecords = attendanceRecords.filter(
      (record) => record.sessionId === session.id
    );

    const existingStatusMap = new Map(
      existingRecords.map((record) => [
        record.studentId,
        record.status,
      ])
    );

    const initialDraft: Record<string, AttendanceStatus> = {};

    eligibleStudents.forEach((student) => {
      initialDraft[student.id] =
        existingStatusMap.get(student.id) ?? "ABSENT";
    });

    setAttendanceSession(session);
    setAttendanceDraft(initialDraft);
    setAttendanceError("");
    setAttendanceSuccess("");
  }

  function updateAttendanceStatus(
    studentId: string,
    status: AttendanceStatus
  ) {
    setAttendanceDraft((current) => ({
      ...current,
      [studentId]: status,
    }));
  }

  function markAllPresent() {
    const updatedDraft: Record<string, AttendanceStatus> = {};

    attendanceStudents.forEach((student) => {
      updatedDraft[student.id] = "PRESENT";
    });

    setAttendanceDraft(updatedDraft);
    setAttendanceError("");
  }

  function handleSaveAttendance() {
    setAttendanceError("");
    setAttendanceSuccess("");

    if (!mentor || !attendanceSession) {
      setAttendanceError("Unable to identify the mentor or session.");
      return;
    }

    const validSession = mentorSessions.find(
      (session) =>
        session.id === attendanceSession.id &&
        session.status === "COMPLETED"
    );

    if (!validSession) {
      setAttendanceError(
        "Attendance is only allowed for your completed sessions."
      );
      return;
    }

    if (attendanceStudents.length === 0) {
      setAttendanceError("No students are assigned to this cohort.");
      return;
    }

    const entries = attendanceStudents.map((student) => ({
      studentId: student.id,
      status: attendanceDraft[student.id] ?? "ABSENT",
    }));

    try {
      markAttendance(
        attendanceSession.id,
        attendanceSession.cohortId,
        mentor.id,
        entries
      );

      setAttendanceSuccess("Attendance saved successfully.");
    } catch (err) {
      setAttendanceError(
        err instanceof Error
          ? err.message
          : "Unable to save attendance."
      );
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!mentor) return;

    const form = new FormData(event.currentTarget);

    const title = String(form.get("title") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const cohortId = String(form.get("cohortId") ?? "");
    const type = String(form.get("type") ?? "LECTURE") as MentorSessionType;
    const startTime = String(form.get("startTime") ?? "");
    const endTime = String(form.get("endTime") ?? "");
    const maxAttendees = Number(form.get("maxAttendees") ?? 0);
    const meetingUrl = String(form.get("meetingUrl") ?? "").trim();

    if (!title || !cohortId || !startTime || !endTime) {
      setError("Please complete all required fields.");
      return;
    }

    if (!assignedCohorts.some((cohort) => cohort.id === cohortId)) {
      setError("Please select one of your assigned cohorts.");
      return;
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end.getTime() <= start.getTime()
    ) {
      setError("Session end time must be after start time.");
      return;
    }

    if (!Number.isInteger(maxAttendees) || maxAttendees < 1) {
      setError("Maximum attendees must be at least 1.");
      return;
    }

    try {
      const sessionInput = {
        cohortId,
        mentorId: mentor.id,
        title,
        description,
        type,
        status: editingSession?.status ?? ("UPCOMING" as const),
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        meetingUrl: meetingUrl || undefined,
        recordingUrl: editingSession?.recordingUrl,
        attendeeCount: editingSession?.attendeeCount ?? 0,
        maxAttendees,
      };

      if (editingSession) {
        updateSession(editingSession.id, sessionInput);
        setSuccess("Session updated successfully.");
      } else {
        createSession(sessionInput);
        setSuccess("Session created successfully.");
      }

      setShowForm(false);
      setEditingSession(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save session."
      );
    }
  }

  if (!isAvailable || !data || !mentor) {
    return (
      <div className="space-y-2 p-6">
        <h1 className="text-2xl font-bold">Mentor Sessions</h1>
        <p className="text-sm text-muted-foreground">
          No mentor data is currently available.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Sessions Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Schedule, manage sessions and record student attendance.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={17} />
          Create Session
        </button>
      </div>

      {isPreview && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          Development preview · Session and attendance data are stored locally in this browser.
        </p>
      )}

      {success && (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          {success}
        </p>
      )}

      {error && !showForm && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Sessions",
            value: mentorSessions.length,
            icon: CalendarDays,
          },
          {
            label: "Upcoming",
            value: upcomingCount,
            icon: Clock3,
          },
          {
            label: "Completed",
            value: completedCount,
            icon: Video,
          },
          {
            label: "Cancelled",
            value: cancelledCount,
            icon: XCircle,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <Icon size={19} className="text-blue-600" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search sessions or cohorts..."
            className={`${inputClass} pl-9`}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["ALL", "UPCOMING", "COMPLETED", "CANCELLED"] as const).map(
            (item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                  filter === item
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {item === "ALL" ? "All" : item}
              </button>
            )
          )}
        </div>
      </div>

      <div className="space-y-3">
        {filteredSessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <CalendarDays className="mx-auto mb-3 text-slate-400" size={28} />
            <h3 className="font-semibold text-slate-900 dark:text-white">
              No sessions found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Create a session or change your search/filter.
            </p>
          </div>
        ) : (
          filteredSessions.map((session) => {
            const cohort = assignedCohorts.find(
              (item) => item.id === session.cohortId
            );

            const savedCount = attendanceRecords.filter(
              (record) => record.sessionId === session.id
            ).length;

            return (
              <div
                key={session.id}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        {session.title}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass(
                          session.status
                        )}`}
                      >
                        {session.status}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {cohort?.name ?? "Assigned cohort"} ·{" "}
                      {session.type.replaceAll("_", " ")}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        {formatDate(session.startTime)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 size={14} />
                        {formatTime(session.startTime)} –{" "}
                        {formatTime(session.endTime)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users size={14} />
                        {session.attendeeCount}/{session.maxAttendees} attendees
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {session.meetingUrl && (
                      <a
                        href={session.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Video size={14} />
                        Meeting
                      </a>
                    )}

                    {session.status === "COMPLETED" && (
                      <button
                        onClick={() => openAttendance(session)}
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <ClipboardCheck size={14} />
                        {savedCount > 0 ? "Edit Attendance" : "Mark Attendance"}
                      </button>
                    )}

                    {session.status !== "COMPLETED" &&
                      session.status !== "CANCELLED" && (
                        <>
                          <button
                            onClick={() => openEditForm(session)}
                            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            onClick={() => handleCancel(session.id)}
                            className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-500/20 dark:text-red-400 dark:hover:bg-red-500/10"
                          >
                            <XCircle size={14} />
                            Cancel
                          </button>
                        </>
                      )}
                  </div>
                </div>

                {session.status === "COMPLETED" && savedCount > 0 && (
                  <p className="mt-3 text-xs text-emerald-600 dark:text-emerald-400">
                    <Check size={13} className="mr-1 inline" />
                    Attendance recorded for {savedCount} students.
                  </p>
                )}

                {session.description && (
                  <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-500 dark:border-slate-800">
                    {session.description}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Create / Edit Session Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {editingSession ? "Edit Session" : "Create New Session"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the session details below.
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close form"
              >
                <XCircle size={20} />
              </button>
            </div>

            {error && (
              <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Session Title *
                </label>
                <input
                  name="title"
                  required
                  defaultValue={editingSession?.title ?? ""}
                  placeholder="e.g. Advanced DSA Workshop"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Cohort *
                  </label>
                  <select
                    name="cohortId"
                    required
                    defaultValue={editingSession?.cohortId ?? ""}
                    className={inputClass}
                  >
                    <option value="" disabled>
                      Select cohort
                    </option>
                    {assignedCohorts.map((cohort) => (
                      <option key={cohort.id} value={cohort.id}>
                        {cohort.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Session Type *
                  </label>
                  <select
                    name="type"
                    defaultValue={editingSession?.type ?? "LECTURE"}
                    className={inputClass}
                  >
                    {sessionTypes.map((type) => (
                      <option key={type} value={type}>
                        {type.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={editingSession?.description ?? ""}
                  placeholder="What will this session cover?"
                  className={`${inputClass} h-auto py-2`}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Start Date & Time *
                  </label>
                  <input
                    name="startTime"
                    type="datetime-local"
                    required
                    defaultValue={
                      editingSession
                        ? new Date(
                            new Date(editingSession.startTime).getTime() -
                              new Date(editingSession.startTime).getTimezoneOffset() *
                                60000
                          )
                            .toISOString()
                            .slice(0, 16)
                        : ""
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    End Date & Time *
                  </label>
                  <input
                    name="endTime"
                    type="datetime-local"
                    required
                    defaultValue={
                      editingSession
                        ? new Date(
                            new Date(editingSession.endTime).getTime() -
                              new Date(editingSession.endTime).getTimezoneOffset() *
                                60000
                          )
                            .toISOString()
                            .slice(0, 16)
                        : ""
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Maximum Attendees *
                  </label>
                  <input
                    name="maxAttendees"
                    type="number"
                    min="1"
                    required
                    defaultValue={editingSession?.maxAttendees ?? 30}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Meeting URL
                  </label>
                  <input
                    name="meetingUrl"
                    type="url"
                    defaultValue={editingSession?.meetingUrl ?? ""}
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {editingSession ? "Save Changes" : "Create Session"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendance Modal */}
      {attendanceSession && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="text-emerald-600" size={22} />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Session Attendance
                  </h2>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {attendanceSession.title}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {formatDate(attendanceSession.startTime)} ·{" "}
                  {assignedCohorts.find(
                    (cohort) => cohort.id === attendanceSession.cohortId
                  )?.name ?? "Assigned cohort"}
                </p>
              </div>

              <button
                onClick={() => setAttendanceSession(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close attendance"
              >
                <XCircle size={21} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Present", value: attendanceSummary.present },
                { label: "Absent", value: attendanceSummary.absent },
                { label: "Late", value: attendanceSummary.late },
                { label: "Excused", value: attendanceSummary.excused },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"
                >
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {attendanceSuccess && (
              <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                {attendanceSuccess}
              </p>
            )}

            {attendanceError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
                {attendanceError}
              </p>
            )}

            <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  Students ({attendanceStudents.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Select an attendance status for each student.
                </p>
              </div>

              <button
                onClick={markAllPresent}
                disabled={attendanceStudents.length === 0}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-emerald-200 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500/30 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
              >
                <Check size={14} />
                Mark All Present
              </button>
            </div>

            {attendanceStudents.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                <Users className="mx-auto mb-2 text-slate-400" size={26} />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  No students found in this cohort.
                </p>
              </div>
            ) : (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="hidden grid-cols-[1fr_160px] gap-3 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-500 dark:bg-slate-800 sm:grid">
                  <span>Student</span>
                  <span>Attendance Status</span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {attendanceStudents.map((student) => {
                    const currentStatus =
                      attendanceDraft[student.id] ?? "ABSENT";

                    return (
                      <div
                        key={student.id}
                        className="grid gap-3 px-4 py-3 sm:grid-cols-[1fr_160px] sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {student.fullName}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {student.email}
                          </p>
                        </div>

                        <div>
                          <select
                            value={currentStatus}
                            onChange={(event) =>
                              updateAttendanceStatus(
                                student.id,
                                event.target.value as AttendanceStatus
                              )
                            }
                            className={`${inputClass} ${attendanceStatusClass(
                              currentStatus
                            )}`}
                          >
                            {attendanceStatuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row">
              <button
                onClick={() => setAttendanceSession(null)}
                className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Close
              </button>

              <button
                onClick={handleSaveAttendance}
                disabled={attendanceStudents.length === 0}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={15} />
                Save Attendance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
