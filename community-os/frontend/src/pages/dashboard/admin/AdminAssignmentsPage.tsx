
import { useMemo, useState } from "react";
import {
  ClipboardList,
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  Eye,
  Send,
  Archive,
  Clock3,
  Users,
  CheckCircle2,
  FileText,
  X,
  MoreHorizontal,
  RefreshCw,
  Code2,
  ExternalLink,
  MessageSquare,
  Award,
  RotateCcw,
  Mail,
} from "lucide-react";

import {
  useAssignmentStore,
  type Assignment,
  type AssignmentDifficulty,
  type AssignmentPublicationStatus,
  type AssignmentSubmission,
} from "@/services/assignment.store";

import { useCohortStore } from "@/stores/cohort.store";
import { useMentorStore } from "@/stores/mentor.store";
import { useStudentStore } from "@/stores/student.store";

// ========================================
// Types
// ========================================

type AssignmentFormData = {
  title: string;
  description: string;
  instructions: string;
  cohortId: string;
  mentorId: string;
  difficulty: AssignmentDifficulty;
  dueDate: string;
  maxPoints: number;
};

const emptyForm: AssignmentFormData = {
  title: "",
  description: "",
  instructions: "",
  cohortId: "",
  mentorId: "",
  difficulty: "MEDIUM",
  dueDate: "",
  maxPoints: 100,
};

const difficulties: AssignmentDifficulty[] = [
  "EASY",
  "MEDIUM",
  "HARD",
];

const publicationStatuses: Array<
  "ALL" | AssignmentPublicationStatus
> = ["ALL", "DRAFT", "PUBLISHED", "ARCHIVED"];

const submissionStatuses = [
  "ALL",
  "IN_PROGRESS",
  "SUBMITTED",
  "UNDER_REVIEW",
  "REVIEWED",
  "REVISION_REQUESTED",
] as const;

// ========================================
// Helpers
// ========================================

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusStyle(status: AssignmentPublicationStatus) {
  const styles: Record<AssignmentPublicationStatus, string> = {
    DRAFT: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    PUBLISHED: "bg-green-500/10 text-green-500 border-green-500/20",
    ARCHIVED: "bg-zinc-500/10 text-zinc-500 border-zinc-500/20",
  };

  return styles[status];
}

function submissionStatusStyle(status: string) {
  const styles: Record<string, string> = {
    IN_PROGRESS: "bg-zinc-500/10 text-zinc-500",
    SUBMITTED: "bg-blue-500/10 text-blue-500",
    UNDER_REVIEW: "bg-amber-500/10 text-amber-500",
    REVIEWED: "bg-green-500/10 text-green-500",
    REVISION_REQUESTED: "bg-red-500/10 text-red-500",
  };

  return styles[status] ?? "bg-zinc-500/10 text-zinc-500";
}

function difficultyStyle(difficulty: AssignmentDifficulty) {
  const styles: Record<AssignmentDifficulty, string> = {
    EASY: "bg-green-500/10 text-green-500",
    MEDIUM: "bg-amber-500/10 text-amber-500",
    HARD: "bg-red-500/10 text-red-500",
  };

  return styles[difficulty];
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: number;
  icon: typeof ClipboardList;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[var(--muted-foreground)]">
            {title}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
            {value}
          </h3>
        </div>

        <div className="rounded-lg bg-indigo-500/10 p-3 text-indigo-500">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--muted-foreground)]">
        {description}
      </p>
    </div>
  );
}

// ========================================
// Main Page
// ========================================

export default function AdminAssignmentsPage() {
  // Assignment store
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

  // Other stores
  const cohorts = useCohortStore((state) => state.cohorts);
  const mentors = useMentorStore((state) => state.mentors);
  const students = useStudentStore((state) => state.students);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState("ALL");

  const [submissionSearch, setSubmissionSearch] = useState("");
  const [submissionFilter, setSubmissionFilter] = useState("ALL");

  // Assignment modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] =
    useState<Assignment | null>(null);

  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);

  // Submission modals
  const [selectedSubmission, setSelectedSubmission] =
    useState<AssignmentSubmission | null>(null);

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isSubmissionDetailsOpen, setIsSubmissionDetailsOpen] =
    useState(false);

  // Form state
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [form, setForm] = useState<AssignmentFormData>(emptyForm);
  const [error, setError] = useState("");

  const [reviewPoints, setReviewPoints] = useState("");
  const [reviewFeedback, setReviewFeedback] = useState("");
  const [reviewError, setReviewError] = useState("");

  // ========================================
  // Statistics
  // ========================================

  const stats = useMemo(() => {
    return {
      total: assignments.length,

      published: assignments.filter(
        (item) => item.publicationStatus === "PUBLISHED"
      ).length,

      drafts: assignments.filter(
        (item) => item.publicationStatus === "DRAFT"
      ).length,

      archived: assignments.filter(
        (item) => item.publicationStatus === "ARCHIVED"
      ).length,

      submissions: submissions.length,

      pendingReviews: submissions.filter(
        (item) =>
          item.status === "SUBMITTED" ||
          item.status === "UNDER_REVIEW"
      ).length,

      reviewed: submissions.filter(
        (item) => item.status === "REVIEWED"
      ).length,
    };
  }, [assignments, submissions]);

  // ========================================
  // Filter Assignments
  // ========================================

  const filteredAssignments = useMemo(() => {
    return [...assignments]
      .filter((assignment) => {
        const query = search.toLowerCase();

        const matchesSearch =
          assignment.title.toLowerCase().includes(query) ||
          assignment.description.toLowerCase().includes(query) ||
          assignment.id.toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === "ALL" ||
          assignment.publicationStatus === statusFilter;

        const matchesDifficulty =
          difficultyFilter === "ALL" ||
          assignment.difficulty === difficultyFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesDifficulty
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [assignments, search, statusFilter, difficultyFilter]);

  // ========================================
  // Mentor Filtering
  // ========================================

  const availableMentors = mentors.filter((mentor) => {
    const selectedCohort = cohorts.find(
      (cohort) => cohort.id === form.cohortId
    );

    return (
      selectedCohort?.mentorIds.includes(mentor.id) &&
      mentor.status === "ACTIVE"
    );
  });

  // ========================================
  // Lookup Helpers
  // ========================================

  function getCohortName(cohortId: string) {
    return (
      cohorts.find((cohort) => cohort.id === cohortId)?.name ??
      "Unknown Cohort"
    );
  }

  function getMentorName(mentorId: string) {
    return (
      mentors.find((mentor) => mentor.id === mentorId)?.fullName ??
      "Unknown Mentor"
    );
  }

  function getStudent(studentId: string) {
    return students.find((student) => student.id === studentId);
  }

  function getStudentName(studentId: string) {
    const student = getStudent(studentId);

    return student?.fullName ?? `Student ${studentId}`;
  }

  function getStudentEmail(studentId: string) {
    return getStudent(studentId)?.email ?? "Email unavailable";
  }

  function getSubmissionCount(assignmentId: string) {
    return submissions.filter(
      (submission) => submission.assignmentId === assignmentId
    ).length;
  }

  // ========================================
  // Assignment Form
  // ========================================

  function openCreateModal() {
    setEditingAssignment(null);
    setForm(emptyForm);
    setError("");
    setIsFormOpen(true);
  }

  function openEditModal(assignment: Assignment) {
    setEditingAssignment(assignment);

    setForm({
      title: assignment.title,
      description: assignment.description,
      instructions: assignment.instructions ?? "",
      cohortId: assignment.cohortId,
      mentorId: assignment.mentorId,
      difficulty: assignment.difficulty,
      dueDate: assignment.dueDate.slice(0, 10),
      maxPoints: assignment.maxPoints,
    });

    setError("");
    setOpenActionId(null);
    setIsFormOpen(true);
  }

  function closeFormModal() {
    setIsFormOpen(false);
    setEditingAssignment(null);
    setForm(emptyForm);
    setError("");
  }

  function handleFormChange(
    field: keyof AssignmentFormData,
    value: string | number
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "cohortId" ? { mentorId: "" } : {}),
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.cohortId ||
      !form.mentorId ||
      !form.dueDate
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const cohort = cohorts.find(
      (item) => item.id === form.cohortId
    );

    const mentor = mentors.find(
      (item) => item.id === form.mentorId
    );

    if (!cohort || !mentor) {
      setError("Selected cohort or mentor does not exist.");
      return;
    }

    if (!cohort.mentorIds.includes(mentor.id)) {
      setError("Selected mentor is not assigned to this cohort.");
      return;
    }

    if (mentor.status !== "ACTIVE") {
      setError("Only active mentors can manage assignments.");
      return;
    }

    if (
      !Number.isInteger(Number(form.maxPoints)) ||
      Number(form.maxPoints) < 1
    ) {
      setError("Maximum points must be at least 1.");
      return;
    }

    const dueDate = new Date(form.dueDate);

    if (Number.isNaN(dueDate.getTime())) {
      setError("Please select a valid due date.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      instructions: form.instructions.trim(),
      difficulty: form.difficulty,
      dueDate: dueDate.toISOString(),
      maxPoints: Number(form.maxPoints),
    };

    try {
      if (editingAssignment) {
        updateAssignment(editingAssignment.id, payload);
      } else {
        createAssignment({
          ...payload,
          cohortId: form.cohortId,
          mentorId: form.mentorId,
        });
      }

      closeFormModal();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save assignment."
      );
    }
  }

  // ========================================
  // Assignment Actions
  // ========================================

  function handlePublish(assignment: Assignment) {
    setOpenActionId(null);

    try {
      publishAssignment(assignment.id);
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Unable to publish assignment."
      );
    }
  }

  function handleArchive(assignment: Assignment) {
    setOpenActionId(null);

    if (
      !window.confirm(
        `Are you sure you want to archive "${assignment.title}"?`
      )
    ) {
      return;
    }

    try {
      archiveAssignment(assignment.id);
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Unable to archive assignment."
      );
    }
  }

  function handleDelete(assignment: Assignment) {
    setOpenActionId(null);

    if (
      !window.confirm(
        `Delete "${assignment.title}" permanently? Its submissions will also be deleted.`
      )
    ) {
      return;
    }

    try {
      deleteAssignment(assignment.id);

      if (selectedAssignment?.id === assignment.id) {
        setSelectedAssignment(null);
      }
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Unable to delete assignment."
      );
    }
  }

  // ========================================
  // Current Assignment Details
  // ========================================

  const currentDetails = selectedAssignment
    ? assignments.find(
        (item) => item.id === selectedAssignment.id
      ) ?? null
    : null;

  const detailSubmissions = currentDetails
    ? submissions.filter(
        (item) => item.assignmentId === currentDetails.id
      )
    : [];

  // ========================================
  // Submission Management
  // ========================================

  const filteredSubmissions = useMemo(() => {
    return [...submissions]
      .filter((submission) => {
        const student = students.find(
          (item) => item.id === submission.studentId
        );

        const assignment = assignments.find(
          (item) => item.id === submission.assignmentId
        );

        const query = submissionSearch.toLowerCase();

        const matchesSearch =
          (student?.fullName ?? submission.studentId)
            .toLowerCase()
            .includes(query) ||
          (student?.email ?? "").toLowerCase().includes(query) ||
          (assignment?.title ?? "").toLowerCase().includes(query);

        const matchesStatus =
          submissionFilter === "ALL" ||
          submission.status === submissionFilter;

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
      );
  }, [
    submissions,
    students,
    assignments,
    submissionSearch,
    submissionFilter,
  ]);

  function openReviewModal(submission: AssignmentSubmission) {
    setSelectedSubmission(submission);
    setReviewPoints(
      submission.earnedPoints !== undefined
        ? String(submission.earnedPoints)
        : ""
    );
    setReviewFeedback(submission.mentorFeedback ?? "");
    setReviewError("");
    setIsReviewOpen(true);
    setIsSubmissionDetailsOpen(false);
  }

  function closeReviewModal() {
    setIsReviewOpen(false);
    setSelectedSubmission(null);
    setReviewPoints("");
    setReviewFeedback("");
    setReviewError("");
  }

  function handleReviewSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReviewError("");

    if (!selectedSubmission) return;

    const assignment = assignments.find(
      (item) => item.id === selectedSubmission.assignmentId
    );

    if (!assignment) {
      setReviewError("Assignment could not be found.");
      return;
    }

    const points = Number(reviewPoints);

    if (
      reviewPoints.trim() === "" ||
      !Number.isInteger(points) ||
      points < 0 ||
      points > assignment.maxPoints
    ) {
      setReviewError(
        `Enter a whole number between 0 and ${assignment.maxPoints}.`
      );
      return;
    }

    try {
      reviewSubmission({
        submissionId: selectedSubmission.id,
        earnedPoints: points,
        mentorFeedback: reviewFeedback.trim(),
        reviewedBy: "admin",
      });

      closeReviewModal();
    } catch (err) {
      setReviewError(
        err instanceof Error
          ? err.message
          : "Unable to save submission review."
      );
    }
  }

  function handleRequestRevision(submission: AssignmentSubmission) {
    const feedback = window.prompt(
      "Enter feedback explaining what the student needs to revise:"
    );

    if (feedback === null) return;

    if (!feedback.trim()) {
      window.alert("Please provide feedback before requesting revision.");
      return;
    }

    try {
      requestRevision(submission.id, feedback.trim());
      setSelectedSubmission(null);
      setIsSubmissionDetailsOpen(false);
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Unable to request revision."
      );
    }
  }

  function openSubmissionDetails(submission: AssignmentSubmission) {
    setSelectedSubmission(submission);
    setIsSubmissionDetailsOpen(true);
  }

  // ========================================
  // Render
  // ========================================

  return (
    <div className="space-y-6 pb-10">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="text-indigo-500" size={24} />

            <h1 className="text-2xl font-semibold text-[var(--foreground)]">
              Assignments Management
            </h1>
          </div>

          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Create assignments, manage submissions and evaluate student work.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Assignment
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Assignments"
          value={stats.total}
          icon={ClipboardList}
          description="All assignments"
        />

        <StatCard
          title="Published"
          value={stats.published}
          icon={CheckCircle2}
          description="Visible to students"
        />

        <StatCard
          title="Drafts"
          value={stats.drafts}
          icon={FileText}
          description="Not yet published"
        />

        <StatCard
          title="Archived"
          value={stats.archived}
          icon={Archive}
          description="Archived assignments"
        />

        <StatCard
          title="Total Submissions"
          value={stats.submissions}
          icon={Users}
          description="Student submissions received"
        />

        <StatCard
          title="Pending Reviews"
          value={stats.pendingReviews}
          icon={Clock3}
          description="Awaiting evaluation"
        />

        <StatCard
          title="Reviewed"
          value={stats.reviewed}
          icon={Award}
          description="Evaluations completed"
        />
      </div>

      {/* ================================== */}
      {/* Assignment Management */}
      {/* ================================== */}

      <section className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            Assignment Library
          </h2>

          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Create, publish and manage assignments across cohorts.
          </p>
        </div>

        {/* Assignment Filters */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search assignments..."
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-2.5 pl-10 pr-4 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Filter
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                />

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-2.5 pl-9 pr-8 text-sm text-[var(--foreground)] outline-none sm:w-44"
                >
                  {publicationStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status === "ALL"
                        ? "All Statuses"
                        : formatLabel(status)}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={difficultyFilter}
                onChange={(event) =>
                  setDifficultyFilter(event.target.value)
                }
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none sm:w-48"
              >
                <option value="ALL">All Difficulties</option>

                {difficulties.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {formatLabel(difficulty)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Assignment Table */}
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="flex flex-col gap-2 border-b border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-[var(--foreground)]">
                All Assignments
              </h3>

              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Showing {filteredAssignments.length} of {assignments.length} assignments
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
                setDifficultyFilter("ALL");
              }}
              className="inline-flex items-center gap-2 self-start text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              <RefreshCw size={15} />
              Reset Filters
            </button>
          </div>

          {filteredAssignments.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <ClipboardList
                size={36}
                className="mx-auto text-[var(--muted-foreground)]"
              />

              <h3 className="mt-4 font-medium text-[var(--foreground)]">
                No assignments found
              </h3>

              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Create an assignment or change your filters.
              </p>

              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Create Assignment
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-[var(--background)]">
                  <tr className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
                    <th className="px-5 py-4 font-medium">Assignment</th>
                    <th className="px-5 py-4 font-medium">Cohort</th>
                    <th className="px-5 py-4 font-medium">Mentor</th>
                    <th className="px-5 py-4 font-medium">Due Date</th>
                    <th className="px-5 py-4 font-medium">Submissions</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {filteredAssignments.map((assignment) => (
                    <tr
                      key={assignment.id}
                      className="transition hover:bg-[var(--background)]"
                    >
                      <td className="px-5 py-4">
                        <div className="max-w-[240px]">
                          <p className="truncate text-sm font-medium text-[var(--foreground)]">
                            {assignment.title}
                          </p>

                          <span
                            className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${difficultyStyle(assignment.difficulty)}`}
                          >
                            {formatLabel(assignment.difficulty)}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[var(--foreground)]">
                        {getCohortName(assignment.cohortId)}
                      </td>

                      <td className="px-5 py-4 text-sm text-[var(--foreground)]">
                        {getMentorName(assignment.mentorId)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                          <Clock3
                            size={15}
                            className="text-[var(--muted-foreground)]"
                          />
                          {formatDate(assignment.dueDate)}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[var(--foreground)]">
                        {getSubmissionCount(assignment.id)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(assignment.publicationStatus)}`}
                        >
                          {formatLabel(assignment.publicationStatus)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="relative flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenActionId(
                                openActionId === assignment.id
                                  ? null
                                  : assignment.id
                              )
                            }
                            className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--background)] hover:text-[var(--foreground)]"
                            aria-label="Open assignment actions"
                          >
                            <MoreHorizontal size={19} />
                          </button>

                          {openActionId === assignment.id && (
                            <>
                              <button
                                type="button"
                                aria-label="Close actions menu"
                                className="fixed inset-0 z-10 cursor-default"
                                onClick={() => setOpenActionId(null)}
                              />

                              <div className="absolute right-0 top-10 z-20 w-48 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-xl">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedAssignment(assignment);
                                    setOpenActionId(null);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-[var(--foreground)] hover:bg-[var(--background)]"
                                >
                                  <Eye size={16} />
                                  View Details
                                </button>

                                {assignment.publicationStatus !== "ARCHIVED" && (
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(assignment)}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-[var(--foreground)] hover:bg-[var(--background)]"
                                  >
                                    <Pencil size={16} />
                                    Edit Assignment
                                  </button>
                                )}

                                {assignment.publicationStatus === "DRAFT" && (
                                  <button
                                    type="button"
                                    onClick={() => handlePublish(assignment)}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-green-500 hover:bg-[var(--background)]"
                                  >
                                    <Send size={16} />
                                    Publish
                                  </button>
                                )}

                                {assignment.publicationStatus !== "ARCHIVED" && (
                                  <button
                                    type="button"
                                    onClick={() => handleArchive(assignment)}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-amber-500 hover:bg-[var(--background)]"
                                  >
                                    <Archive size={16} />
                                    Archive
                                  </button>
                                )}

                                <div className="my-1 border-t border-[var(--border)]" />

                                <button
                                  type="button"
                                  onClick={() => handleDelete(assignment)}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-red-500 hover:bg-[var(--background)]"
                                >
                                  <Trash2 size={16} />
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* ================================== */}
      {/* Submission Management */}
      {/* ================================== */}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            Student Submissions
          </h2>

          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Review student work, assign marks and provide feedback.
          </p>
        </div>

        {/* Submission Filters */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              />

              <input
                value={submissionSearch}
                onChange={(event) =>
                  setSubmissionSearch(event.target.value)
                }
                placeholder="Search by student or assignment..."
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-2.5 pl-10 pr-4 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={submissionFilter}
              onChange={(event) => setSubmissionFilter(event.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none sm:w-56"
            >
              {submissionStatuses.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL"
                    ? "All Submission Statuses"
                    : formatLabel(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submission Table */}
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <div className="border-b border-[var(--border)] px-5 py-4">
            <h3 className="font-semibold text-[var(--foreground)]">
              Submission Records
            </h3>

            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              {filteredSubmissions.length} submission records
            </p>
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <FileText
                size={34}
                className="mx-auto text-[var(--muted-foreground)]"
              />

              <h3 className="mt-4 font-medium text-[var(--foreground)]">
                No submissions found
              </h3>

              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Student submissions will appear here when received.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-[var(--background)]">
                  <tr className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
                    <th className="px-5 py-4 font-medium">Student</th>
                    <th className="px-5 py-4 font-medium">Assignment</th>
                    <th className="px-5 py-4 font-medium">Submitted</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Score</th>
                    <th className="px-5 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {filteredSubmissions.map((submission) => {
                    const assignment = assignments.find(
                      (item) => item.id === submission.assignmentId
                    );

                    return (
                      <tr
                        key={submission.id}
                        className="transition hover:bg-[var(--background)]"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-[var(--foreground)]">
                            {getStudentName(submission.studentId)}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                            <Mail size={12} />
                            {getStudentEmail(submission.studentId)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="max-w-[220px] truncate text-sm font-medium text-[var(--foreground)]">
                            {assignment?.title ?? "Deleted Assignment"}
                          </p>

                          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                            {assignment
                              ? getCohortName(assignment.cohortId)
                              : "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-[var(--foreground)]">
                          {formatDate(submission.submittedAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${submissionStatusStyle(submission.status)}`}
                          >
                            {formatLabel(submission.status)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-[var(--foreground)]">
                          {submission.earnedPoints !== undefined && assignment
                            ? `${submission.earnedPoints}/${assignment.maxPoints}`
                            : "Not graded"}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                openSubmissionDetails(submission)
                              }
                              title="View submission"
                              className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted-foreground)] hover:bg-[var(--background)] hover:text-[var(--foreground)]"
                            >
                              <Eye size={16} />
                            </button>

                            {submission.status !== "IN_PROGRESS" && (
                              <button
                                type="button"
                                onClick={() => openReviewModal(submission)}
                                title="Evaluate submission"
                                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                              >
                                <Award size={15} />
                                Evaluate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* ================================== */}
      {/* Create / Edit Assignment Modal */}
      {/* ================================== */}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[var(--foreground)]">
                  {editingAssignment
                    ? "Edit Assignment"
                    : "Create Assignment"}
                </h2>

                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  Configure assignment details and requirements.
                </p>
              </div>

              <button
                type="button"
                onClick={closeFormModal}
                className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--background)]"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Assignment Title *
                </label>

                <input
                  required
                  value={form.title}
                  onChange={(event) =>
                    handleFormChange("title", event.target.value)
                  }
                  placeholder="Enter assignment title"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Description *
                </label>

                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    handleFormChange("description", event.target.value)
                  }
                  placeholder="Describe the assignment..."
                  className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Instructions
                </label>

                <textarea
                  rows={3}
                  value={form.instructions}
                  onChange={(event) =>
                    handleFormChange("instructions", event.target.value)
                  }
                  placeholder="Add detailed instructions..."
                  className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Cohort *
                  </label>

                  <select
                    required
                    disabled={Boolean(editingAssignment)}
                    value={form.cohortId}
                    onChange={(event) =>
                      handleFormChange("cohortId", event.target.value)
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500 disabled:opacity-60"
                  >
                    <option value="">Select cohort</option>

                    {cohorts
                      .filter((cohort) => cohort.status !== "ARCHIVED")
                      .map((cohort) => (
                        <option key={cohort.id} value={cohort.id}>
                          {cohort.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Mentor *
                  </label>

                  <select
                    required
                    disabled={Boolean(editingAssignment) || !form.cohortId}
                    value={form.mentorId}
                    onChange={(event) =>
                      handleFormChange("mentorId", event.target.value)
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500 disabled:opacity-60"
                  >
                    <option value="">Select mentor</option>

                    {availableMentors.map((mentor) => (
                      <option key={mentor.id} value={mentor.id}>
                        {mentor.fullName}
                      </option>
                    ))}
                  </select>

                  {form.cohortId &&
                    availableMentors.length === 0 &&
                    !editingAssignment && (
                      <p className="mt-1 text-xs text-amber-500">
                        No active mentor assigned to this cohort.
                      </p>
                    )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Difficulty *
                  </label>

                  <select
                    value={form.difficulty}
                    onChange={(event) =>
                      handleFormChange(
                        "difficulty",
                        event.target.value as AssignmentDifficulty
                      )
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                  >
                    {difficulties.map((difficulty) => (
                      <option key={difficulty} value={difficulty}>
                        {formatLabel(difficulty)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Due Date *
                  </label>

                  <input
                    required
                    type="date"
                    value={form.dueDate}
                    onChange={(event) =>
                      handleFormChange("dueDate", event.target.value)
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                    Maximum Points *
                  </label>

                  <input
                    required
                    type="number"
                    min={1}
                    step={1}
                    value={form.maxPoints}
                    onChange={(event) =>
                      handleFormChange(
                        "maxPoints",
                        Number(event.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {editingAssignment && (
                <p className="text-xs text-[var(--muted-foreground)]">
                  Cohort and mentor cannot be changed after assignment creation.
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--background)]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  {editingAssignment
                    ? "Save Changes"
                    : "Create Assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================== */}
      {/* Assignment Details Modal */}
      {/* ================================== */}

      {currentDetails && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[var(--foreground)]">
                  Assignment Details
                </h2>

                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  Assignment information and submission overview.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAssignment(null)}
                className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--background)]"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(currentDetails.publicationStatus)}`}
                  >
                    {formatLabel(currentDetails.publicationStatus)}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${difficultyStyle(currentDetails.difficulty)}`}
                  >
                    {formatLabel(currentDetails.difficulty)}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-semibold text-[var(--foreground)]">
                  {currentDetails.title}
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--muted-foreground)]">
                  {currentDetails.description}
                </p>
              </div>

              {currentDetails.instructions && (
                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <h4 className="text-sm font-semibold text-[var(--foreground)]">
                    Instructions
                  </h4>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--muted-foreground)]">
                    {currentDetails.instructions}
                  </p>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">Cohort</p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {getCohortName(currentDetails.cohortId)}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">Mentor</p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {getMentorName(currentDetails.mentorId)}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">Due Date</p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {formatDate(currentDetails.dueDate)}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">Maximum Points</p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {currentDetails.maxPoints}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">Total Submissions</p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {detailSubmissions.length}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">Created</p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {formatDate(currentDetails.createdAt)}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border)] p-4">
                <h4 className="font-semibold text-[var(--foreground)]">
                  Submission Overview
                </h4>

                {detailSubmissions.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--muted-foreground)]">
                    No student submissions yet.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {detailSubmissions.map((submission) => (
                      <div
                        key={submission.id}
                        className="flex flex-col gap-3 rounded-lg bg-[var(--background)] p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-sm font-medium text-[var(--foreground)]">
                            {getStudentName(submission.studentId)}
                          </p>

                          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                            {getStudentEmail(submission.studentId)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-xs ${submissionStatusStyle(submission.status)}`}>
                            {formatLabel(submission.status)}
                          </span>

                          {submission.earnedPoints !== undefined && (
                            <span className="text-xs font-medium text-green-500">
                              {submission.earnedPoints}/{currentDetails.maxPoints} points
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => openSubmissionDetails(submission)}
                            className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                            title="View submission"
                          >
                            <Eye size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--border)] pt-5">
                {currentDetails.publicationStatus !== "ARCHIVED" && (
                  <button
                    type="button"
                    onClick={() => {
                      const assignment = currentDetails;
                      setSelectedAssignment(null);
                      openEditModal(assignment);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--background)]"
                  >
                    <Pencil size={16} />
                    Edit Assignment
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedAssignment(null)}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================== */}
      {/* Submission Details Modal */}
      {/* ================================== */}

      {isSubmissionDetailsOpen && selectedSubmission && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[var(--foreground)]">
                  Submission Details
                </h2>

                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  Student work and evaluation information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsSubmissionDetailsOpen(false);
                  setSelectedSubmission(null);
                }}
                className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--background)]"
                aria-label="Close submission details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${submissionStatusStyle(selectedSubmission.status)}`}>
                  {formatLabel(selectedSubmission.status)}
                </span>

                <h3 className="mt-3 text-xl font-semibold text-[var(--foreground)]">
                  {getStudentName(selectedSubmission.studentId)}
                </h3>

                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  {getStudentEmail(selectedSubmission.studentId)}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">Assignment</p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {assignments.find(
                      (item) => item.id === selectedSubmission.assignmentId
                    )?.title ?? "Deleted Assignment"}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <p className="text-xs text-[var(--muted-foreground)]">Submitted At</p>
                  <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                    {formatDate(selectedSubmission.submittedAt)}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-[var(--foreground)]">
                  Project Links
                </h4>

                {selectedSubmission.githubUrl ? (
                  <a
                    href={selectedSubmission.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-3 text-sm text-indigo-500 hover:bg-[var(--background)]"
                  >
                    <span className="flex items-center gap-2">
                      <Code2 size={17} />
                      GitHub Repository
                    </span>

                    <ExternalLink size={15} />
                  </a>
                ) : (
                  <p className="rounded-lg bg-[var(--background)] p-3 text-sm text-[var(--muted-foreground)]">
                    No GitHub repository provided.
                  </p>
                )}

                {selectedSubmission.liveProjectUrl ? (
                  <a
                    href={selectedSubmission.liveProjectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-3 text-sm text-indigo-500 hover:bg-[var(--background)]"
                  >
                    <span className="flex items-center gap-2">
                      <ExternalLink size={17} />
                      Live Project
                    </span>

                    <ExternalLink size={15} />
                  </a>
                ) : (
                  <p className="rounded-lg bg-[var(--background)] p-3 text-sm text-[var(--muted-foreground)]">
                    No live project URL provided.
                  </p>
                )}
              </div>

              <div>
                <h4 className="font-semibold text-[var(--foreground)]">
                  Student Explanation
                </h4>

                <p className="mt-2 whitespace-pre-wrap rounded-lg border border-[var(--border)] bg-[var(--background)] p-4 text-sm leading-6 text-[var(--muted-foreground)]">
                  {selectedSubmission.explanation || "No explanation provided."}
                </p>
              </div>

              {selectedSubmission.attachments.length > 0 && (
                <div>
                  <h4 className="font-semibold text-[var(--foreground)]">
                    Attachments
                  </h4>

                  <div className="mt-2 space-y-2">
                    {selectedSubmission.attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex items-center gap-2 rounded-lg border border-[var(--border)] p-3 text-sm text-[var(--foreground)]"
                      >
                        <FileText size={16} />
                        {attachment.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedSubmission.mentorFeedback && (
                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                    <MessageSquare size={16} />
                    Mentor Feedback
                  </h4>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--muted-foreground)]">
                    {selectedSubmission.mentorFeedback}
                  </p>
                </div>
              )}

              {selectedSubmission.earnedPoints !== undefined && (
                <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4">
                  <p className="text-sm text-[var(--muted-foreground)]">
                    Awarded Points
                  </p>

                  <p className="mt-1 text-2xl font-semibold text-green-500">
                    {selectedSubmission.earnedPoints}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--border)] pt-5">
                {selectedSubmission.status !== "IN_PROGRESS" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleRequestRevision(selectedSubmission)}
                      className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 px-4 py-2.5 text-sm font-medium text-amber-500 hover:bg-amber-500/10"
                    >
                      <RotateCcw size={16} />
                      Request Revision
                    </button>

                    <button
                      type="button"
                      onClick={() => openReviewModal(selectedSubmission)}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                      <Award size={16} />
                      Evaluate Submission
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsSubmissionDetailsOpen(false);
                    setSelectedSubmission(null);
                  }}
                  className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--background)]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================== */}
      {/* Review Submission Modal */}
      {/* ================================== */}

      {isReviewOpen && selectedSubmission && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[var(--foreground)]">
                  Evaluate Submission
                </h2>

                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  Assign marks and provide feedback.
                </p>
              </div>

              <button
                type="button"
                onClick={closeReviewModal}
                className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--background)]"
                aria-label="Close review"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-5 p-6">
              {reviewError && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                  {reviewError}
                </div>
              )}

              <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {getStudentName(selectedSubmission.studentId)}
                </p>

                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {assignments.find(
                    (item) => item.id === selectedSubmission.assignmentId
                  )?.title ?? "Deleted Assignment"}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Earned Points *
                </label>

                <input
                  required
                  type="number"
                  min={0}
                  max={
                    assignments.find(
                      (item) => item.id === selectedSubmission.assignmentId
                    )?.maxPoints ?? 0
                  }
                  step={1}
                  value={reviewPoints}
                  onChange={(event) => setReviewPoints(event.target.value)}
                  placeholder="Enter earned points"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                />

                <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                  Maximum:{" "}
                  {assignments.find(
                    (item) => item.id === selectedSubmission.assignmentId
                  )?.maxPoints ?? 0}{" "}
                  points
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Feedback
                </label>

                <textarea
                  rows={5}
                  value={reviewFeedback}
                  onChange={(event) =>
                    setReviewFeedback(event.target.value)
                  }
                  placeholder="Provide constructive feedback to the student..."
                  className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeReviewModal}
                  className="rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--background)]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  <CheckCircle2 size={16} />
                  Save Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
