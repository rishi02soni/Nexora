
import { useMemo, useState } from "react";

import {
  ClipboardList,
  Clock,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  Zap,
  BookOpen,
  X,
  Send,
  Save,
  ExternalLink,
  Code2,
} from "lucide-react";

import type { Cohort } from "@/features/cohorts/types/cohort.types";

import type {
  Assignment,
  AssignmentSubmission,
} from "@/services/assignment.store";

import { useAssignmentStore } from "@/services/assignment.store";

import { formatDashboardDate } from "../services/dashboard.service";

// ========================================
// Component Props
// ========================================

interface PendingAssignmentsProps {
  cohorts: Cohort[];
  studentId: string;
  isPreview?: boolean;
}

type AssignmentWithSubmission = Assignment & {
  submission?: AssignmentSubmission;
  studentStatus:
    | "PENDING"
    | "IN_PROGRESS"
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "REVIEWED"
    | "REVISION_REQUESTED"
    | "OVERDUE";
};

// ========================================
// Styles
// ========================================

const difficultyStyles = {
  EASY: "bg-emerald-500/10 text-emerald-400",
  MEDIUM: "bg-amber-500/10 text-amber-400",
  HARD: "bg-red-500/10 text-red-400",
};

const statusStyles: Record<string, string> = {
  PENDING: "bg-zinc-800 text-zinc-400",
  IN_PROGRESS: "bg-sky-500/10 text-sky-400",
  SUBMITTED: "bg-violet-500/10 text-violet-400",
  UNDER_REVIEW: "bg-amber-500/10 text-amber-400",
  REVIEWED: "bg-emerald-500/10 text-emerald-400",
  REVISION_REQUESTED: "bg-orange-500/10 text-orange-400",
  OVERDUE: "bg-red-500/10 text-red-400",
};

const statusLabels: Record<string, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  REVIEWED: "Reviewed",
  REVISION_REQUESTED: "Revision Requested",
  OVERDUE: "Overdue",
};

// ========================================
// Helpers
// ========================================

function getDeadlineLabel(dueDate: string) {
  const deadline = new Date(dueDate).getTime();

  if (!Number.isFinite(deadline)) {
    return "Deadline unavailable";
  }

  const difference = deadline - Date.now();
  const hours = Math.ceil(Math.abs(difference) / 3600000);

  if (difference < 0) {
    return hours < 24
      ? `${hours}h overdue`
      : `${Math.floor(hours / 24)}d overdue`;
  }

  return hours < 24
    ? `${hours}h remaining`
    : `${Math.ceil(hours / 24)}d remaining`;
}

function isValidUrl(value: string) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

// ========================================
// Pending Assignments
// ========================================

export default function PendingAssignments({
  cohorts,
  studentId,
  isPreview = false,
}: PendingAssignmentsProps) {
  // ========================================
  // Shared Assignment Store
  // ========================================

  const assignments = useAssignmentStore(
    (state) => state.assignments
  );

  const submissions = useAssignmentStore(
    (state) => state.submissions
  );

  const saveSubmissionDraft = useAssignmentStore(
    (state) => state.saveSubmissionDraft
  );

  const submitAssignment = useAssignmentStore(
    (state) => state.submitAssignment
  );

  // ========================================
  // Local State
  // ========================================

  const [selectedAssignment, setSelectedAssignment] =
    useState<AssignmentWithSubmission | null>(null);

  const [githubUrl, setGithubUrl] = useState("");
  const [liveProjectUrl, setLiveProjectUrl] = useState("");
  const [explanation, setExplanation] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // ========================================
  // Student Cohort IDs
  // ========================================

  const studentCohortIds = useMemo(
    () => new Set(cohorts.map((cohort) => cohort.id)),
    [cohorts]
  );

  // ========================================
  // Published Assignments
  // ========================================

  const visibleAssignments = useMemo<
    AssignmentWithSubmission[]
  >(() => {
    const publishedAssignments = assignments.filter(
      (assignment) =>
        assignment.publicationStatus === "PUBLISHED" &&
        studentCohortIds.has(assignment.cohortId)
    );

    return publishedAssignments
      .map((assignment) => {
        const submission = submissions.find(
          (item) =>
            item.assignmentId === assignment.id &&
            item.studentId === studentId
        );

        let studentStatus: AssignmentWithSubmission["studentStatus"] =
          "PENDING";

        if (submission) {
          studentStatus = submission.status;
        } else if (
          new Date(assignment.dueDate).getTime() < Date.now()
        ) {
          studentStatus = "OVERDUE";
        }

        return {
          ...assignment,
          submission,
          studentStatus,
        };
      })
      .sort((first, second) => {
        const firstReviewed =
          first.studentStatus === "REVIEWED";

        const secondReviewed =
          second.studentStatus === "REVIEWED";

        if (firstReviewed !== secondReviewed) {
          return firstReviewed ? 1 : -1;
        }

        return (
          new Date(first.dueDate).getTime() -
          new Date(second.dueDate).getTime()
        );
      });
  }, [
    assignments,
    submissions,
    studentId,
    studentCohortIds,
  ]);

  // ========================================
  // Statistics
  // ========================================

  const pendingCount = visibleAssignments.filter(
    (item) =>
      item.studentStatus === "PENDING" ||
      item.studentStatus === "IN_PROGRESS"
  ).length;

  const overdueCount = visibleAssignments.filter(
    (item) => item.studentStatus === "OVERDUE"
  ).length;

  const submittedCount = visibleAssignments.filter(
    (item) =>
      item.studentStatus === "SUBMITTED" ||
      item.studentStatus === "UNDER_REVIEW" ||
      item.studentStatus === "REVIEWED"
  ).length;

  const statistics = [
    {
      label: "Pending",
      value: pendingCount,
      icon: ClipboardList,
      color: "text-indigo-400",
    },
    {
      label: "Overdue",
      value: overdueCount,
      icon: AlertCircle,
      color: "text-red-400",
    },
    {
      label: "Submitted",
      value: submittedCount,
      icon: CheckCircle2,
      color: "text-emerald-400",
    },
  ];

  // ========================================
  // Open Assignment
  // ========================================

  function openAssignment(assignment: AssignmentWithSubmission) {
    const submission = submissions.find(
      (item) =>
        item.assignmentId === assignment.id &&
        item.studentId === studentId
    );

    setSelectedAssignment({
      ...assignment,
      submission,
    });

    setGithubUrl(submission?.githubUrl ?? "");
    setLiveProjectUrl(submission?.liveProjectUrl ?? "");
    setExplanation(submission?.explanation ?? "");

    setErrorMessage("");
    setFeedbackMessage("");
  }

  function closeAssignment() {
    setSelectedAssignment(null);
    setErrorMessage("");
    setFeedbackMessage("");
  }

  // ========================================
  // Submission Validation
  // ========================================

  function validateSubmission() {
    if (!githubUrl.trim() && !liveProjectUrl.trim()) {
      setErrorMessage(
        "Please provide a GitHub repository URL or live project URL."
      );

      return false;
    }

    if (
      !isValidUrl(githubUrl) ||
      !isValidUrl(liveProjectUrl)
    ) {
      setErrorMessage(
        "Enter valid URLs beginning with https:// or http://."
      );

      return false;
    }

    return true;
  }

  // ========================================
  // Save Draft
  // ========================================

  function handleSaveDraft() {
    if (!selectedAssignment) return;

    if (
      selectedAssignment.submission?.status === "REVIEWED"
    ) {
      setErrorMessage(
        "This assignment has already been reviewed."
      );

      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setFeedbackMessage("");

    try {
      saveSubmissionDraft({
        assignmentId: selectedAssignment.id,
        studentId,
        githubUrl: githubUrl.trim(),
        liveProjectUrl: liveProjectUrl.trim(),
        explanation: explanation.trim(),
      });

      setFeedbackMessage("Draft saved successfully.");
    } catch {
      setErrorMessage(
        "Unable to save your draft. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  // ========================================
  // Submit Assignment
  // ========================================

  function handleSubmit() {
    if (!selectedAssignment) return;

    if (
      selectedAssignment.submission?.status === "REVIEWED"
    ) {
      setErrorMessage(
        "This assignment has already been reviewed."
      );

      return;
    }

    if (!validateSubmission()) return;

    setIsSaving(true);
    setErrorMessage("");
    setFeedbackMessage("");

    try {
      submitAssignment({
        assignmentId: selectedAssignment.id,
        studentId,
        githubUrl: githubUrl.trim(),
        liveProjectUrl: liveProjectUrl.trim(),
        explanation: explanation.trim(),
      });

      setFeedbackMessage(
        "Assignment submitted successfully."
      );
    } catch {
      setErrorMessage(
        "Unable to submit your assignment. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  // ========================================
  // Main UI
  // ========================================

  return (
    <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6">

      {/* Header */}

      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            My Assignments
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Track tasks, submit work and view evaluation status.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10">
          <ClipboardList
            size={21}
            className="text-violet-400"
          />
        </div>
      </div>

      {/* Statistics */}

      <div className="mb-6 grid grid-cols-3 gap-2">
        {statistics.map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3"
          >
            <stat.icon size={18} className={stat.color} />

            <p className="mt-2 text-xl font-bold text-white">
              {stat.value}
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Overdue Warning */}

      {overdueCount > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div>
            <p className="text-xs font-medium text-red-400">
              {overdueCount} overdue assignment
              {overdueCount !== 1 ? "s" : ""}
            </p>

            <p className="mt-1 text-xs text-zinc-400">
              Please prioritize your outstanding work.
            </p>
          </div>
        </div>
      )}

      {/* Empty State */}

      {visibleAssignments.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-700 p-9 text-center">
          <CheckCircle2
            size={36}
            className="mx-auto mb-3 text-emerald-400"
          />

          <h3 className="text-sm font-semibold text-zinc-300">
            No assignments available
          </h3>

          <p className="mt-2 text-xs text-zinc-500">
            Published assignments from your cohorts will appear here.
          </p>
        </div>
      )}

      {/* Assignment List */}

      <div className="space-y-3">
        {visibleAssignments.map((assignment) => {
          const cohort = cohorts.find(
            (item) => item.id === assignment.cohortId
          );

          const status = assignment.studentStatus;
          const isReviewed = status === "REVIEWED";

          return (
            <article
              key={assignment.id}
              className={`rounded-xl border bg-zinc-950/50 p-4 ${
                status === "OVERDUE"
                  ? "border-red-500/20"
                  : "border-zinc-800"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10">
                  <BookOpen
                    size={20}
                    className="text-violet-400"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-sm font-semibold text-white">
                    {assignment.title}
                  </h3>

                  <p className="mt-1 text-xs text-zinc-500">
                    {cohort?.name ?? "Cohort unavailable"}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${difficultyStyles[assignment.difficulty]}`}
                >
                  {assignment.difficulty}
                </span>

                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${statusStyles[status]}`}
                >
                  {statusLabels[status]}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                {assignment.description}
              </p>

              {assignment.instructions && (
                <p className="mt-2 whitespace-pre-wrap text-xs text-zinc-500">
                  {assignment.instructions}
                </p>
              )}

              <div className="mt-4 space-y-2 rounded-lg bg-zinc-900/60 p-3">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <CalendarDays size={14} />
                  Due: {formatDashboardDate(assignment.dueDate)}
                </div>

                <div
                  className={`flex items-center gap-2 text-xs ${
                    status === "OVERDUE"
                      ? "text-red-400"
                      : "text-amber-400"
                  }`}
                >
                  <Clock size={14} />

                  {isReviewed
                    ? "Evaluation completed"
                    : assignment.submission
                      ? "Submission received"
                      : getDeadlineLabel(assignment.dueDate)}
                </div>

                <div className="flex items-center gap-2 text-xs text-violet-400">
                  <Zap size={14} />
                  {assignment.maxPoints} maximum points
                </div>

                {assignment.submission?.earnedPoints !== undefined && (
                  <div className="text-xs font-medium text-emerald-400">
                    Score: {assignment.submission.earnedPoints} /{" "}
                    {assignment.maxPoints}
                  </div>
                )}

                {assignment.submission?.mentorFeedback && (
                  <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                    <p className="text-[11px] font-semibold text-emerald-400">
                      Mentor Feedback
                    </p>

                    <p className="mt-1 whitespace-pre-wrap text-xs text-zinc-300">
                      {assignment.submission.mentorFeedback}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => openAssignment(assignment)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-4 py-2.5 text-xs font-medium text-violet-300 transition hover:bg-violet-500/20"
              >
                <ClipboardList size={14} />

                {status === "REVISION_REQUESTED"
                  ? "Update Submission"
                  : isReviewed
                    ? "View Submission"
                    : assignment.submission
                      ? "View / Update Submission"
                      : "Open Assignment"}
              </button>
            </article>
          );
        })}
      </div>

      {/* Preview Notice */}

      {isPreview && (
        <p className="mt-4 text-[11px] leading-relaxed text-zinc-600">
          Development preview: assignments and submissions are
          stored locally in this browser. Backend persistence
          and secure authentication are not connected yet.
        </p>
      )}

      {/* Submission Modal */}

      {selectedAssignment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-zinc-700 bg-zinc-950 p-5 shadow-2xl md:p-6">

            {/* Modal Header */}

            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-violet-400">
                  Assignment Submission
                </p>

                <h3 className="mt-1 text-lg font-semibold text-white">
                  {selectedAssignment.title}
                </h3>

                <p className="mt-1 text-xs text-zinc-500">
                  {selectedAssignment.maxPoints} maximum points
                </p>
              </div>

              <button
                type="button"
                onClick={closeAssignment}
                aria-label="Close assignment"
                className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Previous Evaluation */}

            {selectedAssignment.submission?.mentorFeedback && (
              <div className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                <p className="text-xs font-semibold text-amber-400">
                  Mentor Feedback
                </p>

                <p className="mt-1 whitespace-pre-wrap text-xs text-zinc-300">
                  {selectedAssignment.submission.mentorFeedback}
                </p>

                {selectedAssignment.submission.earnedPoints !== undefined && (
                  <p className="mt-2 text-xs font-semibold text-emerald-400">
                    Marks: {selectedAssignment.submission.earnedPoints} /{" "}
                    {selectedAssignment.maxPoints}
                  </p>
                )}
              </div>
            )}

            {/* Submission Form */}

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  GitHub Repository URL
                </label>

                <div className="relative">
                  <Code2
                    size={16}
                    className="absolute left-3 top-3 text-zinc-500"
                  />

                  <input
                    type="url"
                    disabled={selectedAssignment.submission?.status === "REVIEWED"}
                    value={githubUrl}
                    onChange={(event) =>
                      setGithubUrl(event.target.value)
                    }
                    placeholder="https://github.com/username/repository"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500 disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Live Project URL
                </label>

                <div className="relative">
                  <ExternalLink
                    size={16}
                    className="absolute left-3 top-3 text-zinc-500"
                  />

                  <input
                    type="url"
                    disabled={selectedAssignment.submission?.status === "REVIEWED"}
                    value={liveProjectUrl}
                    onChange={(event) =>
                      setLiveProjectUrl(event.target.value)
                    }
                    placeholder="https://your-project.vercel.app"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500 disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Explanation / Work Summary
                </label>

                <textarea
                  rows={5}
                  disabled={selectedAssignment.submission?.status === "REVIEWED"}
                  value={explanation}
                  onChange={(event) =>
                    setExplanation(event.target.value)
                  }
                  placeholder="Explain your approach, implementation and what you learned..."
                  className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Feedback Messages */}

            {errorMessage && (
              <p className="mt-4 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
                {errorMessage}
              </p>
            )}

            {feedbackMessage && (
              <p className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-400">
                {feedbackMessage}
              </p>
            )}

            {/* Actions */}

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-zinc-800 pt-5 sm:flex-row sm:flex-wrap sm:justify-end">
              <button
                type="button"
                onClick={closeAssignment}
                className="rounded-lg border border-zinc-700 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
              >
                Close
              </button>

              {selectedAssignment.submission?.status !== "REVIEWED" && (
                <>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleSaveDraft}
                    className="flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
                  >
                    <Save size={14} />
                    Save Draft
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleSubmit}
                    className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
                  >
                    <Send size={14} />
                    Submit Assignment
                  </button>
                </>
              )}

              {selectedAssignment.submission?.status === "REVIEWED" && (
                <span className="flex items-center gap-2 text-xs text-emerald-400">
                  <CheckCircle2 size={15} />
                  Evaluation completed
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
