
import type {
  Mentor,
  MentorPerformance,
  MentorAvailabilitySlot,
} from "@/features/mentors/types/mentor.types"

export function createEmptyMentorPerformance(): MentorPerformance {
  return {
    totalStudents: 0,
    activeStudents: 0,
    totalSessions: 0,
    completedSessions: 0,
    upcomingSessions: 0,
    cancelledSessions: 0,
    totalAssignments: 0,
    reviewedAssignments: 0,
    averageRating: 0,
    totalReviews: 0,
    attendancePercentage: 0,
    completionRate: 0,
    mentoringHours: 0,
  }
}

export function createDefaultAvailability():
  MentorAvailabilitySlot[] {
  return [
    {
      id: "slot-monday",
      day: "MONDAY",
      startTime: "18:00",
      endTime: "20:00",
      enabled: true,
    },
    {
      id: "slot-wednesday",
      day: "WEDNESDAY",
      startTime: "18:00",
      endTime: "20:00",
      enabled: true,
    },
    {
      id: "slot-saturday",
      day: "SATURDAY",
      startTime: "10:00",
      endTime: "13:00",
      enabled: true,
    },
  ]
}

export const mockMentors: Mentor[] = [
  {
    id: "mentor-001",
    fullName: "Aarav Sharma",
    email: "aarav@example.com",
    phone: "9000000101",

    company: "Google",
    designation: "Senior Software Engineer",
    experienceYears: 8,
    specialization: "Data Structures & Algorithms",
    skills: [
      "Java",
      "C++",
      "DSA",
      "System Design",
      "Competitive Programming",
    ],
    bio: "Experienced software engineer passionate about algorithms, problem solving and technical mentorship.",

    status: "ACTIVE",
    mentorType: "PART_TIME",
    level: "SENIOR",

    cohortIds: [],
    maxCohorts: 5,
    maxStudents: 200,

    availability: createDefaultAvailability(),
    timezone: "Asia/Kolkata",

    socialProfiles: {},

    performance: {
      totalStudents: 150,
      activeStudents: 120,
      totalSessions: 48,
      completedSessions: 42,
      upcomingSessions: 4,
      cancelledSessions: 2,
      totalAssignments: 30,
      reviewedAssignments: 28,
      averageRating: 4.9,
      totalReviews: 85,
      attendancePercentage: 94,
      completionRate: 88,
      mentoringHours: 96,
    },

    joinedAt: "2026-09-01T10:00:00.000Z",
    updatedAt: "2026-12-10T10:00:00.000Z",
    approvedAt: "2026-09-02T10:00:00.000Z",
    lastActiveAt: "2026-12-14T10:00:00.000Z",
  },

  {
    id: "mentor-002",
    fullName: "Priya Verma",
    email: "priya@example.com",
    phone: "9000000102",

    company: "Microsoft",
    designation: "Software Engineer II",
    experienceYears: 6,
    specialization: "Full Stack Development",
    skills: [
      "React",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Azure",
    ],
    bio: "Full stack engineer focused on building scalable web applications and mentoring aspiring developers.",

    status: "ACTIVE",
    mentorType: "PART_TIME",
    level: "SENIOR",

    cohortIds: [],
    maxCohorts: 4,
    maxStudents: 150,

    availability: createDefaultAvailability(),
    timezone: "Asia/Kolkata",

    socialProfiles: {},

    performance: {
      totalStudents: 120,
      activeStudents: 96,
      totalSessions: 36,
      completedSessions: 32,
      upcomingSessions: 3,
      cancelledSessions: 1,
      totalAssignments: 24,
      reviewedAssignments: 22,
      averageRating: 4.8,
      totalReviews: 64,
      attendancePercentage: 92,
      completionRate: 89,
      mentoringHours: 72,
    },

    joinedAt: "2026-09-05T10:00:00.000Z",
    updatedAt: "2026-12-10T10:00:00.000Z",
    approvedAt: "2026-09-06T10:00:00.000Z",
  },

  {
    id: "mentor-003",
    fullName: "Rahul Mehta",
    email: "rahul.mentor@example.com",
    phone: "9000000103",

    company: "Amazon",
    designation: "Senior Backend Engineer",
    experienceYears: 10,
    specialization: "System Design",
    skills: [
      "Java",
      "Spring Boot",
      "Kafka",
      "Redis",
      "Distributed Systems",
      "AWS",
    ],
    bio: "Backend engineer specializing in distributed architecture and high-performance systems.",

    status: "ACTIVE",
    mentorType: "PART_TIME",
    level: "EXPERT",

    cohortIds: [],
    maxCohorts: 5,
    maxStudents: 200,

    availability: createDefaultAvailability(),
    timezone: "Asia/Kolkata",

    socialProfiles: {},

    performance: {
      totalStudents: 100,
      activeStudents: 78,
      totalSessions: 30,
      completedSessions: 26,
      upcomingSessions: 3,
      cancelledSessions: 1,
      totalAssignments: 18,
      reviewedAssignments: 16,
      averageRating: 4.9,
      totalReviews: 52,
      attendancePercentage: 95,
      completionRate: 87,
      mentoringHours: 60,
    },

    joinedAt: "2026-09-10T10:00:00.000Z",
    updatedAt: "2026-12-11T10:00:00.000Z",
    approvedAt: "2026-09-11T10:00:00.000Z",
  },

  {
    id: "mentor-004",
    fullName: "Ananya Singh",
    email: "ananya.mentor@example.com",
    phone: "9000000104",

    company: "Adobe",
    designation: "Software Development Engineer",
    experienceYears: 4,
    specialization: "Competitive Programming",
    skills: [
      "C++",
      "Java",
      "Algorithms",
      "Graph Theory",
      "Dynamic Programming",
    ],
    bio: "Competitive programmer helping students strengthen their algorithmic thinking and interview preparation.",

    status: "ACTIVE",
    mentorType: "VOLUNTEER",
    level: "MID_LEVEL",

    cohortIds: [],
    maxCohorts: 3,
    maxStudents: 100,

    availability: createDefaultAvailability(),
    timezone: "Asia/Kolkata",

    socialProfiles: {},

    performance: {
      totalStudents: 80,
      activeStudents: 64,
      totalSessions: 24,
      completedSessions: 20,
      upcomingSessions: 3,
      cancelledSessions: 1,
      totalAssignments: 20,
      reviewedAssignments: 18,
      averageRating: 4.7,
      totalReviews: 43,
      attendancePercentage: 90,
      completionRate: 83,
      mentoringHours: 48,
    },

    joinedAt: "2026-09-15T10:00:00.000Z",
    updatedAt: "2026-12-12T10:00:00.000Z",
    approvedAt: "2026-09-16T10:00:00.000Z",
  },

  {
    id: "mentor-005",
    fullName: "Vikram Patel",
    email: "vikram@example.com",
    phone: "9000000105",

    company: "NVIDIA",
    designation: "Machine Learning Engineer",
    experienceYears: 5,
    specialization: "AI & Machine Learning",
    skills: [
      "Python",
      "PyTorch",
      "TensorFlow",
      "Machine Learning",
      "Generative AI",
    ],
    bio: "Machine learning engineer interested in mentoring students in artificial intelligence and applied ML.",

    status: "PENDING",
    mentorType: "PART_TIME",
    level: "MID_LEVEL",

    cohortIds: [],
    maxCohorts: 3,
    maxStudents: 100,

    availability: [],
    timezone: "Asia/Kolkata",

    socialProfiles: {},
    performance: createEmptyMentorPerformance(),

    joinedAt: "2026-12-12T10:00:00.000Z",
    updatedAt: "2026-12-12T10:00:00.000Z",
  },

  {
    id: "mentor-006",
    fullName: "Neha Gupta",
    email: "neha@example.com",
    phone: "9000000106",

    company: "Atlassian",
    designation: "DevOps Engineer",
    experienceYears: 5,
    specialization: "Cloud & DevOps",
    skills: [
      "Docker",
      "Kubernetes",
      "AWS",
      "Terraform",
      "GitHub Actions",
      "Linux",
    ],
    bio: "Cloud engineer focused on infrastructure automation, CI/CD and reliable software delivery.",

    status: "PENDING",
    mentorType: "GUEST",
    level: "MID_LEVEL",

    cohortIds: [],
    maxCohorts: 2,
    maxStudents: 80,

    availability: [],
    timezone: "Asia/Kolkata",

    socialProfiles: {},
    performance: createEmptyMentorPerformance(),

    joinedAt: "2026-12-14T10:00:00.000Z",
    updatedAt: "2026-12-14T10:00:00.000Z",
  },
]
