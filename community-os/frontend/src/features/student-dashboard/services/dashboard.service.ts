
import type {
  Student,
} from "@/features/students/types/student.types"

import type {
  Cohort,
} from "@/features/cohorts/types/cohort.types"

import type {
  Mentor,
} from "@/features/mentors/types/mentor.types"
import type {
  Assignment,
  AssignmentSubmission,
} from "@/services/assignment.store"

import type {
  Achievement,
  ActivityLevel,
  CodingActivity,
  CodingPerformancePoint,
  DashboardOverview,
  DashboardAssignment,
  DashboardSession,
  LeaderboardEntry,
  PerformancePeriod,
  PlatformMetrics,
  StudentCohortProgress,
  StudentDashboardData,
  StudentGoal,
} from "../types/dashboard.types"

import {
  PREVIEW_STUDENT_ID,
  generateMockCodingActivity,
  generateMockPerformance,
  mockPlatformMetrics,
  mockCohortProgress,
  mockDashboardSessions,
  mockDashboardAssignments,
  mockRecentActivity,
  mockStudentGoals,
  mockAchievements,
} from "../data/dashboard.mock"

// ========================================
// Dashboard Configuration
// ========================================

interface DashboardInput {
  student: Student
  students: Student[]
  cohorts: Cohort[]
  mentors: Mentor[]
  assignments: Assignment[]
  submissions: AssignmentSubmission[]
  isPreview?: boolean
}

const performancePeriodDays: Record<
  PerformancePeriod,
  number
> = {
  "7D": 7,
  "30D": 30,
  "90D": 90,
  "1Y": 365,
}

// ========================================
// General Utilities
// ========================================

export function clampPercentage(
  value: number
): number {
  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.min(
    100,
    Math.max(0, Math.round(value))
  )
}

export function calculatePercentage(
  current: number,
  total: number
): number {
  if (
    !Number.isFinite(current) ||
    !Number.isFinite(total) ||
    total <= 0
  ) {
    return 0
  }

  return clampPercentage(
    (current / total) * 100
  )
}

export function formatCompactNumber(
  value: number
): string {
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}

export function getStudentFirstName(
  fullName: string
): string {
  return (
    fullName.trim().split(/\s+/)[0] ||
    "Student"
  )
}

export function getDashboardInitials(
  fullName: string
): string {
  return fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "ST"
}

export function getGreeting(
  date = new Date()
): string {
  const hour = date.getHours()

  if (hour < 12) {
    return "Good morning"
  }

  if (hour < 17) {
    return "Good afternoon"
  }

  return "Good evening"
}

// ========================================
// Date Formatting
// ========================================

export function formatDashboardDate(
  value: string
): string {
  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00`
      : value
  )

  if (Number.isNaN(date.getTime())) {
    return "Unavailable"
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function formatDashboardTime(
  value: string
): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "Unavailable"
  }

  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date)
}

export function formatRelativeTime(
  value: string
): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "Unavailable"
  }

  const difference =
    date.getTime() - Date.now()

  const absoluteDifference =
    Math.abs(difference)

  const formatter =
    new Intl.RelativeTimeFormat("en", {
      numeric: "auto",
    })

  const minute = 60_000
  const hour = minute * 60
  const day = hour * 24

  if (absoluteDifference < minute) {
    return "Just now"
  }

  if (absoluteDifference < hour) {
    return formatter.format(
      Math.round(difference / minute),
      "minute"
    )
  }

  if (absoluteDifference < day) {
    return formatter.format(
      Math.round(difference / hour),
      "hour"
    )
  }

  if (absoluteDifference < day * 30) {
    return formatter.format(
      Math.round(difference / day),
      "day"
    )
  }

  return formatDashboardDate(value)
}

// ========================================
// Safe External Links
// ========================================

export function getSafeExternalUrl(
  value?: string
): string | undefined {
  if (!value) {
    return undefined
  }

  try {
    const url = new URL(value)

    return url.protocol === "https:"
      ? url.href
      : undefined
  } catch {
    return undefined
  }
}

// ========================================
// Coding Activity
// ========================================

export function getActivityLevel(
  count: number
): ActivityLevel {
  if (count <= 0) return 0
  if (count <= 2) return 1
  if (count <= 5) return 2
  if (count <= 9) return 3

  return 4
}

export function getActivitySummary(
  activity: CodingActivity[]
) {
  const totalActivity = activity.reduce(
    (sum, item) => sum + item.count,
    0
  )

  const totalProblemsSolved =
    activity.reduce(
      (sum, item) =>
        sum + item.problemsSolved,
      0
    )

  const totalContributions =
    activity.reduce(
      (sum, item) =>
        sum + item.contributions,
      0
    )

  const activeDays = activity.filter(
    (item) => item.count > 0
  ).length

  return {
    totalActivity,
    totalProblemsSolved,
    totalContributions,
    activeDays,
    totalDays: activity.length,

    consistencyPercentage:
      calculatePercentage(
        activeDays,
        activity.length
      ),
  }
}

// ========================================
// Performance Chart Filtering
// ========================================

export function filterPerformanceByPeriod(
  performance: CodingPerformancePoint[],
  period: PerformancePeriod
): CodingPerformancePoint[] {
  const days = performancePeriodDays[period]

  return [...performance]
    .sort((first, second) =>
      first.date.localeCompare(second.date)
    )
    .slice(-days)
}

export function getPerformanceSummary(
  performance: CodingPerformancePoint[]
) {
  const problemsSolved = performance.reduce(
    (sum, item) =>
      sum + item.problemsSolved,
    0
  )

  const contributions = performance.reduce(
    (sum, item) =>
      sum + item.contributions,
    0
  )

  const points = performance.reduce(
    (sum, item) => sum + item.points,
    0
  )

  return {
    problemsSolved,
    contributions,
    points,

    averageProblemsPerDay:
      performance.length > 0
        ? Number(
            (
              problemsSolved /
              performance.length
            ).toFixed(1)
          )
        : 0,
  }
}

// ========================================
// Student Cohort Relationships
// ========================================

export function getStudentCohorts(
  student: Student,
  cohorts: Cohort[]
): Cohort[] {
  const enrolledIds = new Set(
    student.cohortIds
  )

  return cohorts.filter(
    (cohort) => enrolledIds.has(cohort.id)
  )
}

export function getStudentMentors(
  cohorts: Cohort[],
  mentors: Mentor[]
): Mentor[] {
  const mentorIds = new Set(
    cohorts
      .filter(
        (cohort) =>
          cohort.status !== "ARCHIVED"
      )
      .flatMap(
        (cohort) => cohort.mentorIds
      )
  )

  return mentors.filter(
    (mentor) => mentorIds.has(mentor.id)
  )
}

// ========================================
// Coding Platform Aggregation
// ========================================

export function getPlatformMetrics(
  student: Student
): PlatformMetrics[] {
  return mockPlatformMetrics.map(
    (platform) => {
      const profile =
        student.codingProfiles.find(
          (item) =>
            item.platform === platform.platform
        )

      if (!profile) {
        return { ...platform }
      }

      return {
        platform: platform.platform,

        username: profile.username,

        profileUrl:
          getSafeExternalUrl(
            profile.profileUrl
          ) ?? "",

        status: profile.connected
          ? "CONNECTED"
          : "DISCONNECTED",

        lastSyncedAt: profile.lastSyncedAt,
      }
    }
  )
}

// ========================================
// Learning Progress
// ========================================

export function getCohortProgress(
  cohorts: Cohort[],
  includeMockData: boolean
): StudentCohortProgress[] {
  if (!includeMockData) {
    return []
  }

  const cohortIds = new Set(
    cohorts.map((cohort) => cohort.id)
  )

  return mockCohortProgress
    .filter((progress) =>
      cohortIds.has(progress.cohortId)
    )
    .map((progress) => ({
      ...progress,

      progress: clampPercentage(
        progress.progress
      ),

      attendancePercentage:
        clampPercentage(
          progress.attendancePercentage
        ),
    }))
}

// ========================================
// Session Management
// ========================================

export function getStudentSessions(
  cohorts: Cohort[],
  includeMockData: boolean
): DashboardSession[] {
  if (!includeMockData) {
    return []
  }

  const cohortIds = new Set(
    cohorts
      .filter(
        (cohort) =>
          cohort.status === "ACTIVE" ||
          cohort.status === "UPCOMING"
      )
      .map((cohort) => cohort.id)
  )

  return mockDashboardSessions
    .filter((session) =>
      cohortIds.has(session.cohortId)
    )
    .map((session) => ({ ...session }))
    .sort(
      (first, second) =>
        new Date(first.startTime).getTime() -
        new Date(second.startTime).getTime()
    )
}

export function getUpcomingSessions(
  sessions: DashboardSession[]
): DashboardSession[] {
  const now = Date.now()

  return sessions
    .filter((session) => {
      const start = new Date(
        session.startTime
      ).getTime()

      const end = new Date(
        session.endTime
      ).getTime()

      return (
        (
          session.status === "UPCOMING" &&
          start >= now
        ) ||
        (
          session.status === "LIVE" &&
          start <= now &&
          end > now
        )
      )
    })
    .sort(
      (first, second) =>
        new Date(first.startTime).getTime() -
        new Date(second.startTime).getTime()
    )
}

// ========================================
// Assignment Management
// ========================================

export function getStudentAssignments(
  studentId: string,
  cohorts: Cohort[],
  includeMockData: boolean,
  sharedAssignments: Assignment[],
  submissions: AssignmentSubmission[]
): DashboardAssignment[] {
  // Only show assignments for cohorts this student is enrolled in.
  const eligibleCohortIds = new Set(
    cohorts
      .filter(
        (cohort) =>
          cohort.status === "ACTIVE" ||
          cohort.status === "UPCOMING"
      )
      .map((cohort) => cohort.id)
  )

  const now = Date.now()

  // Published assignments from the shared mentor assignment store.
  const sharedStudentAssignments: DashboardAssignment[] =
    sharedAssignments
      .filter(
        (assignment) =>
          assignment.publicationStatus === "PUBLISHED" &&
          eligibleCohortIds.has(assignment.cohortId)
      )
      .map((assignment) => {
        const submission = submissions.find(
          (item) =>
            item.assignmentId === assignment.id &&
            item.studentId === studentId
        )

        let status: DashboardAssignment["status"] = "PENDING"

        if (submission) {
          switch (submission.status) {
            case "IN_PROGRESS":
            case "REVISION_REQUESTED":
              status = "IN_PROGRESS"
              break
            case "SUBMITTED":
            case "UNDER_REVIEW":
              status = "SUBMITTED"
              break
            case "REVIEWED":
              status = "REVIEWED"
              break
            default:
              status = "PENDING"
          }
        }

        const dueTime = new Date(assignment.dueDate).getTime()
        const isOverdue =
          Number.isFinite(dueTime) &&
          dueTime < now &&
          (status === "PENDING" || status === "IN_PROGRESS")

        return {
          id: assignment.id,
          cohortId: assignment.cohortId,
          title: assignment.title,
          description: assignment.description,
          difficulty: assignment.difficulty,
          status: isOverdue ? "OVERDUE" : status,
          dueDate: assignment.dueDate,
          maxPoints: assignment.maxPoints,
          ...(submission?.earnedPoints !== undefined
            ? { earnedPoints: submission.earnedPoints }
            : {}),
          ...(submission?.submittedAt
            ? { submittedAt: submission.submittedAt }
            : {}),
        }
      })

  // Preserve original preview fixtures, without duplicate title/cohort pairs.
  const sharedAssignmentKeys = new Set(
    sharedStudentAssignments.map(
      (assignment) =>
        `${assignment.cohortId}::${assignment.title.trim().toLowerCase()}`
    )
  )

  const legacyMockAssignments: DashboardAssignment[] =
    includeMockData
      ? mockDashboardAssignments
          .filter(
            (assignment) =>
              eligibleCohortIds.has(assignment.cohortId) &&
              !sharedAssignmentKeys.has(
                `${assignment.cohortId}::${assignment.title.trim().toLowerCase()}`
              )
          )
          .map((assignment) => {
            const dueTime = new Date(assignment.dueDate).getTime()
            const isOverdue =
              Number.isFinite(dueTime) &&
              dueTime < now &&
              (assignment.status === "PENDING" ||
                assignment.status === "IN_PROGRESS")

            return {
              ...assignment,
              status: isOverdue
                ? "OVERDUE" as const
                : assignment.status,
            }
          })
      : []

  return [...sharedStudentAssignments, ...legacyMockAssignments].sort(
    (first, second) =>
      new Date(first.dueDate).getTime() -
      new Date(second.dueDate).getTime()
  )
}

export function getPendingAssignments(
  assignments: DashboardAssignment[]
): DashboardAssignment[] {
  return assignments.filter(
    (assignment) =>
      assignment.status === "PENDING" ||
      assignment.status === "IN_PROGRESS" ||
      assignment.status === "OVERDUE"
  )
}

// ========================================
// Dynamic Leaderboard
// ========================================

export function generateLeaderboard(
  students: Student[],
  currentStudentId: string
): LeaderboardEntry[] {
  const activeStudents = students
    .filter(
      (student) =>
        student.status === "ACTIVE"
    )
    .sort((first, second) => {
      return (
        second.performance.totalPoints -
          first.performance.totalPoints ||

        second.performance.problemsSolved -
          first.performance.problemsSolved ||

        second.performance.currentStreak -
          first.performance.currentStreak ||

        first.fullName.localeCompare(
          second.fullName
        ) ||

        first.id.localeCompare(second.id)
      )
    })

  return activeStudents.map(
    (student, index) => ({
      studentId: student.id,

      fullName: student.fullName,

      avatarUrl: getSafeExternalUrl(
        student.avatarUrl
      ),

      rank: index + 1,

      previousRank:
        student.performance.leaderboardRank,

      points:
        student.performance.totalPoints,

      problemsSolved:
        student.performance.problemsSolved,

      currentStreak:
        student.performance.currentStreak,

      isCurrentStudent:
        student.id === currentStudentId,
    })
  )
}

export function getLeaderboardPreview(
  leaderboard: LeaderboardEntry[],
  limit = 5
): LeaderboardEntry[] {
  const safeLimit = Number.isFinite(limit)
    ? Math.max(1, Math.floor(limit))
    : 5

  const topStudents =
    leaderboard.slice(0, safeLimit)

  const currentStudent = leaderboard.find(
    (entry) => entry.isCurrentStudent
  )

  if (
    currentStudent &&
    !topStudents.some(
      (entry) => entry.isCurrentStudent
    )
  ) {
    return [
      ...topStudents,
      currentStudent,
    ]
  }

  return topStudents
}

// ========================================
// Goal Management
// ========================================

export function getGoalProgress(
  goal: StudentGoal
): number {
  return calculatePercentage(
    goal.current,
    goal.target
  )
}

export function isGoalCompleted(
  goal: StudentGoal
): boolean {
  return (
    goal.target > 0 &&
    goal.current >= goal.target
  )
}

export function getGoalSummary(
  goals: StudentGoal[]
) {
  const completed = goals.filter(
    isGoalCompleted
  ).length

  return {
    totalGoals: goals.length,

    completedGoals: completed,

    pendingGoals:
      goals.length - completed,

    completionPercentage:
      calculatePercentage(
        completed,
        goals.length
      ),
  }
}

// ========================================
// Dynamic Achievement Calculation
// ========================================

export function getStudentAchievements(
  student: Student,
  cohorts: Cohort[],
  cohortProgress: StudentCohortProgress[],
  platforms: PlatformMetrics[]
): Achievement[] {
  const performance = student.performance

  const completedCohorts =
    cohortProgress.filter(
      (progress) =>
        progress.progress >= 100 &&
        cohorts.some(
          (cohort) =>
            cohort.id === progress.cohortId
        )
    ).length

  const connectedPlatforms =
    platforms.filter(
      (platform) =>
        platform.status === "CONNECTED"
    ).length

  const progressByAchievement: Record<
    string,
    number
  > = {
    "achievement-001":
      performance.problemsSolved,

    "achievement-002":
      performance.problemsSolved,

    "achievement-003":
      performance.longestStreak,

    "achievement-004":
      performance.problemsSolved,

    "achievement-005":
      performance.longestStreak,

    "achievement-006":
      completedCohorts,

    "achievement-007":
      performance.totalPoints,

    "achievement-008":
      connectedPlatforms,
  }

  return mockAchievements.map(
    (achievement) => {
      const progress = Math.max(
        0,
        progressByAchievement[
          achievement.id
        ] ?? 0
      )

      return {
        ...achievement,

        progress: Math.min(
          progress,
          achievement.target
        ),

        unlocked:
          progress >= achievement.target,

        // Actual unlock timestamps require
        // persistent achievement records.
        unlockedAt: undefined,
      }
    }
  )
}

// ========================================
// Dashboard Overview Statistics
// ========================================

export function getDashboardOverview(
  student: Student,
  cohorts: Cohort[],
  platforms: PlatformMetrics[],
  leaderboard: LeaderboardEntry[]
): DashboardOverview {
  const performance = student.performance

  const currentStudentRank =
    leaderboard.find(
      (entry) =>
        entry.studentId === student.id
    )?.rank ?? null

  return {
    problemsSolved:
      performance.problemsSolved,

    githubContributions:
      performance.githubContributions,

    currentStreak:
      performance.currentStreak,

    longestStreak:
      performance.longestStreak,

    globalRank: currentStudentRank,

    totalPoints:
      performance.totalPoints,

    courseProgress:
      clampPercentage(
        performance.courseProgress
      ),

    attendancePercentage:
      clampPercentage(
        performance.attendancePercentage
      ),

    assignmentsCompleted:
      performance.assignmentsCompleted,

    totalAssignments:
      performance.totalAssignments,

    activeCohorts: cohorts.filter(
      (cohort) =>
        cohort.status === "ACTIVE"
    ).length,

    connectedPlatforms: platforms.filter(
      (platform) =>
        platform.status === "CONNECTED"
    ).length,
  }
}

// ========================================
// Main Dashboard Aggregation Service
// ========================================

export function buildStudentDashboard({
  student,
  students,
  cohorts,
  mentors,
  assignments: sharedAssignments,
  submissions,
  isPreview = false,
}: DashboardInput): StudentDashboardData {
  // Local stores are development fixtures.
  // Production must use authenticated APIs.

  if (
    !import.meta.env.DEV ||
    !isPreview
  ) {
    throw new Error(
      "Student dashboard API is not connected."
    )
  }

  if (student.status !== "ACTIVE") {
    throw new Error(
      "Only active students can access the student dashboard."
    )
  }

  // Personalized mock records belong only
  // to the designated preview student.

  const includeMockData =
    student.id === PREVIEW_STUDENT_ID

  const enrolledCohorts =
    getStudentCohorts(
      student,
      cohorts
    )

  const assignedMentors =
    getStudentMentors(
      enrolledCohorts,
      mentors
    )

  const platforms =
    getPlatformMetrics(student)

  const leaderboard =
    generateLeaderboard(
      students,
      student.id
    )

  const cohortProgress =
    getCohortProgress(
      enrolledCohorts,
      includeMockData
    )

  const codingActivity =
    includeMockData
      ? generateMockCodingActivity(365)
      : []

  const codingPerformance =
    generateMockPerformance(
      codingActivity
    )

  const sessions =
    getStudentSessions(
      enrolledCohorts,
      includeMockData
    )

  const assignments =
    getStudentAssignments(
      student.id,
      enrolledCohorts,
      includeMockData,
      sharedAssignments,
      submissions
    )

  const recentActivity =
    includeMockData
      ? mockRecentActivity
          .filter(
            (activity) =>
              activity.studentId === student.id &&
              new Date(
                activity.createdAt
              ).getTime() <= Date.now()
          )
          .map((activity) => ({
            ...activity,
          }))
          .sort(
            (first, second) =>
              new Date(
                second.createdAt
              ).getTime() -
              new Date(
                first.createdAt
              ).getTime()
          )
      : []

  const goals =
    includeMockData
      ? mockStudentGoals
          .filter(
            (goal) =>
              goal.studentId === student.id
          )
          .map((goal) => ({ ...goal }))
      : []

  const achievements =
    getStudentAchievements(
      student,
      enrolledCohorts,
      cohortProgress,
      platforms
    )

  const overview =
    getDashboardOverview(
      student,
      enrolledCohorts,
      platforms,
      leaderboard
    )

  return {
    student,
    overview,

    cohorts: enrolledCohorts,

    mentors: assignedMentors,

    cohortProgress,

    codingActivity,

    codingPerformance,

    platforms,

    sessions,

    assignments,

    leaderboard,

    recentActivity,

    goals,

    achievements,

    isPreview: true,

    lastUpdatedAt:
      new Date().toISOString(),
  }
}
