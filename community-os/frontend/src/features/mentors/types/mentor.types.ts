
export type MentorStatus =
  | "ACTIVE"
  | "PENDING"
  | "SUSPENDED"
  | "INACTIVE"

export type MentorType =
  | "FULL_TIME"
  | "PART_TIME"
  | "VOLUNTEER"
  | "GUEST"

export type MentorLevel =
  | "JUNIOR"
  | "MID_LEVEL"
  | "SENIOR"
  | "EXPERT"

export type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY"

export interface MentorAvailabilitySlot {
  id: string
  day: DayOfWeek
  startTime: string
  endTime: string
  enabled: boolean
}

export interface MentorSocialProfiles {
  github?: string
  linkedin?: string
  portfolio?: string
}

export interface MentorPerformance {
  totalStudents: number
  activeStudents: number
  totalSessions: number
  completedSessions: number
  upcomingSessions: number
  cancelledSessions: number
  totalAssignments: number
  reviewedAssignments: number
  averageRating: number
  totalReviews: number
  attendancePercentage: number
  completionRate: number
  mentoringHours: number
}

export interface Mentor {
  id: string
  fullName: string
  email: string
  phone: string
  avatarUrl?: string

  // Professional information
  company: string
  designation: string
  experienceYears: number
  specialization: string
  skills: string[]
  bio: string

  // Account information
  status: MentorStatus
  mentorType: MentorType
  level: MentorLevel

  // Cohort management
  cohortIds: string[]
  maxCohorts: number
  maxStudents: number

  // Scheduling
  availability: MentorAvailabilitySlot[]
  timezone: string

  // Developer profiles
  socialProfiles: MentorSocialProfiles

  // Performance
  performance: MentorPerformance

  // Metadata
  joinedAt: string
  updatedAt: string
  approvedAt?: string
  lastActiveAt?: string
}

export interface MentorFilters {
  search: string
  status: MentorStatus | "ALL"
  mentorType: MentorType | "ALL"
  level: MentorLevel | "ALL"
  cohortId: string
  specialization: string
}

export type MentorSortBy =
  | "NAME"
  | "NEWEST"
  | "OLDEST"
  | "EXPERIENCE"
  | "RATING"
  | "SESSIONS"
  | "STUDENTS"

export type MentorAction =
  | "APPROVE"
  | "SUSPEND"
  | "ACTIVATE"
  | "DELETE"

export interface MentorStatistics {
  totalMentors: number
  activeMentors: number
  pendingMentors: number
  suspendedMentors: number
  inactiveMentors: number
  totalSessions: number
  averageRating: number
  totalMentoringHours: number
}
