
import type {
  CodingActivity,
  CodingPerformancePoint,
  PlatformMetrics,
  DashboardSession,
  DashboardAssignment,
  StudentActivity,
  StudentGoal,
  Achievement,
  StudentCohortProgress,
} from "../types/dashboard.types"

// Development preview identity.
// References an existing Student Store record.

export const PREVIEW_STUDENT_ID = "student-001"

// Date Utilities

function getDateKey(date: Date): string {
  const year = date.getFullYear()

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0")

  const day = String(
    date.getDate()
  ).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function relativeDate(days: number): Date {
  const date = new Date()

  date.setDate(date.getDate() + days)

  return date
}

function relativeTimestamp(
  days: number,
  hours = 18,
  minutes = 0
): string {
  const date = relativeDate(days)

  date.setHours(hours, minutes, 0, 0)

  return date.toISOString()
}

// Deterministic Coding Activity
// Avoids random values changing on every render.

export function generateMockCodingActivity(
  days = 365
): CodingActivity[] {
  const safeDays = Number.isFinite(days)
    ? Math.min(366, Math.max(1, Math.floor(days)))
    : 365

  return Array.from(
    { length: safeDays },
    (_, index) => {
      const date = relativeDate(
        index - safeDays + 1
      )

      const seed =
        date.getFullYear() * 372 +
        date.getMonth() * 31 +
        date.getDate()

      const isRestDay = seed % 7 === 0

      const problemsSolved = isRestDay
        ? 0
        : (seed * 13) % 8

      const contributions = isRestDay
        ? 0
        : (seed * 7) % 6

      return {
        date: getDateKey(date),
        count:
          problemsSolved + contributions,
        problemsSolved,
        contributions,
      }
    }
  )
}

// Coding Performance Chart

export function generateMockPerformance(
  activity: CodingActivity[]
): CodingPerformancePoint[] {
  return activity.map((day) => ({
    date: day.date,
    problemsSolved: day.problemsSolved,
    contributions: day.contributions,
    points:
      day.problemsSolved * 10 +
      day.contributions * 5,
  }))
}

// Coding Platforms
// All supported platforms are included.
// Real connection status will come from Student Store.

export const mockPlatformMetrics: PlatformMetrics[] = [
  {
    platform: "LEETCODE",
    username: "",
    profileUrl: "",
    status: "DISCONNECTED",
  },
  {
    platform: "GITHUB",
    username: "",
    profileUrl: "",
    status: "DISCONNECTED",
  },
  {
    platform: "CODEFORCES",
    username: "",
    profileUrl: "",
    status: "DISCONNECTED",
  },
  {
    platform: "CODECHEF",
    username: "",
    profileUrl: "",
    status: "DISCONNECTED",
  },
  {
    platform: "HACKERRANK",
    username: "",
    profileUrl: "",
    status: "DISCONNECTED",
  },
  {
    platform: "GEEKSFORGEEKS",
    username: "",
    profileUrl: "",
    status: "DISCONNECTED",
  },
  {
    platform: "LINKEDIN",
    username: "",
    profileUrl: "",
    status: "DISCONNECTED",
  },
]

// Demo Learning Progress

export const mockCohortProgress: StudentCohortProgress[] = [
  {
    cohortId: "cohort-001",
    progress: 80,
    completedLessons: 32,
    totalLessons: 40,
    completedAssignments: 12,
    totalAssignments: 15,
    attendancePercentage: 92,
    lastAccessedAt: relativeTimestamp(-1),
  },
  {
    cohortId: "cohort-002",
    progress: 65,
    completedLessons: 26,
    totalLessons: 40,
    completedAssignments: 8,
    totalAssignments: 12,
    attendancePercentage: 88,
    lastAccessedAt: relativeTimestamp(-2),
  },
  {
    cohortId: "cohort-003",
    progress: 45,
    completedLessons: 18,
    totalLessons: 40,
    completedAssignments: 5,
    totalAssignments: 10,
    attendancePercentage: 85,
    lastAccessedAt: relativeTimestamp(-3),
  },
]

// Upcoming and Completed Sessions

export const mockDashboardSessions: DashboardSession[] = [
  {
    id: "session-001",
    cohortId: "cohort-001",
    mentorId: "mentor-001",
    title: "Advanced Dynamic Programming",
    description:
      "Learn advanced DP patterns and optimization techniques.",
    type: "LECTURE",
    status: "UPCOMING",
    startTime: relativeTimestamp(1, 18),
    endTime: relativeTimestamp(1, 20),
  },
  {
    id: "session-002",
    cohortId: "cohort-003",
    mentorId: "mentor-003",
    title: "Designing Scalable Systems",
    description:
      "Explore scalability, load balancing and distributed architecture.",
    type: "WORKSHOP",
    status: "UPCOMING",
    startTime: relativeTimestamp(2, 19),
    endTime: relativeTimestamp(2, 21),
  },
  {
    id: "session-003",
    cohortId: "cohort-002",
    mentorId: "mentor-002",
    title: "React Performance Optimization",
    description:
      "Understand rendering, memoization and frontend performance.",
    type: "WORKSHOP",
    status: "UPCOMING",
    startTime: relativeTimestamp(3, 18),
    endTime: relativeTimestamp(3, 20),
  },
  {
    id: "session-004",
    cohortId: "cohort-001",
    mentorId: "mentor-001",
    title: "Graph Algorithms Doubt Session",
    description:
      "Discuss BFS, DFS and shortest path problems.",
    type: "DOUBT_SESSION",
    status: "UPCOMING",
    startTime: relativeTimestamp(4, 17),
    endTime: relativeTimestamp(4, 18),
  },
  {
    id: "session-005",
    cohortId: "cohort-001",
    mentorId: "mentor-001",
    title: "Trees and Binary Search Trees",
    description:
      "Tree traversal and interview problem-solving patterns.",
    type: "LECTURE",
    status: "COMPLETED",
    startTime: relativeTimestamp(-2, 18),
    endTime: relativeTimestamp(-2, 20),
  },
]

// Assignments

export const mockDashboardAssignments: DashboardAssignment[] = [
  {
    id: "assignment-001",
    cohortId: "cohort-001",
    title: "Dynamic Programming Challenge",
    description:
      "Solve ten problems covering important DP patterns.",
    difficulty: "HARD",
    status: "PENDING",
    dueDate: relativeTimestamp(3, 23, 59),
    maxPoints: 100,
  },
  {
    id: "assignment-002",
    cohortId: "cohort-002",
    title: "Build a REST API",
    description:
      "Implement CRUD endpoints with validation and error handling.",
    difficulty: "MEDIUM",
    status: "IN_PROGRESS",
    dueDate: relativeTimestamp(5, 23, 59),
    maxPoints: 150,
  },
  {
    id: "assignment-003",
    cohortId: "cohort-003",
    title: "Design a URL Shortener",
    description:
      "Prepare high-level architecture and database design.",
    difficulty: "HARD",
    status: "PENDING",
    dueDate: relativeTimestamp(7, 23, 59),
    maxPoints: 200,
  },
  {
    id: "assignment-004",
    cohortId: "cohort-001",
    title: "Binary Search Practice",
    description:
      "Complete the assigned binary search problem set.",
    difficulty: "MEDIUM",
    status: "OVERDUE",
    dueDate: relativeTimestamp(-1, 23, 59),
    maxPoints: 80,
  },
  {
    id: "assignment-005",
    cohortId: "cohort-001",
    title: "Graph Traversal Assignment",
    description:
      "Implement BFS and DFS in Java.",
    difficulty: "MEDIUM",
    status: "REVIEWED",
    dueDate: relativeTimestamp(-4, 23, 59),
    maxPoints: 100,
    earnedPoints: 90,
    submittedAt: relativeTimestamp(-5),
  },
]

// Recent Activity

export const mockRecentActivity: StudentActivity[] = [
  {
    id: "activity-001",
    studentId: PREVIEW_STUDENT_ID,
    type: "PROBLEM_SOLVED",
    title: "Solved a coding problem",
    description: "Minimum Window Substring",
    createdAt: relativeTimestamp(0, 8),
    points: 30,
  },
  {
    id: "activity-002",
    studentId: PREVIEW_STUDENT_ID,
    type: "ASSIGNMENT_SUBMITTED",
    title: "Assignment submitted",
    description: "Graph Traversal Assignment",
    createdAt: relativeTimestamp(-5, 19),
  },
  {
    id: "activity-003",
    studentId: PREVIEW_STUDENT_ID,
    type: "SESSION_ATTENDED",
    title: "Attended a learning session",
    description: "Trees and Binary Search Trees",
    createdAt: relativeTimestamp(-2, 20),
    points: 20,
  },
  {
    id: "activity-004",
    studentId: PREVIEW_STUDENT_ID,
    type: "ACHIEVEMENT_UNLOCKED",
    title: "Achievement unlocked",
    description: "Consistent Learner",
    createdAt: relativeTimestamp(-3, 18),
    points: 100,
  },
  {
    id: "activity-005",
    studentId: PREVIEW_STUDENT_ID,
    type: "STREAK_UPDATED",
    title: "Coding streak milestone",
    description: "Reached a 7-day coding streak",
    createdAt: relativeTimestamp(-4, 20),
  },
]

// Daily and Weekly Goals

export const mockStudentGoals: StudentGoal[] = [
  {
    id: "goal-001",
    studentId: PREVIEW_STUDENT_ID,
    title: "Solve coding problems",
    type: "PROBLEMS_SOLVED",
    period: "DAILY",
    target: 5,
    current: 3,
    unit: "problems",
    startDate: getDateKey(relativeDate(0)),
    endDate: getDateKey(relativeDate(0)),
  },
  {
    id: "goal-002",
    studentId: PREVIEW_STUDENT_ID,
    title: "Practice coding",
    type: "CODING_MINUTES",
    period: "DAILY",
    target: 120,
    current: 75,
    unit: "minutes",
    startDate: getDateKey(relativeDate(0)),
    endDate: getDateKey(relativeDate(0)),
  },
  {
    id: "goal-003",
    studentId: PREVIEW_STUDENT_ID,
    title: "Complete assignments",
    type: "ASSIGNMENTS",
    period: "WEEKLY",
    target: 5,
    current: 2,
    unit: "assignments",
    startDate: getDateKey(relativeDate(-2)),
    endDate: getDateKey(relativeDate(4)),
  },
  {
    id: "goal-004",
    studentId: PREVIEW_STUDENT_ID,
    title: "Attend learning sessions",
    type: "SESSIONS",
    period: "WEEKLY",
    target: 4,
    current: 1,
    unit: "sessions",
    startDate: getDateKey(relativeDate(-2)),
    endDate: getDateKey(relativeDate(4)),
  },
]

// Achievement System

export const mockAchievements: Achievement[] = [
  {
    id: "achievement-001",
    title: "First Step",
    description: "Solve your first coding problem.",
    category: "CODING",
    rarity: "COMMON",
    icon: "code",
    points: 10,
    unlocked: true,
    unlockedAt: relativeTimestamp(-30),
    progress: 1,
    target: 1,
  },
  {
    id: "achievement-002",
    title: "Century Coder",
    description: "Solve 100 coding problems.",
    category: "CODING",
    rarity: "RARE",
    icon: "trophy",
    points: 100,
    unlocked: true,
    unlockedAt: relativeTimestamp(-15),
    progress: 100,
    target: 100,
  },
  {
    id: "achievement-003",
    title: "Consistent Learner",
    description: "Maintain a 7-day coding streak.",
    category: "CONSISTENCY",
    rarity: "RARE",
    icon: "flame",
    points: 100,
    unlocked: true,
    unlockedAt: relativeTimestamp(-3),
    progress: 7,
    target: 7,
  },
  {
    id: "achievement-004",
    title: "Algorithm Master",
    description: "Solve 500 coding problems.",
    category: "CODING",
    rarity: "EPIC",
    icon: "brain",
    points: 500,
    unlocked: false,
    progress: 320,
    target: 500,
  },
  {
    id: "achievement-005",
    title: "Unstoppable",
    description: "Maintain a 30-day coding streak.",
    category: "CONSISTENCY",
    rarity: "EPIC",
    icon: "zap",
    points: 300,
    unlocked: false,
    progress: 7,
    target: 30,
  },
  {
    id: "achievement-006",
    title: "Learning Champion",
    description: "Complete your first cohort.",
    category: "LEARNING",
    rarity: "RARE",
    icon: "graduation-cap",
    points: 200,
    unlocked: false,
    progress: 0,
    target: 1,
  },
  {
    id: "achievement-007",
    title: "Elite Developer",
    description: "Earn 10,000 leaderboard points.",
    category: "COMPETITION",
    rarity: "LEGENDARY",
    icon: "crown",
    points: 1000,
    unlocked: false,
    progress: 2450,
    target: 10000,
  },
  {
    id: "achievement-008",
    title: "Connected Developer",
    description: "Connect all seven supported platforms.",
    category: "COMMUNITY",
    rarity: "EPIC",
    icon: "globe",
    points: 300,
    unlocked: false,
    progress: 0,
    target: 7,
  },
]
