
export type ModuleStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "ARCHIVED"

export type LessonStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "ARCHIVED"

export type LessonType =
  | "VIDEO"
  | "ARTICLE"
  | "DOCUMENT"
  | "QUIZ"
  | "EXTERNAL_LINK"

export type ResourceType =
  | "PDF"
  | "DOCUMENT"
  | "LINK"
  | "CODE"
  | "OTHER"

export interface LearningResource {
  id: string
  title: string
  type: ResourceType
  url: string
  description?: string
  createdAt: string
}

export interface Lesson {
  id: string
  moduleId: string
  title: string
  description: string
  type: LessonType
  status: LessonStatus
  durationMinutes: number
  videoUrl?: string
  content?: string
  resources: LearningResource[]
  order: number
  isPreview: boolean
  createdAt: string
  updatedAt: string
}

export interface CourseModule {
  id: string
  courseId: string
  title: string
  description: string
  status: ModuleStatus
  order: number
  lessons: Lesson[]
  createdAt: string
  updatedAt: string
}

export interface CreateModuleInput {
  courseId: string
  title: string
  description: string
  status: ModuleStatus
  order: number
}

export type UpdateModuleInput =
  Partial<Omit<CreateModuleInput, "courseId">>

export interface CreateLessonInput {
  moduleId: string
  title: string
  description: string
  type: LessonType
  status: LessonStatus
  durationMinutes: number
  videoUrl?: string
  content?: string
  order: number
  isPreview: boolean
}

export type UpdateLessonInput =
  Partial<Omit<CreateLessonInput, "moduleId">>

export interface CreateResourceInput {
  title: string
  type: ResourceType
  url: string
  description?: string
}

export interface CurriculumStatistics {
  totalModules: number
  publishedModules: number
  totalLessons: number
  publishedLessons: number
  totalDurationMinutes: number
  totalResources: number
}

export interface LessonProgress {
  studentId: string
  courseId: string
  lessonId: string
  isCompleted: boolean
  completedAt?: string
}

export interface CourseCurriculum {
  courseId: string
  modules: CourseModule[]
  updatedAt: string
}
