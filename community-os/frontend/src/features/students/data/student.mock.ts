
import type {
  Student,
  StudentPerformance,
} from "../types/student.types"

// ========================================
// Empty Student Performance
// ========================================

export function createEmptyPerformance(): StudentPerformance {
  return {
    problemsSolved: 0,
    githubContributions: 0,
    assignmentsCompleted: 0,
    totalAssignments: 0,
    sessionsAttended: 0,
    totalSessions: 0,
    attendancePercentage: 0,
    courseProgress: 0,
    currentStreak: 0,
    longestStreak: 0,
    leaderboardRank: null,
    totalPoints: 0,
  }
}

// ========================================
// Mock Students
// ========================================

export const mockStudents: Student[] = [
  // ======================================
  // Student 001 - Aditya Sharma
  // Assigned to DSA Mastery
  // ======================================

  {
    id: "student-001",
    fullName: "Aditya Sharma",
    email: "aditya@example.com",
    phone: "9000000001",

    college: "National Institute of Technology",
    department: "Computer Science",
    graduationYear: 2027,

    status: "ACTIVE",

    cohortIds: ["cohort-001"],

    codingProfiles: [],

    performance: {
      problemsSolved: 450,
      githubContributions: 320,
      assignmentsCompleted: 18,
      totalAssignments: 22,
      sessionsAttended: 24,
      totalSessions: 26,
      attendancePercentage: 92,
      courseProgress: 82,
      currentStreak: 15,
      longestStreak: 42,
      leaderboardRank: 1,
      totalPoints: 2450,
    },

    joinedAt: "2026-09-01T10:00:00Z",
    updatedAt: "2026-12-15T10:00:00Z",
  },

  // ======================================
  // Student 002 - Riya Verma
  // Assigned to DSA Mastery
  // ======================================

  {
    id: "student-002",
    fullName: "Riya Verma",
    email: "riya@example.com",
    phone: "9000000002",

    college: "Birla Institute of Technology",
    department: "Information Technology",
    graduationYear: 2027,

    status: "ACTIVE",

    cohortIds: ["cohort-001"],

    codingProfiles: [],

    performance: {
      problemsSolved: 320,
      githubContributions: 210,
      assignmentsCompleted: 13,
      totalAssignments: 20,
      sessionsAttended: 18,
      totalSessions: 20,
      attendancePercentage: 90,
      courseProgress: 65,
      currentStreak: 12,
      longestStreak: 30,
      leaderboardRank: 2,
      totalPoints: 1820,
    },

    joinedAt: "2026-09-05T10:00:00Z",
    updatedAt: "2026-12-15T10:00:00Z",
  },

  // ======================================
  // Student 003 - Arjun Singh
  // Pending approval
  // ======================================

  {
    id: "student-003",
    fullName: "Arjun Singh",
    email: "arjun@example.com",
    phone: "9000000003",

    college: "Indian Institute of Technology",
    department: "Computer Science",
    graduationYear: 2028,

    status: "PENDING",

    cohortIds: [],

    codingProfiles: [],

    performance: createEmptyPerformance(),

    joinedAt: "2026-12-10T10:00:00Z",
    updatedAt: "2026-12-10T10:00:00Z",
  },

  // ======================================
  // Student 004 - Sneha Gupta
  // Assigned to System Design Bootcamp
  // ======================================

  {
    id: "student-004",
    fullName: "Sneha Gupta",
    email: "sneha@example.com",
    phone: "9000000004",

    college: "National Institute of Technology",
    department: "Artificial Intelligence",
    graduationYear: 2027,

    status: "ACTIVE",

    cohortIds: ["cohort-003"],

    codingProfiles: [],

    performance: {
      problemsSolved: 280,
      githubContributions: 180,
      assignmentsCompleted: 14,
      totalAssignments: 19,
      sessionsAttended: 19,
      totalSessions: 20,
      attendancePercentage: 95,
      courseProgress: 74,
      currentStreak: 10,
      longestStreak: 25,
      leaderboardRank: 3,
      totalPoints: 1650,
    },

    joinedAt: "2026-10-01T10:00:00Z",
    updatedAt: "2026-12-15T10:00:00Z",
  },

  // ======================================
  // Student 005 - Rahul Kumar
  // Suspended account
  // ======================================

  {
    id: "student-005",
    fullName: "Rahul Kumar",
    email: "rahul@example.com",
    phone: "9000000005",

    college: "Amity University",
    department: "Computer Science",
    graduationYear: 2028,

    status: "SUSPENDED",

    cohortIds: [],

    codingProfiles: [],

    performance: createEmptyPerformance(),

    joinedAt: "2026-10-15T10:00:00Z",
    updatedAt: "2026-12-01T10:00:00Z",
  },

  // ======================================
  // Student 006 - Ananya Patel
  // Pending approval
  // ======================================

  {
    id: "student-006",
    fullName: "Ananya Patel",
    email: "ananya@example.com",
    phone: "9000000006",

    college: "Vellore Institute of Technology",
    department: "Information Technology",
    graduationYear: 2028,

    status: "PENDING",

    cohortIds: [],

    codingProfiles: [],

    performance: createEmptyPerformance(),

    joinedAt: "2026-12-14T10:00:00Z",
    updatedAt: "2026-12-14T10:00:00Z",
  },
]
