// ========================================
// Course Enums
// ========================================

export type CourseStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "ARCHIVED"

export type CourseLevel =
  | "BEGINNER"
  | "INTERMEDIATE"
  | "ADVANCED"

export type CourseView =
  | "GRID"
  | "TABLE"

// ========================================
// Course Resources
// ========================================

export interface CourseResource {
  id: string
  title: string
  url: string
  type: "PDF" | "LINK" | "DOCUMENT" | "CODE"
}

// ========================================
// Course Lessons
// ========================================

export interface CourseLesson {
  id: string
  title: string
  description: string

  durationMinutes: number

  type:
    | "VIDEO"
    | "ARTICLE"
    | "QUIZ"
    | "CODING"

  videoUrl?: string
  content?: string

  resources: CourseResource[]

  order: number
  isPreview: boolean
}

// ========================================
// Course Modules
// ========================================

export interface CourseModule {
  id: string
  title: string
  description: string

  lessons: CourseLesson[]

  order: number
}

// ========================================
// Main Course
// ========================================

export interface Course {
  id: string
  title: string
  description: string
  category: string

  level: CourseLevel
  status: CourseStatus

  thumbnailUrl?: string

  durationHours: number
  skills: string[]

  modules?: CourseModule[]

  createdAt: string
  updatedAt: string
}

// ========================================
// Create Course Input
// ========================================

export interface CreateCourseInput {
  title: string
  description: string
  category: string

  level: CourseLevel
  status: CourseStatus

  thumbnailUrl?: string

  durationHours: number
  skills: string[]

  modules?: CourseModule[]
}

// ========================================
// Update Course Input
// ========================================

export type UpdateCourseInput =
  Partial<CreateCourseInput>

// ========================================
// Course Filters
// ========================================

export interface CourseFilters {
  search: string
  status: CourseStatus | "ALL"
  level: CourseLevel | "ALL"
  category: string
}