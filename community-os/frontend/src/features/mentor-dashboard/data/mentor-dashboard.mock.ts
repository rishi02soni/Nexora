import type {
  MentorDashboardSession,
  MentorDashboardAssignment,
  MentorStudentPerformance,
  MentorCohortPerformance,
  MentorFeedback,
  MentorActivity,
  MentorNotification,
  MentorDashboardOverview,
} from "../types/mentor-dashboard.types"

// ========================================
// Mock Mentor Dashboard Overview
// ========================================

export const mockMentorOverview: MentorDashboardOverview = {
  totalStudents: 48,
  activeStudents: 42,

  totalCohorts: 3,
  activeCohorts: 3,

  totalSessions: 86,
  completedSessions: 72,
  upcomingSessions: 8,
  cancelledSessions: 6,

  totalAssignments: 24,
  pendingReviews: 12,
  reviewedAssignments: 186,

  mentoringHours: 276,

  averageRating: 4.8,
  totalReviews: 64,

  attendancePercentage: 91,
  completionRate: 84,
}

// ========================================
// Mock Mentor Sessions
// ========================================

export const mockMentorSessions: MentorDashboardSession[] = [
  {
    id: "mentor-session-001",
    cohortId: "cohort-001",
    mentorId: "mentor-001",

    title: "Advanced Dynamic Programming",
    description:
      "Advanced DP patterns and optimization techniques.",

    type: "LECTURE",
    status: "UPCOMING",

    startTime: "2026-12-21T18:00:00+05:30",
    endTime: "2026-12-21T19:30:00+05:30",

    attendeeCount: 28,
    maxAttendees: 40,
  },

  {
    id: "mentor-session-002",
    cohortId: "cohort-003",
    mentorId: "mentor-001",

    title: "System Design Fundamentals",
    description:
      "Scalability, distributed systems and architecture.",

    type: "WORKSHOP",
    status: "UPCOMING",

    startTime: "2026-12-22T17:00:00+05:30",
    endTime: "2026-12-22T18:30:00+05:30",

    attendeeCount: 22,
    maxAttendees: 35,
  },

  {
    id: "mentor-session-003",
    cohortId: "cohort-001",
    mentorId: "mentor-001",

    title: "Graph Algorithms Doubt Session",
    description:
      "Student questions about graph algorithms.",

    type: "DOUBT_SESSION",
    status: "UPCOMING",

    startTime: "2026-12-23T18:00:00+05:30",
    endTime: "2026-12-23T19:00:00+05:30",

    attendeeCount: 18,
    maxAttendees: 30,
  },

  {
    id: "mentor-session-004",
    cohortId: "cohort-001",
    mentorId: "mentor-001",

    title: "Trees and Binary Search",
    description:
      "Tree traversal and binary search practice.",

    type: "LECTURE",
    status: "COMPLETED",

    startTime: "2026-12-17T18:00:00+05:30",
    endTime: "2026-12-17T19:30:00+05:30",

    attendeeCount: 32,
    maxAttendees: 40,
  },

  {
    id: "mentor-session-005",
    cohortId: "cohort-003",
    mentorId: "mentor-001",

    title: "Mock System Design Interview",
    description:
      "Practice interview with architecture questions.",

    type: "MOCK_INTERVIEW",
    status: "COMPLETED",

    startTime: "2026-12-16T17:00:00+05:30",
    endTime: "2026-12-16T18:00:00+05:30",

    attendeeCount: 20,
    maxAttendees: 25,
  },
]

// ========================================
// Mock Assignments
// ========================================

export const mockMentorAssignments: MentorDashboardAssignment[] = [
  {
    id: "mentor-assignment-001",
    cohortId: "cohort-001",

    title: "Dynamic Programming Challenge",
    description:
      "Solve advanced dynamic programming problems.",

    difficulty: "HARD",
    status: "PENDING",

    dueDate: "2026-12-22T23:59:00+05:30",

    totalSubmissions: 32,
    pendingReviews: 12,
    reviewedSubmissions: 20,

    maxPoints: 100,
  },

  {
    id: "mentor-assignment-002",
    cohortId: "cohort-001",

    title: "Graph Traversal Problems",
    description:
      "Implement BFS, DFS and shortest path algorithms.",

    difficulty: "MEDIUM",
    status: "SUBMITTED",

    dueDate: "2026-12-24T23:59:00+05:30",

    totalSubmissions: 28,
    pendingReviews: 8,
    reviewedSubmissions: 20,

    maxPoints: 80,
  },

  {
    id: "mentor-assignment-003",
    cohortId: "cohort-003",

    title: "URL Shortener System Design",
    description:
      "Design a scalable URL shortener architecture.",

    difficulty: "HARD",
    status: "IN_PROGRESS",

    dueDate: "2026-12-26T23:59:00+05:30",

    totalSubmissions: 18,
    pendingReviews: 0,
    reviewedSubmissions: 0,

    maxPoints: 100,
  },

  {
    id: "mentor-assignment-004",
    cohortId: "cohort-001",

    title: "Binary Search Practice",
    description:
      "Solve binary search and variations.",

    difficulty: "EASY",
    status: "OVERDUE",

    dueDate: "2026-12-15T23:59:00+05:30",

    totalSubmissions: 35,
    pendingReviews: 5,
    reviewedSubmissions: 30,

    maxPoints: 50,
  },
]

// ========================================
// Mock Student Performance
// ========================================

export const mockMentorStudentPerformance: MentorStudentPerformance[] = [
  {
    studentId: "student-001",

    problemsSolved: 482,
    totalPoints: 2450,

    courseProgress: 82,
    attendancePercentage: 94,

    assignmentsCompleted: 18,
    totalAssignments: 22,

    currentStreak: 24,
    lastActiveAt: "2026-12-19T10:30:00+05:30",
  },

  {
    studentId: "student-002",

    problemsSolved: 356,
    totalPoints: 1820,

    courseProgress: 65,
    attendancePercentage: 88,

    assignmentsCompleted: 14,
    totalAssignments: 20,

    currentStreak: 12,
    lastActiveAt: "2026-12-19T09:15:00+05:30",
  },

  {
    studentId: "student-004",

    problemsSolved: 410,
    totalPoints: 1650,

    courseProgress: 74,
    attendancePercentage: 91,

    assignmentsCompleted: 16,
    totalAssignments: 21,

    currentStreak: 18,
    lastActiveAt: "2026-12-18T20:00:00+05:30",
  },
]

// ========================================
// Mock Cohort Performance
// ========================================

export const mockMentorCohortPerformance: MentorCohortPerformance[] = [
  {
    cohortId: "cohort-001",

    enrolledStudents: 120,
    activeStudents: 108,

    averageProgress: 82,
    averageAttendance: 94,

    assignmentsCompleted: 180,
    totalAssignments: 220,

    completedSessions: 24,
    totalSessions: 30,
  },

  {
    cohortId: "cohort-003",

    enrolledStudents: 78,
    activeStudents: 70,

    averageProgress: 68,
    averageAttendance: 89,

    assignmentsCompleted: 96,
    totalAssignments: 120,

    completedSessions: 18,
    totalSessions: 24,
  },
]

// ========================================
// Mock Feedback
// ========================================

export const mockMentorFeedback: MentorFeedback[] = [
  {
    id: "feedback-001",

    mentorId: "mentor-001",
    studentId: "student-001",
    cohortId: "cohort-001",

    rating: 5,
    category: "TEACHING_QUALITY",

    comment:
      "Excellent explanation of advanced DSA concepts.",

    createdAt: "2026-12-18T15:00:00+05:30",
  },

  {
    id: "feedback-002",

    mentorId: "mentor-001",
    studentId: "student-002",
    cohortId: "cohort-001",

    rating: 5,
    category: "COMMUNICATION",

    comment:
      "Very helpful and supportive during doubt sessions.",

    createdAt: "2026-12-17T12:30:00+05:30",
  },

  {
    id: "feedback-003",

    mentorId: "mentor-001",
    studentId: "student-004",
    cohortId: "cohort-003",

    rating: 4,
    category: "SESSION_QUALITY",

    comment:
      "Great practical system design examples.",

    createdAt: "2026-12-16T14:00:00+05:30",
  },
]

// ========================================
// Mock Recent Activity
// ========================================

export const mockMentorActivity: MentorActivity[] = [
  {
    id: "mentor-activity-001",
    mentorId: "mentor-001",

    type: "SESSION_COMPLETED",

    title: "Session completed",
    description:
      "Trees and Binary Search session completed.",

    createdAt: "2026-12-17T19:30:00+05:30",

    cohortId: "cohort-001",
  },

  {
    id: "mentor-activity-002",
    mentorId: "mentor-001",

    type: "ASSIGNMENT_REVIEWED",

    title: "Assignment reviewed",
    description:
      "Reviewed student dynamic programming submissions.",

    createdAt: "2026-12-17T16:00:00+05:30",

    cohortId: "cohort-001",
  },

  {
    id: "mentor-activity-003",
    mentorId: "mentor-001",

    type: "FEEDBACK_RECEIVED",

    title: "New student feedback",
    description:
      "Received positive feedback from a student.",

    createdAt: "2026-12-18T15:00:00+05:30",

    studentId: "student-001",
    cohortId: "cohort-001",
  },

  {
    id: "mentor-activity-004",
    mentorId: "mentor-001",

    type: "SESSION_SCHEDULED",

    title: "New session scheduled",
    description:
      "Advanced Dynamic Programming session scheduled.",

    createdAt: "2026-12-19T09:00:00+05:30",

    cohortId: "cohort-001",
  },
]

// ========================================
// Mock Notifications
// ========================================

export const mockMentorNotifications: MentorNotification[] = [
  {
    id: "mentor-notification-001",
    mentorId: "mentor-001",

    type: "ASSIGNMENT_REVIEW",

    title: "Pending assignment reviews",
    message:
      "12 student submissions are waiting for review.",

    read: false,

    createdAt: "2026-12-19T09:00:00+05:30",
  },

  {
    id: "mentor-notification-002",
    mentorId: "mentor-001",

    type: "SESSION_REMINDER",

    title: "Upcoming session",
    message:
      "Advanced Dynamic Programming session is scheduled.",

    read: false,

    createdAt: "2026-12-19T10:00:00+05:30",
  },

  {
    id: "mentor-notification-003",
    mentorId: "mentor-001",

    type: "FEEDBACK",

    title: "New student feedback",
    message:
      "A student submitted a new mentoring review.",

    read: true,

    createdAt: "2026-12-18T15:00:00+05:30",
  },
]