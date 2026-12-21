
import { useMemo, useState } from "react";

import {
  Plus,
  Search,
  ClipboardList,
  Clock3,
  CheckCircle2,
  Archive,
  Pencil,
  Trash2,
  X,
  Send,
  FileText,
  Users,
  AlertCircle,
  ExternalLink,
  Eye,
  RotateCcw,
  Award,
  MessageSquare,
} from "lucide-react";

import { useAssignmentStore } from "@/stores/assignment.store";
import { useCohortStore } from "@/stores/cohort.store";
import { useMentorStore } from "@/stores/mentor.store";
import { useStudentStore } from "@/stores/student.store";

import type {
  Assignment,
  AssignmentDifficulty,
  AssignmentSubmission,
} from "@/stores/assignment.store";

const emptyForm = {
  title: "",
  description: "",
  instructions: "",
  cohortId: "",
  difficulty: "MEDIUM" as AssignmentDifficulty,
  dueDate: "",
  maxPoints: "100",
};

function formatDate(value: string) {
  if (!value) return "No deadline";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function MentorAssignmentsPage() {
  


  const cohorts = useCohortStore((state) => state.cohorts);
  const mentors = useMentorStore((state) => state.mentors);
  const students = useStudentStore((state) => state.students);

  const assignments = useAssignmentStore(
    (state) => state.assignments
  );
  const submissions = useAssignmentStore(
    (state) => state.submissions
  );

  const createAssignment = useAssignmentStore(
    (state) => state.createAssignment
  );
  const updateAssignment = useAssignmentStore(
    (state) => state.updateAssignment
  );
  const deleteAssignment = useAssignmentStore(
    (state) => state.deleteAssignment
  );
  const publishAssignment = useAssignmentStore(
    (state) => state.publishAssignment
  );
  const archiveAssignment = useAssignmentStore(
    (state) => state.archiveAssignment
  );
  const reviewSubmission = useAssignmentStore(
    (state) => state.reviewSubmission
  );
  const requestRevision = useAssignmentStore(
    (state) => state.requestRevision
  );

  const mentor = mentors.find(
    (item) =>
      cohorts.some(
        (cohort) =>
          cohort.mentorIds.includes(item.id)
      )
  ) ?? mentors[0];

  const mentorId = mentor?.id ?? "mentor-001";

  const mentorCohorts = useMemo(
    () =>
      cohorts.filter((cohort) =>
        cohort.mentorIds.includes(mentorId)
      ),
    [cohorts, mentorId]
  );

  const mentorCohortIds = mentorCohorts.map(
    (cohort) => cohort.id
  );

  const mentorAssignments = useMemo(
    () =>
      assignments.filter(
        (assignment) =>
          assignment.mentorId === mentorId ||
          mentorCohortIds.includes(assignment.cohortId)
      ),
    [assignments, mentorId, mentorCohortIds]
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] =
    useState<Assignment | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [notification, setNotification] = useState("");
  const [reviewingSubmissionId, setReviewingSubmissionId] = useState<string | null>(null);
  const [reviewScore, setReviewScore] = useState("0");
  const [reviewFeedback, setReviewFeedback] = useState("");
  const [reviewError, setReviewError] = useState("");

  const mentorSubmissions = useMemo(
    () =>
      submissions
        .filter((submission) =>
          mentorAssignments.some(
            (assignment) => assignment.id === submission.assignmentId
          )
        )
        .sort((a, b) =>
          new Date(b.submittedAt ?? b.updatedAt).getTime() -
          new Date(a.submittedAt ?? a.updatedAt).getTime()
        ),
    [submissions, mentorAssignments]
  );

  const reviewingSubmission = mentorSubmissions.find(
    (submission) => submission.id === reviewingSubmissionId
  );

  const reviewingAssignment = reviewingSubmission
    ? mentorAssignments.find(
        (assignment) => assignment.id === reviewingSubmission.assignmentId
      )
    : undefined;

  const reviewingStudent = reviewingSubmission
    ? students.find((student) => student.id === reviewingSubmission.studentId)
    : undefined;

  const visibleAssignments = useMemo(() => {
    return mentorAssignments.filter((assignment) => {
      const matchesSearch =
        assignment.title
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        assignment.description
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "ALL" ||
        assignment.publicationStatus === filter;

      return matchesSearch && matchesFilter;
    });
  }, [mentorAssignments, search, filter]);

  const publishedCount = mentorAssignments.filter(
    (item) => item.publicationStatus === "PUBLISHED"
  ).length;

  const draftCount = mentorAssignments.filter(
    (item) => item.publicationStatus === "DRAFT"
  ).length;

  const totalSubmissions = submissions.filter(
    (submission) =>
      mentorAssignments.some(
        (assignment) =>
          assignment.id === submission.assignmentId
      )
  ).length;

  const pendingReviews = submissions.filter(
    (submission) =>
      mentorAssignments.some(
        (assignment) =>
          assignment.id === submission.assignmentId
      ) &&
      ["SUBMITTED", "UNDER_REVIEW"].includes(
        submission.status
      )
  ).length;

  function openCreateForm() {
    setEditingAssignment(null);
    setForm({
      ...emptyForm,
      cohortId: mentorCohorts[0]?.id ?? "",
    });
    setFormOpen(true);
  }

  function openEditForm(assignment: Assignment) {
    setEditingAssignment(assignment);

    setForm({
      title: assignment.title,
      description: assignment.description,
      instructions: assignment.instructions ?? "",
      cohortId: assignment.cohortId,
      difficulty: assignment.difficulty,
      dueDate: assignment.dueDate.slice(0, 10),
      maxPoints: String(assignment.maxPoints),
    });

    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingAssignment(null);
    setForm(emptyForm);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.cohortId || !mentorId) {
      setNotification("Please select a cohort.");
      return;
    }

    const points = Number(form.maxPoints);

    if (!Number.isFinite(points) || points <= 0) {
      setNotification("Enter valid maximum points.");
      return;
    }

    const assignmentData = {
      title: form.title.trim(),
      description: form.description.trim(),
      instructions: form.instructions.trim(),
      cohortId: form.cohortId,
      difficulty: form.difficulty,
      dueDate: new Date(
        `${form.dueDate}T23:59:00`
      ).toISOString(),
      maxPoints: points,
    };

    if (editingAssignment) {
      updateAssignment(editingAssignment.id, {
        title: assignmentData.title,
        description: assignmentData.description,
        instructions: assignmentData.instructions,
        difficulty: assignmentData.difficulty,
        dueDate: assignmentData.dueDate,
        maxPoints: assignmentData.maxPoints,
      });

      setNotification("Assignment updated successfully.");
    } else {
      createAssignment({
        ...assignmentData,
        mentorId,
      });

      setNotification("Assignment created as draft.");
    }

    closeForm();
  }

  function handleDelete(assignment: Assignment) {
    const confirmed = window.confirm(
      `Delete "${assignment.title}" and its submissions?`
    );

    if (!confirmed) return;

    deleteAssignment(assignment.id);
    setNotification("Assignment deleted.");
  }

  function handlePublish(assignment: Assignment) {
    publishAssignment(assignment.id);
    setNotification("Assignment published.");
  }

  function handleArchive(assignment: Assignment) {
    archiveAssignment(assignment.id);
    setNotification("Assignment archived.");
  }

  function openReview(submission: AssignmentSubmission) {
    const assignment = mentorAssignments.find(
      (item) => item.id === submission.assignmentId
    );

    setReviewingSubmissionId(submission.id);
    setReviewScore(
      String(submission.earnedPoints ?? assignment?.maxPoints ?? 100)
    );
    setReviewFeedback(submission.mentorFeedback ?? "");
    setReviewError("");
  }

  function closeReview() {
    setReviewingSubmissionId(null);
    setReviewScore("0");
    setReviewFeedback("");
    setReviewError("");
  }

  function handleReviewSubmission() {
    if (!reviewingSubmission || !reviewingAssignment) return;

    const points = Number(reviewScore);

    if (!Number.isFinite(points) || points < 0 || points > reviewingAssignment.maxPoints) {
      setReviewError(
        `Enter a score between 0 and ${reviewingAssignment.maxPoints}.`
      );
      return;
    }

    if (!reviewFeedback.trim()) {
      setReviewError("Please add feedback before marking this submission as reviewed.");
      return;
    }

    reviewSubmission({
      submissionId: reviewingSubmission.id,
      mentorId,
      earnedPoints: points,
      mentorFeedback: reviewFeedback.trim(),
    });

    setNotification("Submission reviewed and marks saved successfully.");
    closeReview();
  }

  function handleRequestRevision() {
    if (!reviewingSubmission) return;

    if (!reviewFeedback.trim()) {
      setReviewError("Please explain what the student needs to revise.");
      return;
    }

    requestRevision(
      reviewingSubmission.id,
      reviewFeedback.trim()
    );

    setNotification("Revision requested. Feedback is now visible to the student.");
    closeReview();
  }

//   function getStudentName(studentId: string) {
//     return (
//       students.find((student) => student.id === studentId)?.fullName ??
//       "Unknown student"
//     );
//   }

  function getCohortName(cohortId: string) {
    return (
      cohorts.find((cohort) => cohort.id === cohortId)?.name ??
      "Unknown cohort"
    );
  }

  function getSubmissionCount(assignmentId: string) {
    return submissions.filter(
      (submission) =>
        submission.assignmentId === assignmentId
    ).length;
  }

  function getReviewCount(assignmentId: string) {
    return submissions.filter(
      (submission) =>
        submission.assignmentId === assignmentId &&
        ["SUBMITTED", "UNDER_REVIEW"].includes(
          submission.status
        )
    ).length;
  }

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-indigo-400">
            <ClipboardList size={16} />
            Mentor Workspace
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Assignments
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Create assignments, manage deadlines and review student progress.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          disabled={mentorCohorts.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Create Assignment
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className="flex items-center justify-between rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-300">
          <span>{notification}</span>
          <button
            type="button"
            onClick={() => setNotification("")}
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* No cohort warning */}
      {mentorCohorts.length === 0 && (
        <div className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
          <AlertCircle size={20} className="shrink-0" />
          <p>
            No cohort is currently assigned to this mentor.
            Assign a cohort before creating assignments.
          </p>
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Assignments",
            value: mentorAssignments.length,
            icon: ClipboardList,
          },
          {
            label: "Published",
            value: publishedCount,
            icon: CheckCircle2,
          },
          {
            label: "Drafts",
            value: draftCount,
            icon: FileText,
          },
          {
            label: "Pending Reviews",
            value: pendingReviews,
            icon: Clock3,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">
                  {item.label}
                </p>
                <Icon size={19} className="text-indigo-400" />
              </div>

              <p className="mt-4 text-3xl font-bold text-white">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Submission overview */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
          <Users size={20} />
        </div>

        <div>
          <p className="text-sm font-medium text-white">
            Student submissions
          </p>
          <p className="text-xs text-zinc-400">
            {totalSubmissions} submissions recorded across your assignments
          </p>
        </div>
      </div>

      {/* Student submissions and review queue */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Student Submissions
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Open student work, evaluate it and provide feedback.
            </p>
          </div>
          <span className="text-xs text-zinc-500">
            {mentorSubmissions.length} total submissions
          </span>
        </div>

        {mentorSubmissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 px-5 py-10 text-center">
            <FileText size={30} className="mx-auto text-zinc-600" />
            <p className="mt-3 text-sm font-medium text-zinc-300">
              No student submissions yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Submissions will appear here after students submit their work.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {mentorSubmissions.map((submission) => {
              const assignment = mentorAssignments.find(
                (item) => item.id === submission.assignmentId
              );
              const student = students.find(
                (item) => item.id === submission.studentId
              );
              const awaitingReview =
                submission.status === "SUBMITTED" ||
                submission.status === "UNDER_REVIEW";

              const statusStyle =
                submission.status === "REVIEWED"
                  ? "bg-emerald-500/10 text-emerald-400"
                  : submission.status === "REVISION_REQUESTED"
                    ? "bg-amber-500/10 text-amber-400"
                    : submission.status === "IN_PROGRESS"
                      ? "bg-sky-500/10 text-sky-400"
                      : "bg-violet-500/10 text-violet-300";

              return (
                <article
                  key={submission.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-white">
                          {student?.fullName ?? "Unknown student"}
                        </h3>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyle}`}>
                          {submission.status.replaceAll("_", " ")}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-zinc-400">
                        {assignment?.title ?? "Assignment unavailable"}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {assignment ? getCohortName(assignment.cohortId) : "Unknown cohort"}
                        {submission.submittedAt
                          ? ` · Submitted ${formatDate(submission.submittedAt)}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {submission.earnedPoints !== undefined && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">
                          <Award size={14} />
                          {submission.earnedPoints} / {assignment?.maxPoints ?? "—"}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => openReview(submission)}
                        disabled={!assignment || submission.status === "IN_PROGRESS"}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Eye size={14} />
                        {awaitingReview ? "Review Submission" : "View / Review"}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3 border-t border-zinc-800 pt-3">
                    {submission.githubUrl && (
                      <a
                        href={submission.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-indigo-300 hover:text-indigo-200"
                      >
                        GitHub Repository <ExternalLink size={12} />
                      </a>
                    )}
                    {submission.liveProjectUrl && (
                      <a
                        href={submission.liveProjectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-indigo-300 hover:text-indigo-200"
                      >
                        Live Project <ExternalLink size={12} />
                      </a>
                    )}
                    {!submission.githubUrl && !submission.liveProjectUrl && (
                      <span className="text-xs text-zinc-500">
                        No project links attached.
                      </span>
                    )}
                  </div>
                  {submission.mentorFeedback && (
                    <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
                      <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
                        <MessageSquare size={12} /> Previous mentor feedback
                      </p>
                      <p className="whitespace-pre-wrap text-xs text-zinc-300">
                        {submission.mentorFeedback}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search assignments..."
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-indigo-500"
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
        >
          <option value="ALL">All assignments</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Drafts</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Assignment list */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Assignment List
          </h2>
          <span className="text-xs text-zinc-500">
            {visibleAssignments.length} results
          </span>
        </div>

        {visibleAssignments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 px-5 py-14 text-center">
            <ClipboardList
              size={34}
              className="mx-auto text-zinc-600"
            />
            <h3 className="mt-4 font-semibold text-white">
              No assignments found
            </h3>
            <p className="mt-2 text-sm text-zinc-500">
              Create an assignment or change your search filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {visibleAssignments.map((assignment) => {
              const submissionCount =
                getSubmissionCount(assignment.id);

              const reviewCount =
                getReviewCount(assignment.id);

              return (
                <div
                  key={assignment.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-zinc-700"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            assignment.publicationStatus === "PUBLISHED"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : assignment.publicationStatus === "DRAFT"
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-zinc-700/50 text-zinc-400"
                          }`}
                        >
                          {assignment.publicationStatus}
                        </span>

                        <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-300">
                          {assignment.difficulty}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-white">
                        {assignment.title}
                      </h3>

                      <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">
                        {assignment.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-400">
                        <span className="flex items-center gap-1.5">
                          <Users size={14} />
                          {getCohortName(assignment.cohortId)}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Clock3 size={14} />
                          Due {formatDate(assignment.dueDate)}
                        </span>

                        <span>
                          {assignment.maxPoints} points
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <button
                        type="button"
                        onClick={() => openEditForm(assignment)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 transition hover:bg-zinc-800"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      {assignment.publicationStatus === "DRAFT" && (
                        <button
                          type="button"
                          onClick={() => handlePublish(assignment)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-500"
                        >
                          <Send size={14} />
                          Publish
                        </button>
                      )}

                      {assignment.publicationStatus !== "ARCHIVED" && (
                        <button
                          type="button"
                          onClick={() => handleArchive(assignment)}
                          className="rounded-lg border border-zinc-700 p-2 text-zinc-400 hover:bg-zinc-800"
                          title="Archive assignment"
                          aria-label="Archive assignment"
                        >
                          <Archive size={15} />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(assignment)}
                        className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
                        title="Delete assignment"
                        aria-label="Delete assignment"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-zinc-800 pt-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-zinc-500">
                        Submissions
                      </p>
                      <p className="mt-1 text-lg font-semibold text-white">
                        {submissionCount}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500">
                        Awaiting review
                      </p>
                      <p className="mt-1 text-lg font-semibold text-amber-400">
                        {reviewCount}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500">
                        Maximum score
                      </p>
                      <p className="mt-1 text-lg font-semibold text-white">
                        {assignment.maxPoints}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Submission review modal */}
      {reviewingSubmission && reviewingAssignment && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-zinc-700 bg-zinc-950 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-medium text-indigo-400">
                  Submission Review
                </p>
                <h2 className="mt-1 text-lg font-semibold text-white">
                  {reviewingStudent?.fullName ?? "Unknown student"}
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  {reviewingAssignment.title} · {getCohortName(reviewingAssignment.cohortId)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeReview}
                aria-label="Close review"
                className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5 sm:p-6">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-zinc-800 px-3 py-1.5 text-zinc-300">
                  Status: {reviewingSubmission.status.replaceAll("_", " ")}
                </span>
                <span className="rounded-full bg-indigo-500/10 px-3 py-1.5 text-indigo-300">
                  Maximum score: {reviewingAssignment.maxPoints}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-white">Student work</h3>
                {reviewingSubmission.githubUrl ? (
                  <a
                    href={reviewingSubmission.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-indigo-300 hover:border-indigo-500/50"
                  >
                    <span className="min-w-0 truncate">Open GitHub Repository</span>
                    <ExternalLink size={15} className="shrink-0" />
                  </a>
                ) : (
                  <p className="text-xs text-zinc-500">No GitHub URL provided.</p>
                )}
                {reviewingSubmission.liveProjectUrl && (
                  <a
                    href={reviewingSubmission.liveProjectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-indigo-300 hover:border-indigo-500/50"
                  >
                    <span className="min-w-0 truncate">Open Live Project</span>
                    <ExternalLink size={15} className="shrink-0" />
                  </a>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-white">
                  Student explanation
                </h3>
                <div className="min-h-20 whitespace-pre-wrap rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 text-sm leading-6 text-zinc-300">
                  {reviewingSubmission.explanation?.trim() || "No explanation provided."}
                </div>
              </div>

              {reviewingSubmission.attachments.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-white">
                    Attachments
                  </h3>
                  <div className="space-y-2">
                    {reviewingSubmission.attachments.map((attachment) => (
                      <div key={attachment.id} className="rounded-lg border border-zinc-800 p-3 text-xs text-zinc-300">
                        {attachment.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Marks (0–{reviewingAssignment.maxPoints})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={reviewingAssignment.maxPoints}
                    step="1"
                    value={reviewScore}
                    onChange={(event) => setReviewScore(event.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex items-end">
                  <p className="text-xs text-zinc-500">
                    Current saved score: {reviewingSubmission.earnedPoints ?? "Not graded"}
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Mentor feedback *
                </label>
                <textarea
                  rows={4}
                  value={reviewFeedback}
                  onChange={(event) => setReviewFeedback(event.target.value)}
                  placeholder="Write clear feedback, strengths and areas to improve..."
                  className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-indigo-500"
                />
              </div>

              {reviewError && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
                  {reviewError}
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-zinc-800 p-5 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={closeReview}
                className="rounded-xl border border-zinc-700 px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-900"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleRequestRevision}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                <RotateCcw size={15} />
                Request Revision
              </button>
              <button
                type="button"
                onClick={handleReviewSubmission}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                <CheckCircle2 size={15} />
                Mark as Reviewed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {editingAssignment
                    ? "Edit Assignment"
                    : "Create Assignment"}
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Add the assignment details below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-5 sm:p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Assignment title *
                </label>
                <input
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value,
                    })
                  }
                  placeholder="e.g. Dynamic Programming Challenge"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  placeholder="Describe what students need to complete..."
                  className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Instructions (optional)
                </label>
                <textarea
                  rows={3}
                  value={form.instructions}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      instructions: event.target.value,
                    })
                  }
                  placeholder="Add detailed instructions, requirements or resources..."
                  className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Cohort *
                  </label>
                  <select
                    required
                    value={form.cohortId}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        cohortId: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-indigo-500"
                  >
                    <option value="">Select cohort</option>
                    {mentorCohorts.map((cohort) => (
                      <option key={cohort.id} value={cohort.id}>
                        {cohort.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Difficulty *
                  </label>
                  <select
                    value={form.difficulty}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        difficulty: event.target.value as AssignmentDifficulty,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-indigo-500"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Due date *
                  </label>
                  <input
                    required
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={form.dueDate}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        dueDate: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Maximum points *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    max="10000"
                    value={form.maxPoints}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        maxPoints: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-zinc-800 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-zinc-700 px-5 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-900"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  {editingAssignment
                    ? "Save Changes"
                    : "Save as Draft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
