
import type {
  Student,
  CodingPlatform,
} from "@/features/students/types/student.types"

import type {
  Cohort,
} from "@/features/cohorts/types/cohort.types"

import type {
  Mentor,
} from "@/features/mentors/types/mentor.types"

// Dashboard Overview

export interface DashboardOverview {
  problemsSolved: number
  githubContributions: number
  currentStreak: number
  longestStreak: number
  globalRank: number | null
  totalPoints: number
  courseProgress: number
  attendancePercentage: number
  assignmentsCompleted: number
  totalAssignments: number
  activeCohorts: number
  connectedPlatforms: number
}

// Coding Activity Heatmap

export interface CodingActivity {
  date: string
  count: number
  problemsSolved: number
  contributions: number
}

export type ActivityLevel = 0 | 1 | 2 | 3 | 4

// Coding Performance

export type PerformancePeriod =
  | "7D"
  | "30D"
  | "90D"
  | "1Y"

export interface CodingPerformancePoint {
  date: string
  problemsSolved: number
  contributions: number
  points: number
}

// Coding Platforms

export type PlatformConnectionStatus =
  | "CONNECTED"
  | "DISCONNECTED"
  | "SYNCING"
  | "ERROR"

export interface PlatformMetrics {
  platform: CodingPlatform
  username: string
  profileUrl: string
  status: PlatformConnectionStatus
  problemsSolved?: number
  contributions?: number
  rating?: number
  rank?: string
  repositories?: number
  stars?: number
  lastSyncedAt?: string
}

// Learning Progress

export interface StudentCohortProgress {
  cohortId: string
  progress: number
  completedLessons: number
  totalLessons: number
  completedAssignments: number
  totalAssignments: number
  attendancePercentage: number
  lastAccessedAt?: string
}

// Sessions

export type SessionStatus =
  | "UPCOMING"
  | "LIVE"
  | "COMPLETED"
  | "CANCELLED"

export type SessionType =
  | "LECTURE"
  | "WORKSHOP"
  | "DOUBT_SESSION"
  | "MOCK_INTERVIEW"
  | "MENTORSHIP"
  | "CONTEST"

export interface DashboardSession {
  id: string
  cohortId: string
  mentorId: string
  title: string
  description: string
  type: SessionType
  status: SessionStatus
  startTime: string
  endTime: string
  meetingUrl?: string
  recordingUrl?: string
}

// Assignments

export type AssignmentStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "REVIEWED"
  | "OVERDUE"

export type AssignmentDifficulty =
  | "EASY"
  | "MEDIUM"
  | "HARD"

export interface DashboardAssignment {
  id: string
  cohortId: string
  title: string
  description: string
  difficulty: AssignmentDifficulty
  status: AssignmentStatus
  dueDate: string
  maxPoints: number
  earnedPoints?: number
  submittedAt?: string
}

// Leaderboard

export interface LeaderboardEntry {
  studentId: string
  fullName: string
  avatarUrl?: string
  rank: number
  previousRank: number | null
  points: number
  problemsSolved: number
  currentStreak: number
  isCurrentStudent: boolean
}

// Recent Activity

export type StudentActivityType =
  | "PROBLEM_SOLVED"
  | "ASSIGNMENT_SUBMITTED"
  | "SESSION_ATTENDED"
  | "COHORT_JOINED"
  | "PROFILE_CONNECTED"
  | "ACHIEVEMENT_UNLOCKED"
  | "STREAK_UPDATED"
  | "GOAL_COMPLETED"

export interface StudentActivity {
  id: string
  studentId: string
  type: StudentActivityType
  title: string
  description: string
  createdAt: string
  points?: number
}

// Daily and Weekly Goals

export type GoalType =
  | "PROBLEMS_SOLVED"
  | "CODING_MINUTES"
  | "ASSIGNMENTS"
  | "SESSIONS"
  | "CONTRIBUTIONS"

export type GoalPeriod =
  | "DAILY"
  | "WEEKLY"

export interface StudentGoal {
  id: string
  studentId: string
  title: string
  type: GoalType
  period: GoalPeriod
  target: number
  current: number
  unit: string
  startDate: string
  endDate: string
}

// Achievements

export type AchievementRarity =
  | "COMMON"
  | "RARE"
  | "EPIC"
  | "LEGENDARY"

export type AchievementCategory =
  | "CODING"
  | "CONSISTENCY"
  | "LEARNING"
  | "COMMUNITY"
  | "COMPETITION"

export interface Achievement {
  id: string
  title: string
  description: string
  category: AchievementCategory
  rarity: AchievementRarity
  icon: string
  points: number
  unlocked: boolean
  unlockedAt?: string
  progress: number
  target: number
}

// Complete Dashboard Response

export interface StudentDashboardData {
  student: Student
  overview: DashboardOverview

  cohorts: Cohort[]
  mentors: Mentor[]

  cohortProgress: StudentCohortProgress[]

  codingActivity: CodingActivity[]
  codingPerformance: CodingPerformancePoint[]
  platforms: PlatformMetrics[]

  sessions: DashboardSession[]
  assignments: DashboardAssignment[]

  leaderboard: LeaderboardEntry[]
  recentActivity: StudentActivity[]

  goals: StudentGoal[]
  achievements: Achievement[]

  isPreview: boolean
  lastUpdatedAt: string
}
