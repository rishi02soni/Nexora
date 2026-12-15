
export type CohortStatus =
  | "UPCOMING"
  | "ACTIVE"
  | "COMPLETED"
  | "ARCHIVED"

export type CohortLevel =
  | "BEGINNER"
  | "INTERMEDIATE"
  | "ADVANCED"

export interface CohortMentor {
  id: string
  fullName: string
  email: string
  specialization: string
}

export interface Cohort {
  id: string
  name: string
  description: string
  category: string
  level: CohortLevel
  status: CohortStatus

  startDate: string
  endDate: string

  capacity: number
  enrolledStudents: number
  progress: number

  mentorIds: string[]
  invitationCode: string

  createdAt: string
  updatedAt: string
}

export interface CreateCohortInput {
  name: string
  description: string
  category: string
  level: CohortLevel
  status: CohortStatus
  startDate: string
  endDate: string
  capacity: number
  mentorIds: string[]
}

export type UpdateCohortInput =
  Partial<CreateCohortInput>

export interface CohortFilters {
  search: string
  status: CohortStatus | "ALL"
  level: CohortLevel | "ALL"
  category: string
}

export type CohortView = "GRID" | "TABLE"
