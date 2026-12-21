
import type {
  Course,
} from "../types/course.types"

export const courseCategories = [
  "Data Structures & Algorithms",
  "Full Stack Development",
  "System Design",
  "Competitive Programming",
  "Artificial Intelligence",
  "Machine Learning",
  "Cloud Computing",
  "DevOps",
  "Cyber Security",
  "Database Management",
  "Other",
]

export const mockCourses: Course[] = [
  {
    id: "course-001",
    title: "Data Structures & Algorithms",
    description:
      "Master problem solving, data structures, algorithms and technical interview preparation with practical coding exercises.",
    category: "Data Structures & Algorithms",
    level: "INTERMEDIATE",
    status: "PUBLISHED",
    durationHours: 80,
    skills: [
      "Java",
      "Data Structures",
      "Algorithms",
      "Problem Solving",
    ],
    createdAt: "2026-10-01T10:00:00Z",
    updatedAt: "2026-12-15T10:00:00Z",
  },
  {
    id: "course-002",
    title: "Full Stack Web Development",
    description:
      "Build modern, responsive and scalable web applications using frontend and backend technologies.",
    category: "Full Stack Development",
    level: "BEGINNER",
    status: "PUBLISHED",
    durationHours: 120,
    skills: [
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Node.js",
      "PostgreSQL",
    ],
    createdAt: "2026-10-05T10:00:00Z",
    updatedAt: "2026-12-15T10:00:00Z",
  },
  {
    id: "course-003",
    title: "System Design Fundamentals",
    description:
      "Understand scalable architecture, distributed systems, caching, databases and real-world system design.",
    category: "System Design",
    level: "ADVANCED",
    status: "PUBLISHED",
    durationHours: 60,
    skills: [
      "System Design",
      "Distributed Systems",
      "Microservices",
      "Databases",
    ],
    createdAt: "2026-10-10T10:00:00Z",
    updatedAt: "2026-12-15T10:00:00Z",
  },
  {
    id: "course-004",
    title: "Artificial Intelligence Foundations",
    description:
      "Explore artificial intelligence concepts, machine learning fundamentals and practical AI applications.",
    category: "Artificial Intelligence",
    level: "BEGINNER",
    status: "DRAFT",
    durationHours: 70,
    skills: [
      "Python",
      "Machine Learning",
      "AI Fundamentals",
      "Data Analysis",
    ],
    createdAt: "2026-11-01T10:00:00Z",
    updatedAt: "2026-12-15T10:00:00Z",
  },
  {
    id: "course-005",
    title: "Cloud & DevOps Engineering",
    description:
      "Learn cloud infrastructure, deployment pipelines, containerization and modern DevOps practices.",
    category: "Cloud Computing",
    level: "INTERMEDIATE",
    status: "DRAFT",
    durationHours: 90,
    skills: [
      "AWS",
      "Docker",
      "Kubernetes",
      "CI/CD",
      "Linux",
    ],
    createdAt: "2026-11-15T10:00:00Z",
    updatedAt: "2026-12-15T10:00:00Z",
  },
]
