export interface DashboardStat {
  title: string
  value: number
  change: string
  trend: "up" | "down" | "neutral"
}

export interface GrowthData {
  month: string
  students: number
  mentors: number
}

export interface CohortSummary {
  id: string
  name: string
  mentor: string
  students: number
  progress: number
  status: "ACTIVE" | "UPCOMING" | "COMPLETED"
}

export interface SessionSummary {
  id: string
  title: string
  cohort: string
  mentor: string
  date: string
  time: string
  type: "LIVE" | "WORKSHOP" | "DOUBT"
}

export interface ActivityItem {
  id: string
  title: string
  description: string
  time: string
  type:
    | "STUDENT"
    | "MENTOR"
    | "COHORT"
    | "SESSION"
    | "ASSIGNMENT"
}