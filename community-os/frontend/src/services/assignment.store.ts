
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

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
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

        const assignment: Assignment = {
          id,
          cohortId: input.cohortId,
          mentorId: input.mentorId,
          title: input.title.trim(),
          description: input.description.trim(),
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
          assignments: state.assignments.map((assignment) =>
            assignment.id === assignmentId
              ? {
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
                  updatedAt: getCurrentDate(),
                }
              : assignment
          ),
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
            assignment.id === assignmentId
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
          const existing = state.submissions.find(
            (submission) =>
              submission.assignmentId === input.assignmentId &&
              submission.studentId === input.studentId
          );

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
          const existing = state.submissions.find(
            (submission) =>
              submission.assignmentId === input.assignmentId &&
              submission.studentId === input.studentId
          );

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
                      status: "SUBMITTED",
                      submittedAt: now,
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

        set((state) => ({
          submissions: state.submissions.map((submission) =>
            submission.id === input.submissionId
              ? {
                  ...submission,
                  earnedPoints: input.earnedPoints,
                  mentorFeedback: input.mentorFeedback,
                  reviewedBy: input.reviewedBy,
                  reviewedAt: now,
                  status: "REVIEWED",
                  updatedAt: now,
                }
              : submission
          ),
        }));
      },

      // ====================================
      // Request Revision
      // ====================================

      requestRevision: (submissionId, mentorFeedback) => {
        set((state) => ({
          submissions: state.submissions.map((submission) =>
            submission.id === submissionId
              ? {
                  ...submission,
                  mentorFeedback,
                  status: "REVISION_REQUESTED",
                  updatedAt: getCurrentDate(),
                }
              : submission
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
      name: "nexora-assignments-v1",
      version: 1,
    }
  )
);
