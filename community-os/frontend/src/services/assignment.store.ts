
import { create } from "zustand";
import { persist } from "zustand/middleware";

// ========================================
// Types
// ========================================

export type AssignmentDifficulty = "EASY" | "MEDIUM" | "HARD";

export type AssignmentPublicationStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "ARCHIVED";

export type AssignmentSubmissionStatus =
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "REVIEWED"
  | "REVISION_REQUESTED";

// ========================================
// Attachment
// ========================================

export interface AssignmentAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url?: string;
}

// ========================================
// Assignment
// ========================================

export interface Assignment {
  id: string;
  cohortId: string;
  mentorId: string;
  title: string;
  description: string;
  instructions?: string;
  difficulty: AssignmentDifficulty;
  publicationStatus: AssignmentPublicationStatus;
  dueDate: string;
  maxPoints: number;
  createdAt: string;
  updatedAt: string;
}

// ========================================
// Assignment Submission
// ========================================

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: AssignmentSubmissionStatus;
  githubUrl?: string;
  liveProjectUrl?: string;
  explanation?: string;
  attachments: AssignmentAttachment[];
  submittedAt?: string;
  earnedPoints?: number;
  mentorFeedback?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// ========================================
// Input Types
// ========================================

export interface CreateAssignmentInput {
  cohortId: string;
  mentorId: string;
  title: string;
  description: string;
  instructions?: string;
  difficulty: AssignmentDifficulty;
  dueDate: string;
  maxPoints: number;
}

export interface UpdateAssignmentInput {
  cohortId?: string;
  mentorId?: string;
  title?: string;
  description?: string;
  instructions?: string;
  difficulty?: AssignmentDifficulty;
  dueDate?: string;
  maxPoints?: number;
}

export interface SaveSubmissionDraftInput {
  assignmentId: string;
  studentId: string;
  githubUrl?: string;
  liveProjectUrl?: string;
  explanation?: string;
  attachments?: AssignmentAttachment[];
}

export interface SubmitAssignmentInput
  extends SaveSubmissionDraftInput {}

export interface ReviewSubmissionInput {
  submissionId: string;
  earnedPoints: number;
  mentorFeedback?: string;
  reviewedBy: string;
}

// ========================================
// Store Interface
// ========================================

interface AssignmentState {
  assignments: Assignment[];
  submissions: AssignmentSubmission[];

  createAssignment: (
    input: CreateAssignmentInput
  ) => string;

  updateAssignment: (
    assignmentId: string,
    input: UpdateAssignmentInput
  ) => void;

  deleteAssignment: (assignmentId: string) => void;

  publishAssignment: (assignmentId: string) => void;

  archiveAssignment: (assignmentId: string) => void;

  saveSubmissionDraft: (
    input: SaveSubmissionDraftInput
  ) => void;

  submitAssignment: (
    input: SubmitAssignmentInput
  ) => void;

  reviewSubmission: (
    input: ReviewSubmissionInput
  ) => void;

  requestRevision: (
    submissionId: string,
    mentorFeedback: string
  ) => void;

  getAssignmentById: (
    assignmentId: string
  ) => Assignment | undefined;

  getAssignmentsByCohort: (
    cohortId: string
  ) => Assignment[];

  getStudentSubmissions: (
    studentId: string
  ) => AssignmentSubmission[];

  getAssignmentSubmissions: (
    assignmentId: string
  ) => AssignmentSubmission[];
}

// ========================================
// Helpers
// ========================================

const generateId = () => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
};

const getCurrentDate = () => new Date().toISOString();

// ========================================
// Assignment Store
// ========================================

export const useAssignmentStore = create<AssignmentState>()(
  persist(
    (set, get) => ({
      assignments: [],
      submissions: [],

      // ====================================
      // Create Assignment
      // ====================================

      createAssignment: (input) => {
        const now = getCurrentDate();
        const id = generateId();

        const title = input.title.trim();
        const description = input.description.trim();

        if (!title || !description) {
          throw new Error(
            "Assignment title and description are required."
          );
        }

        if (
          !input.cohortId ||
          !input.mentorId ||
          !Number.isFinite(input.maxPoints) ||
          input.maxPoints <= 0
        ) {
          throw new Error("Invalid assignment details.");
        }

        const assignment: Assignment = {
          id,
          cohortId: input.cohortId,
          mentorId: input.mentorId,
          title,
          description,
          instructions: input.instructions?.trim(),
          difficulty: input.difficulty,
          publicationStatus: "DRAFT",
          dueDate: input.dueDate,
          maxPoints: input.maxPoints,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          assignments: [...state.assignments, assignment],
        }));

        return id;
      },

      // ====================================
      // Update Assignment
      // ====================================

      updateAssignment: (assignmentId, input) => {
        set((state) => ({
          assignments: state.assignments.map((assignment) => {
            if (assignment.id !== assignmentId) {
              return assignment;
            }

            if (assignment.publicationStatus === "ARCHIVED") {
              return assignment;
            }

            return {
              ...assignment,
              ...input,
              title:
                input.title !== undefined
                  ? input.title.trim()
                  : assignment.title,
              description:
                input.description !== undefined
                  ? input.description.trim()
                  : assignment.description,
              instructions:
                input.instructions !== undefined
                  ? input.instructions.trim()
                  : assignment.instructions,
              updatedAt: getCurrentDate(),
            };
          }),
        }));
      },

      // ====================================
      // Delete Assignment
      // ====================================

      deleteAssignment: (assignmentId) => {
        set((state) => ({
          assignments: state.assignments.filter(
            (assignment) => assignment.id !== assignmentId
          ),

          submissions: state.submissions.filter(
            (submission) =>
              submission.assignmentId !== assignmentId
          ),
        }));
      },

      // ====================================
      // Publish Assignment
      // ====================================

      publishAssignment: (assignmentId) => {
        set((state) => ({
          assignments: state.assignments.map((assignment) =>
            assignment.id === assignmentId &&
            assignment.publicationStatus !== "ARCHIVED"
              ? {
                  ...assignment,
                  publicationStatus: "PUBLISHED",
                  updatedAt: getCurrentDate(),
                }
              : assignment
          ),
        }));
      },

      // ====================================
      // Archive Assignment
      // ====================================

      archiveAssignment: (assignmentId) => {
        set((state) => ({
          assignments: state.assignments.map((assignment) =>
            assignment.id === assignmentId
              ? {
                  ...assignment,
                  publicationStatus: "ARCHIVED",
                  updatedAt: getCurrentDate(),
                }
              : assignment
          ),
        }));
      },

      // ====================================
      // Save Submission Draft
      // ====================================

      saveSubmissionDraft: (input) => {
        const now = getCurrentDate();

        set((state) => {
          const assignment = state.assignments.find(
            (item) => item.id === input.assignmentId
          );

          if (
            !assignment ||
            assignment.publicationStatus !== "PUBLISHED"
          ) {
            return state;
          }

          const existing = state.submissions.find(
            (submission) =>
              submission.assignmentId === input.assignmentId &&
              submission.studentId === input.studentId
          );

          if (existing?.status === "UNDER_REVIEW") {
            return state;
          }

          if (existing?.status === "REVIEWED") {
            return state;
          }

          if (existing) {
            return {
              submissions: state.submissions.map((submission) =>
                submission.id === existing.id
                  ? {
                      ...submission,
                      githubUrl: input.githubUrl,
                      liveProjectUrl: input.liveProjectUrl,
                      explanation: input.explanation,
                      attachments: input.attachments ?? [],
                      status: "IN_PROGRESS",
                      updatedAt: now,
                    }
                  : submission
              ),
            };
          }

          const newSubmission: AssignmentSubmission = {
            id: generateId(),
            assignmentId: input.assignmentId,
            studentId: input.studentId,
            status: "IN_PROGRESS",
            githubUrl: input.githubUrl,
            liveProjectUrl: input.liveProjectUrl,
            explanation: input.explanation,
            attachments: input.attachments ?? [],
            createdAt: now,
            updatedAt: now,
          };

          return {
            submissions: [...state.submissions, newSubmission],
          };
        });
      },

      // ====================================
      // Submit Assignment
      // ====================================

      submitAssignment: (input) => {
        const now = getCurrentDate();

        set((state) => {
          const assignment = state.assignments.find(
            (item) => item.id === input.assignmentId
          );

          if (
            !assignment ||
            assignment.publicationStatus !== "PUBLISHED"
          ) {
            return state;
          }

          const existing = state.submissions.find(
            (submission) =>
              submission.assignmentId === input.assignmentId &&
              submission.studentId === input.studentId
          );

          if (existing?.status === "UNDER_REVIEW") {
            return state;
          }

          if (
            existing?.status === "REVIEWED" &&
            !existing.mentorFeedback
          ) {
            return state;
          }

          if (existing) {
            return {
              submissions: state.submissions.map((submission) =>
                submission.id === existing.id
                  ? {
                      ...submission,
                      githubUrl: input.githubUrl,
                      liveProjectUrl: input.liveProjectUrl,
                      explanation: input.explanation,
                      attachments: input.attachments ?? [],

                      // New submission must be reviewed again.
                      status: "SUBMITTED",
                      submittedAt: now,

                      // Clear old active review data.
                      earnedPoints: undefined,
                      mentorFeedback: undefined,
                      reviewedAt: undefined,
                      reviewedBy: undefined,

                      updatedAt: now,
                    }
                  : submission
              ),
            };
          }

          const newSubmission: AssignmentSubmission = {
            id: generateId(),
            assignmentId: input.assignmentId,
            studentId: input.studentId,
            status: "SUBMITTED",
            githubUrl: input.githubUrl,
            liveProjectUrl: input.liveProjectUrl,
            explanation: input.explanation,
            attachments: input.attachments ?? [],
            submittedAt: now,
            createdAt: now,
            updatedAt: now,
          };

          return {
            submissions: [...state.submissions, newSubmission],
          };
        });
      },

      // ====================================
      // Review Submission
      // ====================================

      reviewSubmission: (input) => {
        const now = getCurrentDate();

        const submission = get().submissions.find(
          (item) => item.id === input.submissionId
        );

        if (!submission) {
          throw new Error("Submission not found.");
        }

        const assignment = get().assignments.find(
          (item) => item.id === submission.assignmentId
        );

        if (!assignment) {
          throw new Error("Assignment not found.");
        }

        if (
          submission.status !== "SUBMITTED" &&
          submission.status !== "UNDER_REVIEW"
        ) {
          throw new Error(
            "Only submitted assignments can be reviewed."
          );
        }

        if (
          !Number.isFinite(input.earnedPoints) ||
          input.earnedPoints < 0 ||
          input.earnedPoints > assignment.maxPoints
        ) {
          throw new Error(
            `Marks must be between 0 and ${assignment.maxPoints}.`
          );
        }

        if (!input.reviewedBy.trim()) {
          throw new Error("Reviewer information is required.");
        }

        set((state) => ({
          submissions: state.submissions.map((item) =>
            item.id === input.submissionId
              ? {
                  ...item,
                  earnedPoints: input.earnedPoints,
                  mentorFeedback: input.mentorFeedback?.trim() || undefined,
                  reviewedBy: input.reviewedBy,
                  reviewedAt: now,
                  status: "REVIEWED",
                  updatedAt: now,
                }
              : item
          ),
        }));
      },

      // ====================================
      // Request Revision
      // ====================================

      requestRevision: (submissionId, mentorFeedback) => {
        const feedback = mentorFeedback.trim();

        if (!feedback) {
          throw new Error(
            "Mentor feedback is required for a revision request."
          );
        }

        const submission = get().submissions.find(
          (item) => item.id === submissionId
        );

        if (!submission) {
          throw new Error("Submission not found.");
        }

        if (
          submission.status !== "SUBMITTED" &&
          submission.status !== "UNDER_REVIEW"
        ) {
          throw new Error(
            "Revision can only be requested for submitted work."
          );
        }

        set((state) => ({
          submissions: state.submissions.map((item) =>
            item.id === submissionId
              ? {
                  ...item,

                  // Keep revision instructions visible to student.
                  mentorFeedback: feedback,

                  // Previous score is no longer a final result.
                  earnedPoints: undefined,
                  reviewedAt: undefined,
                  reviewedBy: undefined,

                  status: "REVISION_REQUESTED",
                  updatedAt: getCurrentDate(),
                }
              : item
          ),
        }));
      },

      // ====================================
      // Get Assignment By ID
      // ====================================

      getAssignmentById: (assignmentId) => {
        return get().assignments.find(
          (assignment) => assignment.id === assignmentId
        );
      },

      // ====================================
      // Get Assignments By Cohort
      // ====================================

      getAssignmentsByCohort: (cohortId) => {
        return get().assignments.filter(
          (assignment) =>
            assignment.cohortId === cohortId &&
            assignment.publicationStatus === "PUBLISHED"
        );
      },

      // ====================================
      // Get Student Submissions
      // ====================================

      getStudentSubmissions: (studentId) => {
        return get().submissions.filter(
          (submission) => submission.studentId === studentId
        );
      },

      // ====================================
      // Get Assignment Submissions
      // ====================================

      getAssignmentSubmissions: (assignmentId) => {
        return get().submissions.filter(
          (submission) => submission.assignmentId === assignmentId
        );
      },
    }),

    {
      // Keep existing storage key and version
      // so existing local development data is preserved.
      name: "nexora-assignments-v1",
      version: 1,
    }
  )
);
