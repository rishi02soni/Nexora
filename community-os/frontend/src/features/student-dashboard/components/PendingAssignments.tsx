
import { useMemo, useState } from "react"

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
  Link2,
  ExternalLink,
} from "lucide-react"

import type { Cohort } from "@/features/cohorts/types/cohort.types"

import type {
  DashboardAssignment,
  AssignmentDifficulty,
  AssignmentStatus,
} from "../types/dashboard.types"

import type { AssignmentSubmission } from "@/stores/assignment.store"

import { formatDashboardDate } from "../services/dashboard.service"

import { useAssignmentStore } from "@/stores/assignment.store"

interface PendingAssignmentsProps {
  assignments: DashboardAssignment[]
  cohorts: Cohort[]
  studentId: string
  isPreview?: boolean
}

type AssignmentWithSubmission = DashboardAssignment & {
  submission?: AssignmentSubmission
}

const difficultyStyles: Record<AssignmentDifficulty, string> = {
  EASY: "bg-emerald-500/10 text-emerald-400",
  MEDIUM: "bg-amber-500/10 text-amber-400",
  HARD: "bg-red-500/10 text-red-400",
}

const statusConfig: Record<
  AssignmentStatus,
  { label: string; style: string }
> = {
  PENDING: {
    label: "Pending",
    style: "bg-zinc-800 text-zinc-400",
  },
  IN_PROGRESS: {
    label: "In Progress",
    style: "bg-sky-500/10 text-sky-400",
  },
  SUBMITTED: {
    label: "Submitted",
    style: "bg-violet-500/10 text-violet-400",
  },
  REVIEWED: {
    label: "Reviewed",
    style: "bg-emerald-500/10 text-emerald-400",
  },
  OVERDUE: {
    label: "Overdue",
    style: "bg-red-500/10 text-red-400",
  },
}

function getDeadlineLabel(dueDate: string): string {
  const deadline = new Date(dueDate).getTime()

  if (!Number.isFinite(deadline)) {
    return "Deadline unavailable"
  }

  const difference = deadline - Date.now()
  const hours = Math.ceil(Math.abs(difference) / 3_600_000)

  if (difference < 0) {
    return hours < 24
      ? `${hours}h overdue`
      : `${Math.floor(hours / 24)}d overdue`
  }

  return hours < 24
    ? `${hours}h remaining`
    : `${Math.ceil(hours / 24)}d remaining`
}

export default function PendingAssignments({
  assignments,
  cohorts,
  studentId,
  isPreview = false,
}: PendingAssignmentsProps) {
  const submissions = useAssignmentStore((state) => state.submissions)

  const saveSubmissionDraft = useAssignmentStore(
    (state) => state.saveSubmissionDraft
  )

  const submitAssignment = useAssignmentStore(
    (state) => state.submitAssignment
  )

  const [selectedAssignment, setSelectedAssignment] =
    useState<AssignmentWithSubmission | null>(null)

  const [githubUrl, setGithubUrl] = useState("")
  const [liveProjectUrl, setLiveProjectUrl] = useState("")
  const [explanation, setExplanation] = useState("")
  const [feedbackMessage, setFeedbackMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const visibleAssignments = useMemo<AssignmentWithSubmission[]>(() => {
    return assignments
      .map((assignment) => {
        const submission = submissions.find(
          (item) =>
            item.assignmentId === assignment.id &&
            item.studentId === studentId
        )

        let status: AssignmentStatus = assignment.status

        if (submission) {
          if (submission.status === "REVIEWED") {
            status = "REVIEWED"
          } else if (
            submission.status === "SUBMITTED" ||
            submission.status === "UNDER_REVIEW"
          ) {
            status = "SUBMITTED"
          } else if (
            submission.status === "IN_PROGRESS" ||
            submission.status === "REVISION_REQUESTED"
          ) {
            status = "IN_PROGRESS"
          }
        }

        if (
          !submission &&
          status !== "SUBMITTED" &&
          status !== "REVIEWED" &&
          new Date(assignment.dueDate).getTime() < Date.now()
        ) {
          status = "OVERDUE"
        }

        return {
          ...assignment,
          status,
          submission,
        }
      })
      .sort((a, b) => {
        const aPending =
          a.status === "PENDING" ||
          a.status === "IN_PROGRESS" ||
          a.status === "OVERDUE"

        const bPending =
          b.status === "PENDING" ||
          b.status === "IN_PROGRESS" ||
          b.status === "OVERDUE"

        if (aPending !== bPending) {
          return aPending ? -1 : 1
        }

        return (
          new Date(a.dueDate).getTime() -
          new Date(b.dueDate).getTime()
        )
      })
  }, [assignments, submissions, studentId])

  const pendingCount = visibleAssignments.filter(
    (item) =>
      item.status === "PENDING" ||
      item.status === "IN_PROGRESS"
  ).length

  const overdueCount = visibleAssignments.filter(
    (item) => item.status === "OVERDUE"
  ).length

  const submittedCount = visibleAssignments.filter(
    (item) =>
      item.status === "SUBMITTED" ||
      item.status === "REVIEWED"
  ).length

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
  ]

  function openAssignment(assignment: AssignmentWithSubmission) {
    const submission = submissions.find(
      (item) =>
        item.assignmentId === assignment.id &&
        item.studentId === studentId
    )

    setSelectedAssignment({
      ...assignment,
      submission,
    })

    setGithubUrl(submission?.githubUrl ?? "")
    setLiveProjectUrl(submission?.liveProjectUrl ?? "")
    setExplanation(submission?.explanation ?? "")
    setFeedbackMessage("")
    setErrorMessage("")
  }

  function closeAssignment() {
    setSelectedAssignment(null)
    setFeedbackMessage("")
    setErrorMessage("")
  }

  function validateSubmission() {
    if (!githubUrl.trim() && !liveProjectUrl.trim()) {
      setErrorMessage(
        "Please provide a GitHub repository URL or live project URL."
      )
      return false
    }

    const validUrl = (value: string) => {
      if (!value.trim()) return true

      try {
        const url = new URL(value)
        return (
          url.protocol === "http:" ||
          url.protocol === "https:"
        )
      } catch {
        return false
      }
    }

    if (!validUrl(githubUrl) || !validUrl(liveProjectUrl)) {
      setErrorMessage(
        "Please enter valid URLs beginning with https:// or http://."
      )
      return false
    }

    return true
  }

  function handleSaveDraft() {
    if (!selectedAssignment) return

    setIsSaving(true)
    setErrorMessage("")
    setFeedbackMessage("")

    try {
      saveSubmissionDraft({
        assignmentId: selectedAssignment.id,
        studentId,
        githubUrl: githubUrl.trim(),
        liveProjectUrl: liveProjectUrl.trim(),
        explanation: explanation.trim(),
      })

      setFeedbackMessage("Draft saved successfully.")
    } catch {
      setErrorMessage("Unable to save your draft. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  function handleSubmit() {
    if (!selectedAssignment) return
    if (!validateSubmission()) return

    setIsSaving(true)
    setErrorMessage("")
    setFeedbackMessage("")

    try {
      submitAssignment({
        assignmentId: selectedAssignment.id,
        studentId,
        githubUrl: githubUrl.trim(),
        liveProjectUrl: liveProjectUrl.trim(),
        explanation: explanation.trim(),
      })

      setFeedbackMessage("Assignment submitted successfully.")
    } catch {
      setErrorMessage(
        "Unable to submit your assignment. Please try again."
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6">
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
          <ClipboardList size={21} className="text-violet-400" />
        </div>
      </div>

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

      <div className="space-y-3">
        {visibleAssignments.map((assignment) => {
          const cohort = cohorts.find(
            (item) => item.id === assignment.cohortId
          )

          const status =
            assignment.submission?.status === "REVISION_REQUESTED"
              ? {
                  label: "Revision Requested",
                  style: "bg-amber-500/10 text-amber-400",
                }
              : statusConfig[assignment.status]
          const isOverdue = assignment.status === "OVERDUE"

          const isSubmitted =
            assignment.status === "SUBMITTED" ||
            assignment.status === "REVIEWED" ||
            assignment.submission?.status === "REVISION_REQUESTED"

          return (
            <article
              key={assignment.id}
              className={`rounded-xl border bg-zinc-950/50 p-4 ${
                isOverdue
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
                  className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                    difficultyStyles[assignment.difficulty]
                  }`}
                >
                  {assignment.difficulty}
                </span>

                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${status.style}`}
                >
                  {status.label}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                {assignment.description}
              </p>

              <div className="mt-4 space-y-2 rounded-lg bg-zinc-900/60 p-3">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <CalendarDays size={14} />
                  Due: {formatDashboardDate(assignment.dueDate)}
                </div>

                <div
                  className={`flex items-center gap-2 text-xs ${
                    isOverdue ? "text-red-400" : "text-amber-400"
                  }`}
                >
                  <Clock size={14} />

                  {isSubmitted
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


{assignment.submission?.status === "REVISION_REQUESTED"
  ? "Update Submission"
  : assignment.status === "REVIEWED"
    ? "View Submission"
    : assignment.status === "SUBMITTED"
      ? "View / Update Submission"
      : "Open Assignment"}
              </button>
            </article>
          )
        })}
      </div>

      {isPreview && (
        <p className="mt-4 text-[11px] leading-relaxed text-zinc-600">
          Development preview: submissions are stored locally in this
          browser. Backend persistence and secure authentication are
          not connected yet.
        </p>
      )}

      {selectedAssignment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-zinc-700 bg-zinc-950 p-5 shadow-2xl md:p-6">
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

            {selectedAssignment.submission?.mentorFeedback && (
              <div className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                <p className="text-xs font-semibold text-amber-400">
                  Mentor Feedback
                </p>

                <p className="mt-1 whitespace-pre-wrap text-xs text-zinc-300">
                  {selectedAssignment.submission.mentorFeedback}
                </p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  GitHub Repository URL
                </label>

                <div className="relative">
                  <Link2
                    size={16}
                    className="absolute left-3 top-3 text-zinc-500"
                  />

                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(event) =>
                      setGithubUrl(event.target.value)
                    }
                    placeholder="https://github.com/username/repository"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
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
                    value={liveProjectUrl}
                    onChange={(event) =>
                      setLiveProjectUrl(event.target.value)
                    }
                    placeholder="https://your-project.vercel.app"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Explanation / Work Summary
                </label>

                <textarea
                  rows={5}
                  value={explanation}
                  onChange={(event) =>
                    setExplanation(event.target.value)
                  }
                  placeholder="Explain your approach, implementation and what you learned..."
                  className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
                />
              </div>
            </div>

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

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeAssignment}
                className="rounded-lg border border-zinc-700 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
              >
                Close
              </button>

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
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
