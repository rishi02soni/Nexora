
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
  Code2,
  ExternalLink,
  Eye,
} from "lucide-react";

import { useAssignmentStore } from "@/services/assignment.store";
import type {
  Assignment,
  AssignmentDifficulty,
  AssignmentSubmission,
} from "@/services/assignment.store";

import { useCohortStore } from "@/stores/cohort.store";
import { useStudentStore } from "@/stores/student.store";

import { useMentorDashboard } from "@/features/mentor-dashboard/hooks/useMentorDashboard";

const emptyForm = {
  title: "",
  description: "",
  instructions: "",
  cohortId: "",
  difficulty: "MEDIUM" as AssignmentDifficulty,
  dueDate: "",
  maxPoints: "100",
};

function formatDate(value?: string) {
  if (!value) return "No deadline";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case "PUBLISHED":
    case "REVIEWED":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

    case "DRAFT":
    case "IN_PROGRESS":
      return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";

    case "ARCHIVED":
      return "bg-orange-500/10 text-orange-400 border-orange-500/20";

    case "SUBMITTED":
    case "UNDER_REVIEW":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";

    case "REVISION_REQUESTED":
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";

    default:
      return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
  }
}

export default function MentorAssignmentsPage() {
  // ========================================
  // Mentor Identity
  // ========================================

  const { mentor, isLoading } = useMentorDashboard();

  const mentorId = mentor?.id;

  // ========================================
  // Shared Stores
  // ========================================

  const cohorts = useCohortStore((state) => state.cohorts);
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

  // ========================================
  // Mentor Cohorts
  // ========================================

  const mentorCohorts = useMemo(() => {
    if (!mentorId) return [];

    return cohorts.filter((cohort) =>
      cohort.mentorIds.includes(mentorId)
    );
  }, [cohorts, mentorId]);

  const mentorCohortIds = useMemo(
    () => new Set(mentorCohorts.map((cohort) => cohort.id)),
    [mentorCohorts]
  );

  // ========================================
  // Mentor Assignments
  // ========================================

  const mentorAssignments = useMemo(() => {
    if (!mentorId) return [];

    return assignments.filter(
      (assignment) =>
        assignment.mentorId === mentorId &&
        mentorCohortIds.has(assignment.cohortId)
    );
  }, [assignments, mentorId, mentorCohortIds]);

  // ========================================
  // Local State
  // ========================================

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [formOpen, setFormOpen] = useState(false);

  const [editingAssignment, setEditingAssignment] =
    useState<Assignment | null>(null);

  const [form, setForm] = useState(emptyForm);

  const [notification, setNotification] = useState("");

  const [reviewingSubmission, setReviewingSubmission] =
    useState<AssignmentSubmission | null>(null);

  const [reviewFeedback, setReviewFeedback] = useState("");
  const [earnedPoints, setEarnedPoints] = useState("0");

  // ========================================
  // Visible Assignments
  // ========================================

  const visibleAssignments = useMemo(() => {
    return mentorAssignments.filter((assignment) => {
      const query = search.toLowerCase();

      const matchesSearch =
        assignment.title.toLowerCase().includes(query) ||
        assignment.description.toLowerCase().includes(query);

      const matchesFilter =
        filter === "ALL" ||
        assignment.publicationStatus === filter;

      return matchesSearch && matchesFilter;
    });
  }, [mentorAssignments, search, filter]);

  // ========================================
  // Statistics
  // ========================================

  const publishedCount = mentorAssignments.filter(
    (item) => item.publicationStatus === "PUBLISHED"
  ).length;

  const draftCount = mentorAssignments.filter(
    (item) => item.publicationStatus === "DRAFT"
  ).length;

  const archivedCount = mentorAssignments.filter(
    (item) => item.publicationStatus === "ARCHIVED"
  ).length;

  const assignmentIds = useMemo(
    () => new Set(mentorAssignments.map((item) => item.id)),
    [mentorAssignments]
  );

  const mentorSubmissions = useMemo(
    () =>
      submissions.filter((submission) =>
        assignmentIds.has(submission.assignmentId)
      ),
    [submissions, assignmentIds]
  );

  const totalSubmissions = mentorSubmissions.length;

  const pendingReviews = mentorSubmissions.filter(
    (submission) =>
      ["SUBMITTED", "UNDER_REVIEW"].includes(submission.status)
  ).length;

  // ========================================
  // Form Handlers
  // ========================================

  function openCreateForm() {
    setEditingAssignment(null);

    setForm({
      ...emptyForm,
      cohortId: mentorCohorts[0]?.id ?? "",
    });

    setFormOpen(true);
  }

  function openEditForm(assignment: Assignment) {
    if (assignment.mentorId !== mentorId) return;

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

    if (!mentorId) {
      setNotification("Mentor profile is unavailable.");
      return;
    }

    const selectedCohort = mentorCohorts.find(
      (cohort) => cohort.id === form.cohortId
    );

    if (!selectedCohort) {
      setNotification("Please select your assigned cohort.");
      return;
    }

    const points = Number(form.maxPoints);

    if (!Number.isFinite(points) || points <= 0) {
      setNotification("Enter valid maximum points.");
      return;
    }

    if (!form.dueDate) {
      setNotification("Please select a due date.");
      return;
    }

    const dueDate = new Date(
      `${form.dueDate}T23:59:00`
    );

    if (Number.isNaN(dueDate.getTime())) {
      setNotification("Please enter a valid due date.");
      return;
    }

    const assignmentData = {
      title: form.title.trim(),
      description: form.description.trim(),
      instructions: form.instructions.trim(),
      cohortId: form.cohortId,
      difficulty: form.difficulty,
      dueDate: dueDate.toISOString(),
      maxPoints: points,
    };

    if (
      !assignmentData.title ||
      !assignmentData.description
    ) {
      setNotification("Title and description are required.");
      return;
    }

    if (editingAssignment) {
      if (
        editingAssignment.mentorId !== mentorId ||
        !mentorCohortIds.has(editingAssignment.cohortId)
      ) {
        setNotification("You cannot edit this assignment.");
        return;
      }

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

  // ========================================
  // Assignment Actions
  // ========================================

  function handleDelete(assignment: Assignment) {
    if (assignment.mentorId !== mentorId) return;

    const confirmed = window.confirm(
      `Delete "${assignment.title}" and its submissions?`
    );

    if (!confirmed) return;

    deleteAssignment(assignment.id);
    setNotification("Assignment deleted.");
  }

  function handlePublish(assignment: Assignment) {
    if (assignment.mentorId !== mentorId) return;

    publishAssignment(assignment.id);
    setNotification("Assignment published.");
  }

  function handleArchive(assignment: Assignment) {
    if (assignment.mentorId !== mentorId) return;

    archiveAssignment(assignment.id);
    setNotification("Assignment archived.");
  }

  // ========================================
  // Submission Helpers
  // ========================================

  function getAssignmentSubmissions(assignmentId: string) {
    return mentorSubmissions.filter(
      (submission) => submission.assignmentId === assignmentId
    );
  }

  function getStudentName(studentId: string) {
    return (
      students.find((student) => student.id === studentId)?.fullName ??
      "Unknown student"
    );
  }

  function getCohortName(cohortId: string) {
    return (
      cohorts.find((cohort) => cohort.id === cohortId)?.name ??
      "Unknown cohort"
    );
  }

  function openReview(submission: AssignmentSubmission) {
    const assignment = mentorAssignments.find(
      (item) => item.id === submission.assignmentId
    );

    if (!assignment || assignment.mentorId !== mentorId) return;

    setReviewingSubmission(submission);
    setReviewFeedback(submission.mentorFeedback ?? "");
    setEarnedPoints(String(submission.earnedPoints ?? 0));
  }

  function closeReview() {
    setReviewingSubmission(null);
    setReviewFeedback("");
    setEarnedPoints("0");
  }

  function handleReview() {
    if (!reviewingSubmission || !mentorId) return;

    const assignment = mentorAssignments.find(
      (item) => item.id === reviewingSubmission.assignmentId
    );

    if (!assignment) {
      setNotification("Assignment not found.");
      return;
    }

    const points = Number(earnedPoints);

    if (
      !Number.isFinite(points) ||
      points < 0 ||
      points > assignment.maxPoints
    ) {
      setNotification(
        `Marks must be between 0 and ${assignment.maxPoints}.`
      );
      return;
    }

    if (!reviewFeedback.trim()) {
      setNotification("Please add mentor feedback.");
      return;
    }

    reviewSubmission({
      submissionId: reviewingSubmission.id,
      earnedPoints: points,
      mentorFeedback: reviewFeedback.trim(),
      reviewedBy: mentorId,
    });

    setNotification("Submission reviewed successfully.");
    closeReview();
  }

  function handleRequestRevision() {
    if (!reviewingSubmission) return;

    if (!reviewFeedback.trim()) {
      setNotification("Please provide revision feedback.");
      return;
    }

    requestRevision(
      reviewingSubmission.id,
      reviewFeedback.trim()
    );

    setNotification("Revision requested successfully.");
    closeReview();
  }

  // ========================================
  // Loading / Missing Mentor
  // ========================================

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-zinc-400">
        Loading mentor workspace...
      </div>
    );
  }

  if (!mentor || !mentorId) {
    return (
      <div className="m-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6">
        <div className="flex items-center gap-3 text-amber-400">
          <AlertCircle size={20} />
          <h2 className="font-semibold">Mentor profile unavailable</h2>
        </div>

        <p className="mt-2 text-sm text-zinc-400">
          No mentor is currently selected for this workspace.
          Check your mentor profile and development preview configuration.
        </p>
      </div>
    );
  }

  // ========================================
  // Main UI
  // ========================================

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
            Manage assignments, deadlines and student submissions.
          </p>

          <p className="mt-1 text-xs text-zinc-500">
            Mentor: {mentor.fullName}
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

      {/* No Cohort Warning */}

      {mentorCohorts.length === 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-300">
          No cohorts are currently assigned to this mentor.
          Assign a cohort before creating assignments.
        </div>
      )}

      {/* Statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Total Assignments</p>
            <ClipboardList className="text-indigo-400" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {mentorAssignments.length}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Published</p>
            <CheckCircle2 className="text-emerald-400" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {publishedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Pending Reviews</p>
            <Clock3 className="text-amber-400" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {pendingReviews}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Total Submissions</p>
            <Users className="text-sky-400" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {totalSubmissions}
          </p>
        </div>
      </div>

      {/* Assignment Management */}

      <div className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Your Assignments
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              {draftCount} drafts · {publishedCount} published · {archivedCount} archived
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search assignments..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-indigo-500 sm:w-64"
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value="ALL">All statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        {/* Assignment List */}

        {visibleAssignments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-14 text-center">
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
          <div className="grid gap-4 xl:grid-cols-2">
            {visibleAssignments.map((assignment) => {
              const assignmentSubmissions =
                getAssignmentSubmissions(assignment.id);

              const reviewCount = assignmentSubmissions.filter(
                (submission) =>
                  ["SUBMITTED", "UNDER_REVIEW"].includes(
                    submission.status
                  )
              ).length;

              return (
                <div
                  key={assignment.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-zinc-700"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(
                            assignment.publicationStatus
                          )}`}
                        >
                          {assignment.publicationStatus}
                        </span>

                        <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-xs text-zinc-400">
                          {assignment.difficulty}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-semibold text-white">
                        {assignment.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-400">
                        {assignment.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditForm(assignment)}
                        disabled={assignment.publicationStatus === "ARCHIVED"}
                        title="Edit assignment"
                        className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-40"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(assignment)}
                        title="Delete assignment"
                        className="rounded-lg p-2 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-400"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-t border-zinc-800 pt-4 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-zinc-500">Cohort</p>
                      <p className="mt-1 truncate text-sm font-medium text-zinc-200">
                        {getCohortName(assignment.cohortId)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500">Due date</p>
                      <p className="mt-1 text-sm font-medium text-zinc-200">
                        {formatDate(assignment.dueDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500">Submissions</p>
                      <p className="mt-1 text-lg font-semibold text-sky-400">
                        {assignmentSubmissions.length}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500">Awaiting review</p>
                      <p className="mt-1 text-lg font-semibold text-amber-400">
                        {reviewCount}
                      </p>
                    </div>
                  </div>

                  {/* Assignment Actions */}

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-zinc-800 pt-4">
                    {assignment.publicationStatus === "DRAFT" && (
                      <button
                        type="button"
                        onClick={() => handlePublish(assignment)}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                      >
                        <Send size={14} />
                        Publish
                      </button>
                    )}

                    {assignment.publicationStatus === "PUBLISHED" && (
                      <button
                        type="button"
                        onClick={() => handleArchive(assignment)}
                        className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                      >
                        <Archive size={14} />
                        Archive
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const firstSubmission =
                          assignmentSubmissions[0];

                        if (firstSubmission) {
                          openReview(firstSubmission);
                        } else {
                          setNotification(
                            "No student submissions are available yet."
                          );
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                    >
                      <Eye size={14} />
                      View submissions ({assignmentSubmissions.length})
                    </button>
                  </div>

                  {/* Submission List */}

                  {assignmentSubmissions.length > 0 && (
                    <div className="mt-5 space-y-3 border-t border-zinc-800 pt-4">
                      <h4 className="text-sm font-semibold text-zinc-200">
                        Recent Submissions
                      </h4>

                      {assignmentSubmissions.slice(0, 3).map((submission) => (
                        <div
                          key={submission.id}
                          className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">
                              {getStudentName(submission.studentId)}
                            </p>

                            <p className="mt-1 text-xs text-zinc-500">
                              {formatDate(submission.submittedAt)}
                            </p>

                            <span
                              className={`mt-2 inline-flex rounded-full border px-2 py-1 text-[10px] ${getStatusStyle(
                                submission.status
                              )}`}
                            >
                              {submission.status.replaceAll("_", " ")}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => openReview(submission)}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-indigo-500/30 px-3 py-2 text-xs font-medium text-indigo-300 hover:bg-indigo-500/10"
                          >
                            <Eye size={14} />
                            Review
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}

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

            <form
              onSubmit={handleSave}
              className="space-y-5 p-5 sm:p-6"
            >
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
                  placeholder="e.g. React Fundamentals Project"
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
                  placeholder="Describe the assignment..."
                  className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Instructions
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
                  placeholder="Add submission instructions..."
                  className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Assigned cohort *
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
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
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
                    Difficulty
                  </label>

                  <select
                    value={form.difficulty}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        difficulty: event.target.value as AssignmentDifficulty,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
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
                    value={form.dueDate}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        dueDate: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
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
                    value={form.maxPoints}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        maxPoints: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-zinc-800 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-zinc-700 px-5 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  {editingAssignment
                    ? "Save Changes"
                    : "Create Draft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submission Review Modal */}

      {reviewingSubmission && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Review Submission
                </h2>

                <p className="mt-1 text-xs text-zinc-500">
                  {getStudentName(reviewingSubmission.studentId)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeReview}
                className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800"
                aria-label="Close review"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <p className="text-xs text-zinc-500">Assignment</p>

                <p className="mt-1 font-semibold text-white">
                  {
                    mentorAssignments.find(
                      (item) =>
                        item.id === reviewingSubmission.assignmentId
                    )?.title
                  }
                </p>

                <p className="mt-2 text-xs text-zinc-500">
                  Submitted: {formatDate(reviewingSubmission.submittedAt)}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {reviewingSubmission.githubUrl && (
                  <a
                    href={reviewingSubmission.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                  >
                    <Code2 size={16} />
                    GitHub Repository
                    <ExternalLink size={13} />
                  </a>
                )}

                {reviewingSubmission.liveProjectUrl && (
                  <a
                    href={reviewingSubmission.liveProjectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                  >
                    <ExternalLink size={16} />
                    Live Project
                  </a>
                )}
              </div>

              {reviewingSubmission.explanation && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-zinc-200">
                    Student Explanation
                  </h3>

                  <p className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm leading-6 text-zinc-400">
                    {reviewingSubmission.explanation}
                  </p>
                </div>
              )}

              {reviewingSubmission.attachments.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-zinc-200">
                    Attachments
                  </h3>

                  <div className="space-y-2">
                    {reviewingSubmission.attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex items-center gap-2 rounded-lg border border-zinc-800 p-3 text-sm text-zinc-300"
                      >
                        <FileText size={16} />
                        {attachment.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Marks awarded
                  </label>

                  <input
                    type="number"
                    min="0"
                    max={
                      mentorAssignments.find(
                        (item) =>
                          item.id === reviewingSubmission.assignmentId
                      )?.maxPoints ?? 100
                    }
                    value={earnedPoints}
                    onChange={(event) =>
                      setEarnedPoints(event.target.value)
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                  />

                  <p className="mt-1 text-xs text-zinc-500">
                    Maximum:{" "}
                    {
                      mentorAssignments.find(
                        (item) =>
                          item.id === reviewingSubmission.assignmentId
                      )?.maxPoints
                    }
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Submission status
                  </label>

                  <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-zinc-300">
                    {reviewingSubmission.status.replaceAll("_", " ")}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Mentor feedback *
                </label>

                <textarea
                  rows={4}
                  value={reviewFeedback}
                  onChange={(event) =>
                    setReviewFeedback(event.target.value)
                  }
                  placeholder="Provide constructive feedback..."
                  className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-zinc-800 pt-5 sm:flex-row sm:flex-wrap sm:justify-end">
                <button
                  type="button"
                  onClick={closeReview}
                  className="rounded-xl border border-zinc-700 px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleRequestRevision}
                  className="rounded-xl border border-rose-500/30 px-4 py-3 text-sm font-semibold text-rose-400 hover:bg-rose-500/10"
                >
                  Request Revision
                </button>

                <button
                  type="button"
                  onClick={handleReview}
                  className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Save Review
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
