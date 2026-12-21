import type { Mentor } from "@/features/mentors/types/mentor.types"
import type { Cohort } from "@/features/cohorts/types/cohort.types"
import type { Student } from "@/features/students/types/student.types"
import type { MentorAvailabilitySlot } from "@/features/mentors/types/mentor.types"

// ========================================
// Mentor Dashboard Overview
// ========================================

export interface MentorDashboardOverview {
  totalStudents: number
  activeStudents: number
  totalCohorts: number
  activeCohorts: number

  totalSessions: number
  completedSessions: number
  upcomingSessions: number
  cancelledSessions: number

  totalAssignments: number
  pendingReviews: number
  reviewedAssignments: number

  mentoringHours: number
  averageRating: number
  totalReviews: number

  attendancePercentage: number
  completionRate: number
}

// ========================================
// Mentor Session
// ========================================

export type MentorSessionStatus =
  | "UPCOMING"
  | "LIVE"
  | "COMPLETED"
  | "CANCELLED"

export type MentorSessionType =
  | "LECTURE"
  | "WORKSHOP"
  | "DOUBT_SESSION"
  | "MOCK_INTERVIEW"
  | "MENTORSHIP"
  | "CONTEST"

export interface MentorDashboardSession {
  id: string
  cohortId: string
  mentorId: string

  title: string
  description: string

  type: MentorSessionType
  status: MentorSessionStatus

  startTime: string
  endTime: string

  meetingUrl?: string
  recordingUrl?: string

  attendeeCount: number
  maxAttendees: number
}

// ========================================
// Mentor Assignment
// ========================================

export type MentorAssignmentStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "REVIEWED"
  | "OVERDUE"

export type MentorAssignmentDifficulty =
  | "EASY"
  | "MEDIUM"
  | "HARD"

export interface MentorDashboardAssignment {
  id: string
  cohortId: string
  title: string
  description: string

  difficulty: MentorAssignmentDifficulty
  status: MentorAssignmentStatus

  dueDate: string

  totalSubmissions: number
  pendingReviews: number
  reviewedSubmissions: number

  maxPoints: number
}

// ========================================
// Student Performance
// ========================================

export interface MentorStudentPerformance {
  studentId: string

  problemsSolved: number
  totalPoints: number

  courseProgress: number
  attendancePercentage: number

  assignmentsCompleted: number
  totalAssignments: number

  currentStreak: number

  lastActiveAt?: string
}

// ========================================
// Cohort Performance
// ========================================

export interface MentorCohortPerformance {
  cohortId: string

  enrolledStudents: number
  activeStudents: number

  averageProgress: number
  averageAttendance: number

  assignmentsCompleted: number
  totalAssignments: number

  completedSessions: number
  totalSessions: number
}

// ========================================
// Mentor Feedback
// ========================================

export type MentorFeedbackCategory =
  | "TEACHING_QUALITY"
  | "COMMUNICATION"
  | "KNOWLEDGE"
  | "SUPPORT"
  | "SESSION_QUALITY"

export interface MentorFeedback {
  id: string

  mentorId: string
  studentId: string
  cohortId: string

  rating: number
  category: MentorFeedbackCategory

  comment: string

  createdAt: string
}

// ========================================
// Mentor Recent Activity
// ========================================

export type MentorActivityType =
  | "SESSION_COMPLETED"
  | "SESSION_SCHEDULED"
  | "ASSIGNMENT_CREATED"
  | "ASSIGNMENT_REVIEWED"
  | "STUDENT_JOINED"
  | "STUDENT_PROGRESS"
  | "FEEDBACK_RECEIVED"
  | "COHORT_UPDATED"

export interface MentorActivity {
  id: string

  mentorId: string

  type: MentorActivityType

  title: string
  description: string

  createdAt: string

  cohortId?: string
  studentId?: string

  points?: number
}

// ========================================
// Mentor Notification
// ========================================

export type MentorNotificationType =
  | "SESSION_REMINDER"
  | "ASSIGNMENT_REVIEW"
  | "NEW_STUDENT"
  | "STUDENT_DOUBT"
  | "COHORT_UPDATE"
  | "FEEDBACK"
  | "SYSTEM"

export interface MentorNotification {
  id: string

  mentorId: string

  type: MentorNotificationType

  title: string
  message: string

  read: boolean

  createdAt: string

  actionUrl?: string
}

// ========================================
// Mentor Dashboard Filters
// ========================================

export type MentorPerformancePeriod =
  | "7D"
  | "30D"
  | "90D"
  | "1Y"

export type MentorStudentSortBy =
  | "NAME"
  | "PROGRESS"
  | "ATTENDANCE"
  | "POINTS"
  | "NEWEST"

// ========================================
// Mentor Dashboard Data
// ========================================

export interface MentorDashboardData {
  mentor: Mentor

  overview: MentorDashboardOverview

  cohorts: Cohort[]

  students: Student[]

  studentPerformance: MentorStudentPerformance[]

  cohortPerformance: MentorCohortPerformance[]

  sessions: MentorDashboardSession[]

  assignments: MentorDashboardAssignment[]

  availability: MentorAvailabilitySlot[]

  feedback: MentorFeedback[]

  recentActivity: MentorActivity[]

  notifications: MentorNotification[]

  isPreview: boolean

  lastUpdatedAt: string
}