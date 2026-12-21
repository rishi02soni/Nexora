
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

  createdAt: string
  updatedAt: string
}

export interface CreateCourseInput {
  title: string
  description: string
  category: string
  level: CourseLevel
  status: CourseStatus
  thumbnailUrl?: string
  durationHours: number
  skills: string[]
}

export type UpdateCourseInput =
  Partial<CreateCourseInput>

export interface CourseFilters {
  search: string
  status: CourseStatus | "ALL"
  level: CourseLevel | "ALL"
  category: string
}
