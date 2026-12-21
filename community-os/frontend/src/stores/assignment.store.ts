
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockMentorAssignments } from "../features/mentor-dashboard/data/mentor-dashboard.mock";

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

export interface AssignmentAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url?: string;
}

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

interface CreateAssignmentInput {
  cohortId: string;
  mentorId: string;
  title: string;
  description: string;
  instructions?: string;
  difficulty: AssignmentDifficulty;
  dueDate: string;
  maxPoints: number;
}

interface UpdateAssignmentInput {
  title?: string;
  description?: string;
  instructions?: string;
  difficulty?: AssignmentDifficulty;
  dueDate?: string;
  maxPoints?: number;
}

interface SubmitAssignmentInput {
  assignmentId: string;
  studentId: string;
  githubUrl?: string;
  liveProjectUrl?: string;
  explanation?: string;
  attachments?: AssignmentAttachment[];
}

interface ReviewSubmissionInput {
  submissionId: string;
  mentorId: string;
  earnedPoints: number;
  mentorFeedback: string;
}

interface AssignmentStore {
  assignments: Assignment[];
  submissions: AssignmentSubmission[];

  createAssignment: (input: CreateAssignmentInput) => string;
  updateAssignment: (
    assignmentId: string,
    input: UpdateAssignmentInput
  ) => void;
  deleteAssignment: (assignmentId: string) => void;

  publishAssignment: (assignmentId: string) => void;
  archiveAssignment: (assignmentId: string) => void;

  saveSubmissionDraft: (input: SubmitAssignmentInput) => void;
  submitAssignment: (input: SubmitAssignmentInput) => void;

  reviewSubmission: (input: ReviewSubmissionInput) => void;
  requestRevision: (
    submissionId: string,
    mentorFeedback: string
  ) => void;

  getAssignmentById: (assignmentId: string) => Assignment | undefined;
  getAssignmentsByCohort: (cohortId: string) => Assignment[];
  getStudentSubmissions: (studentId: string) => AssignmentSubmission[];
  getAssignmentSubmissions: (
    assignmentId: string
  ) => AssignmentSubmission[];
}

const now = () => new Date().toISOString();

const createId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const initialAssignments: Assignment[] = mockMentorAssignments.map(
  (assignment) => ({
    id: assignment.id,
    cohortId: assignment.cohortId,
    mentorId: "mentor-001",
    title: assignment.title,
    description: assignment.description,
    difficulty: assignment.difficulty,
    publicationStatus: "PUBLISHED",
    dueDate: assignment.dueDate,
    maxPoints: assignment.maxPoints,
    createdAt: now(),
    updatedAt: now(),
  })
);

export const useAssignmentStore = create<AssignmentStore>()(
  persist(
    (set, get) => ({
      assignments: initialAssignments,
      submissions: [],

      createAssignment: (input) => {
        const timestamp = now();
        const id = createId("assignment");

        const assignment: Assignment = {
          ...input,
          id,
          publicationStatus: "DRAFT",
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        set((state) => ({
          assignments: [...state.assignments, assignment],
        }));

        return id;
      },

      updateAssignment: (assignmentId, input) => {
        set((state) => ({
          assignments: state.assignments.map((assignment) =>
            assignment.id === assignmentId
              ? {
                  ...assignment,
                  ...input,
                  updatedAt: now(),
                }
              : assignment
          ),
        }));
      },

      deleteAssignment: (assignmentId) => {
        set((state) => ({
          assignments: state.assignments.filter(
            (assignment) => assignment.id !== assignmentId
          ),
          submissions: state.submissions.filter(
            (submission) => submission.assignmentId !== assignmentId
          ),
        }));
      },

      publishAssignment: (assignmentId) => {
        set((state) => ({
          assignments: state.assignments.map((assignment) =>
            assignment.id === assignmentId
              ? {
                  ...assignment,
                  publicationStatus: "PUBLISHED",
                  updatedAt: now(),
                }
              : assignment
          ),
        }));
      },

      archiveAssignment: (assignmentId) => {
        set((state) => ({
          assignments: state.assignments.map((assignment) =>
            assignment.id === assignmentId
              ? {
                  ...assignment,
                  publicationStatus: "ARCHIVED",
                  updatedAt: now(),
                }
              : assignment
          ),
        }));
      },

      saveSubmissionDraft: (input) => {
        const timestamp = now();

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
                      ...input,
                      attachments: input.attachments ?? submission.attachments,
                      status: "IN_PROGRESS",
                      updatedAt: timestamp,
                    }
                  : submission
              ),
            };
          }

          const newSubmission: AssignmentSubmission = {
            ...input,
            id: createId("submission"),
            status: "IN_PROGRESS",
            attachments: input.attachments ?? [],
            createdAt: timestamp,
            updatedAt: timestamp,
          };

          return {
            submissions: [...state.submissions, newSubmission],
          };
        });
      },

      submitAssignment: (input) => {
        const timestamp = now();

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
                      ...input,
                      attachments: input.attachments ?? submission.attachments,
                      status: "SUBMITTED",
                      submittedAt: timestamp,
                      updatedAt: timestamp,
                      earnedPoints: undefined,
                      mentorFeedback: undefined,
                      reviewedAt: undefined,
                      reviewedBy: undefined,
                    }
                  : submission
              ),
            };
          }

          const newSubmission: AssignmentSubmission = {
            ...input,
            id: createId("submission"),
            status: "SUBMITTED",
            attachments: input.attachments ?? [],
            submittedAt: timestamp,
            createdAt: timestamp,
            updatedAt: timestamp,
          };

          return {
            submissions: [...state.submissions, newSubmission],
          };
        });
      },

      reviewSubmission: (input) => {
        set((state) => ({
          submissions: state.submissions.map((submission) =>
            submission.id === input.submissionId
              ? {
                  ...submission,
                  status: "REVIEWED",
                  earnedPoints: input.earnedPoints,
                  mentorFeedback: input.mentorFeedback,
                  reviewedAt: now(),
                  reviewedBy: input.mentorId,
                  updatedAt: now(),
                }
              : submission
          ),
        }));
      },

      requestRevision: (submissionId, mentorFeedback) => {
        set((state) => ({
          submissions: state.submissions.map((submission) =>
            submission.id === submissionId
              ? {
                  ...submission,
                  status: "REVISION_REQUESTED",
                  mentorFeedback,
                  reviewedAt: now(),
                  updatedAt: now(),
                }
              : submission
          ),
        }));
      },

      getAssignmentById: (assignmentId) =>
        get().assignments.find(
          (assignment) => assignment.id === assignmentId
        ),

      getAssignmentsByCohort: (cohortId) =>
        get().assignments.filter(
          (assignment) =>
            assignment.cohortId === cohortId &&
            assignment.publicationStatus === "PUBLISHED"
        ),

      getStudentSubmissions: (studentId) =>
        get().submissions.filter(
          (submission) => submission.studentId === studentId
        ),

      getAssignmentSubmissions: (assignmentId) =>
        get().submissions.filter(
          (submission) => submission.assignmentId === assignmentId
        ),
    }),
    {
      name: "nexora-assignments-v1",
      version: 1,
    }
  )
);
