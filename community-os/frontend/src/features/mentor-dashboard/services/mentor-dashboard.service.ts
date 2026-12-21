
import type { Mentor } from "@/features/mentors/types/mentor.types";
import type { Cohort } from "@/features/cohorts/types/cohort.types";
import type { Student } from "@/features/students/types/student.types";

import type {
  MentorDashboardData,
  MentorDashboardOverview,
  MentorDashboardSession,
  MentorDashboardAssignment,
  MentorStudentPerformance,
  MentorCohortPerformance,
} from "../types/mentor-dashboard.types";

import {
  mockMentorSessions,
  mockMentorAssignments,
  mockMentorStudentPerformance,
  mockMentorCohortPerformance,
  mockMentorFeedback,
  mockMentorActivity,
  mockMentorNotifications,
} from "../data/mentor-dashboard.mock";

// ========================================
// Build Mentor Dashboard Overview
// ========================================

function calculateOverview(
  mentor: Mentor,
  cohorts: Cohort[],
  students: Student[],
  sessions: MentorDashboardSession[],
  assignments: MentorDashboardAssignment[],
): MentorDashboardOverview {
  const activeStudents = students.filter(
    (student) => student.status === "ACTIVE",
  );

  const activeCohorts = cohorts.filter(
    (cohort) => cohort.status === "ACTIVE",
  );

  return {
    totalStudents: students.length,
    activeStudents: activeStudents.length,

    totalCohorts: cohorts.length,
    activeCohorts: activeCohorts.length,

    totalSessions: sessions.length,

    completedSessions: sessions.filter(
      (session) => session.status === "COMPLETED",
    ).length,

    upcomingSessions: sessions.filter(
      (session) => session.status === "UPCOMING",
    ).length,

    cancelledSessions: sessions.filter(
      (session) => session.status === "CANCELLED",
    ).length,

    totalAssignments: assignments.length,

    pendingReviews: assignments.reduce(
      (total, assignment) =>
        total + assignment.pendingReviews,
      0,
    ),

    reviewedAssignments: assignments.reduce(
      (total, assignment) =>
        total + assignment.reviewedSubmissions,
      0,
    ),

    mentoringHours: mentor.performance.mentoringHours,
    averageRating: mentor.performance.averageRating,
    totalReviews: mentor.performance.totalReviews,

    attendancePercentage:
      mentor.performance.attendancePercentage,

    completionRate: mentor.performance.completionRate,
  };
}

// ========================================
// Build Student Performance
// ========================================

function buildStudentPerformance(
  students: Student[],
): MentorStudentPerformance[] {
  const studentIds = new Set(
    students.map((student) => student.id),
  );

  return mockMentorStudentPerformance.filter(
    (performance) => studentIds.has(performance.studentId),
  );
}

// ========================================
// Build Cohort Performance
// ========================================

function buildCohortPerformance(
  cohorts: Cohort[],
): MentorCohortPerformance[] {
  const cohortIds = new Set(
    cohorts.map((cohort) => cohort.id),
  );

  return mockMentorCohortPerformance.filter(
    (performance) => cohortIds.has(performance.cohortId),
  );
}

// ========================================
// Build Complete Mentor Dashboard
// ========================================

interface BuildMentorDashboardParams {
  mentor: Mentor;
  mentors: Mentor[];
  cohorts: Cohort[];
  students: Student[];
  isPreview?: boolean;
}

export function buildMentorDashboard({
  mentor,
  mentors,
  cohorts,
  students,
  isPreview = false,
}: BuildMentorDashboardParams): MentorDashboardData {
  const currentMentor =
    mentors.find((item) => item.id === mentor.id) ?? mentor;

// Get cohorts assigned to this mentor.
// Cohort.mentorIds is the source of truth for mentor assignment.
const assignedCohorts = cohorts.filter((cohort) =>
  cohort.mentorIds.includes(currentMentor.id),
)

  const assignedCohortIds = new Set(
    assignedCohorts.map((cohort) => cohort.id),
  );

  // Get students belonging to assigned cohorts
  const assignedStudents = students.filter((student) =>
    student.cohortIds.some((cohortId) =>
      assignedCohortIds.has(cohortId),
    ),
  );

  // Get sessions belonging to this mentor
  const sessions = mockMentorSessions.filter(
    (session) => session.mentorId === currentMentor.id,
  );

  // Get assignments belonging to assigned cohorts
  const assignments = mockMentorAssignments.filter(
    (assignment) =>
      assignedCohortIds.has(assignment.cohortId),
  );

  // Get feedback belonging to this mentor
  const feedback = mockMentorFeedback.filter(
    (item) => item.mentorId === currentMentor.id,
  );

  // Get recent activity belonging to this mentor
  const recentActivity = mockMentorActivity.filter(
    (item) => item.mentorId === currentMentor.id,
  );

  // Get notifications belonging to this mentor
  const notifications = mockMentorNotifications.filter(
    (item) => item.mentorId === currentMentor.id,
  );

  const studentPerformance =
    buildStudentPerformance(assignedStudents);

  const cohortPerformance =
    buildCohortPerformance(assignedCohorts);

  const overview = calculateOverview(
    currentMentor,
    assignedCohorts,
    assignedStudents,
    sessions,
    assignments,
  );

  return {
    mentor: currentMentor,

    overview,

    cohorts: assignedCohorts,
    students: assignedStudents,

    studentPerformance,
    cohortPerformance,

    sessions,
    assignments,

    availability: currentMentor.availability,

    feedback,
    recentActivity,
    notifications,

    isPreview,

    lastUpdatedAt: new Date().toISOString(),
  };
}

// ========================================
// Get Preview Mentor
// ========================================

export function getPreviewMentor(
  mentors: Mentor[],
): Mentor | undefined {
  return mentors.find(
    (mentor) => mentor.id === "mentor-001",
  );
}
