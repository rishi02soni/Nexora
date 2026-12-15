
export type StudentStatus =
  | "ACTIVE"
  | "PENDING"
  | "SUSPENDED"
  | "INACTIVE"

export type CodingPlatform =
  | "GITHUB"
  | "LEETCODE"
  | "CODEFORCES"
  | "CODECHEF"
  | "HACKERRANK"
  | "GEEKSFORGEEKS"
  | "LINKEDIN"

export interface CodingProfile {
  platform: CodingPlatform
  username: string
  profileUrl: string
  connected: boolean
  lastSyncedAt?: string
}

export interface StudentPerformance {
  problemsSolved: number
  githubContributions: number
  assignmentsCompleted: number
  totalAssignments: number
  sessionsAttended: number
  totalSessions: number
  attendancePercentage: number
  courseProgress: number
  currentStreak: number
  longestStreak: number
  leaderboardRank: number | null
  totalPoints: number
}

export interface Student {
  id: string
  fullName: string
  email: string
  phone: string
  avatarUrl?: string

  college: string
  department: string
  graduationYear: number

  status: StudentStatus
  cohortIds: string[]
  codingProfiles: CodingProfile[]

  performance: StudentPerformance

  joinedAt: string
  updatedAt: string
  lastActiveAt?: string
}

export interface StudentFilters {
  search: string
  status: StudentStatus | "ALL"
  cohortId: string | "ALL"
  graduationYear: number | "ALL"
}

export type StudentSortBy =
  | "NAME"
  | "NEWEST"
  | "OLDEST"
  | "PROGRESS"
  | "POINTS"

export type StudentAction =
  | "APPROVE"
  | "SUSPEND"
  | "ACTIVATE"
  | "DELETE"

export interface StudentStatistics {
  totalStudents: number
  activeStudents: number
  pendingStudents: number
  suspendedStudents: number
  inactiveStudents: number
  averageProgress: number
}
