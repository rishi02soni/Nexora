
import type {
  CourseCurriculum,
  CourseModule,
} from "../types/curriculum.types"

const now = new Date().toISOString()

// ========================================
// Mock Curriculum Data
// ========================================

export const mockCurriculum: CourseCurriculum[] = [
  {
    courseId: "course-001",
    updatedAt: now,
    modules: [
      {
        id: "module-001",
        courseId: "course-001",
        title: "Java Fundamentals",
        description:
          "Learn Java programming fundamentals, syntax, variables and object-oriented programming.",
        status: "PUBLISHED",
        order: 1,
        createdAt: now,
        updatedAt: now,
        lessons: [
          {
            id: "lesson-001",
            moduleId: "module-001",
            title: "Introduction to Java",
            description:
              "Understand Java, its features and how the Java platform works.",
            type: "VIDEO",
            status: "PUBLISHED",
            durationMinutes: 25,
            videoUrl: "https://www.youtube.com/watch?v=eIrMbAQSU34",
            resources: [
              {
                id: "resource-001",
                title: "Java Official Documentation",
                type: "LINK",
                url: "https://docs.oracle.com/en/java/",
                description: "Official Java documentation.",
                createdAt: now,
              },
            ],
            order: 1,
            isPreview: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: "lesson-002",
            moduleId: "module-001",
            title: "Variables and Data Types",
            description:
              "Understand primitive data types, variables and type conversion in Java.",
            type: "VIDEO",
            status: "PUBLISHED",
            durationMinutes: 35,
            videoUrl: "https://www.youtube.com/watch?v=GoXwIVyNvX0",
            resources: [],
            order: 2,
            isPreview: false,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: "lesson-003",
            moduleId: "module-001",
            title: "Object Oriented Programming",
            description:
              "Learn classes, objects, inheritance, polymorphism and encapsulation.",
            type: "ARTICLE",
            status: "PUBLISHED",
            durationMinutes: 45,
            content:
              "Object Oriented Programming is a programming paradigm based on classes and objects.\n\nCore concepts:\n\n1. Encapsulation\n2. Inheritance\n3. Polymorphism\n4. Abstraction",
            resources: [],
            order: 3,
            isPreview: false,
            createdAt: now,
            updatedAt: now,
          },
        ],
      },
      {
        id: "module-002",
        courseId: "course-001",
        title: "Spring Boot Development",
        description:
          "Build backend applications and REST APIs using Spring Boot.",
        status: "PUBLISHED",
        order: 2,
        createdAt: now,
        updatedAt: now,
        lessons: [
          {
            id: "lesson-004",
            moduleId: "module-002",
            title: "Introduction to Spring Boot",
            description:
              "Understand Spring Boot architecture and project setup.",
            type: "VIDEO",
            status: "PUBLISHED",
            durationMinutes: 30,
            videoUrl: "https://www.youtube.com/watch?v=9SGDpanrc8U",
            resources: [],
            order: 1,
            isPreview: false,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: "lesson-005",
            moduleId: "module-002",
            title: "Building REST APIs",
            description:
              "Create REST endpoints using Spring Boot controllers.",
            type: "ARTICLE",
            status: "PUBLISHED",
            durationMinutes: 50,
            content:
              "REST APIs allow applications to communicate over HTTP.\n\nCommon HTTP methods:\n\n1. GET - Retrieve data\n2. POST - Create data\n3. PUT - Update data\n4. DELETE - Remove data",
            resources: [],
            order: 2,
            isPreview: false,
            createdAt: now,
            updatedAt: now,
          },
        ],
      },
      {
        id: "module-003",
        courseId: "course-001",
        title: "Database Integration",
        description:
          "Learn database connectivity using PostgreSQL, JPA and Hibernate.",
        status: "DRAFT",
        order: 3,
        createdAt: now,
        updatedAt: now,
        lessons: [
          {
            id: "lesson-006",
            moduleId: "module-003",
            title: "PostgreSQL Fundamentals",
            description:
              "Learn relational database concepts and SQL fundamentals.",
            type: "DOCUMENT",
            status: "DRAFT",
            durationMinutes: 40,
            content:
              "PostgreSQL is an open-source relational database management system.",
            resources: [
              {
                id: "resource-002",
                title: "PostgreSQL Documentation",
                type: "LINK",
                url: "https://www.postgresql.org/docs/",
                description: "Official PostgreSQL documentation.",
                createdAt: now,
              },
            ],
            order: 1,
            isPreview: false,
            createdAt: now,
            updatedAt: now,
          },
        ],
      },
    ],
  },

  {
    courseId: "course-002",
    updatedAt: now,
    modules: [
      {
        id: "module-004",
        courseId: "course-002",
        title: "Cloud Computing Fundamentals",
        description:
          "Understand cloud computing concepts and infrastructure.",
        status: "PUBLISHED",
        order: 1,
        createdAt: now,
        updatedAt: now,
        lessons: [
          {
            id: "lesson-007",
            moduleId: "module-004",
            title: "Introduction to Cloud Computing",
            description:
              "Understand cloud services, deployment models and cloud architecture.",
            type: "VIDEO",
            status: "PUBLISHED",
            durationMinutes: 30,
            videoUrl: "https://www.youtube.com/",
            resources: [],
            order: 1,
            isPreview: true,
            createdAt: now,
            updatedAt: now,
          },
        ],
      },
    ],
  },
]

// ========================================
// Curriculum Lookup
// ========================================

export const getMockCurriculumByCourseId = (
  courseId: string
): CourseCurriculum | undefined => {
  return mockCurriculum.find(
    (curriculum) => curriculum.courseId === courseId
  )
}

// ========================================
// All Mock Modules
// ========================================

export const getAllMockModules = (): CourseModule[] => {
  return mockCurriculum.flatMap(
    (curriculum) => curriculum.modules
  )
}

// ========================================
// Course ID Mapping Helper
// ========================================

export const resolveMockCurriculumCourseId = (
  courseId: string
): string | undefined => {
  const exactMatch = mockCurriculum.find(
    (curriculum) => curriculum.courseId === courseId
  )

  if (exactMatch) {
    return exactMatch.courseId
  }

  return undefined
}
