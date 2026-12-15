import type {
  DashboardStat,
  GrowthData,
  CohortSummary,
  SessionSummary,
  ActivityItem,
} from "../types/dashboard.types"

export const dashboardStats: DashboardStat[] = [
  {
    title: "Active Cohorts",
    value: 12,
    change: "+2 this month",
    trend: "up",
  },
  {
    title: "Total Students",
    value: 1248,
    change: "+12.8% this month",
    trend: "up",
  },
  {
    title: "Active Mentors",
    value: 36,
    change: "+4 this month",
    trend: "up",
  },
  {
    title: "Total Sessions",
    value: 84,
    change: "+8 this week",
    trend: "up",
  },
]

export const growthData: GrowthData[] = [
  { month: "Jul", students: 320, mentors: 12 },
  { month: "Aug", students: 480, mentors: 16 },
  { month: "Sep", students: 620, mentors: 21 },
  { month: "Oct", students: 850, mentors: 25 },
  { month: "Nov", students: 1080, mentors: 30 },
  { month: "Dec", students: 1248, mentors: 36 },
]

export const activeCohorts: CohortSummary[] = [
  {
    id: "cohort-001",
    name: "DSA Mastery 2026",
    mentor: "Aarav Sharma",
    students: 120,
    progress: 82,
    status: "ACTIVE",
  },
  {
    id: "cohort-002",
    name: "Full Stack Development",
    mentor: "Priya Verma",
    students: 96,
    progress: 64,
    status: "ACTIVE",
  },
  {
    id: "cohort-003",
    name: "System Design Bootcamp",
    mentor: "Rahul Mehta",
    students: 78,
    progress: 46,
    status: "ACTIVE",
  },
  {
    id: "cohort-004",
    name: "Competitive Programming",
    mentor: "Ananya Singh",
    students: 64,
    progress: 35,
    status: "ACTIVE",
  },
]

export const upcomingSessions: SessionSummary[] = [
  {
    id: "session-001",
    title: "Advanced Dynamic Programming",
    cohort: "DSA Mastery 2026",
    mentor: "Aarav Sharma",
    date: "2026-12-18",
    time: "06:00 PM",
    type: "LIVE",
  },
  {
    id: "session-002",
    title: "Distributed System Architecture",
    cohort: "System Design Bootcamp",
    mentor: "Rahul Mehta",
    date: "2026-12-19",
    time: "07:00 PM",
    type: "WORKSHOP",
  },
  {
    id: "session-003",
    title: "React Performance Optimization",
    cohort: "Full Stack Development",
    mentor: "Priya Verma",
    date: "2026-12-20",
    time: "05:00 PM",
    type: "LIVE",
  },
]

export const recentActivities: ActivityItem[] = [
  {
    id: "activity-001",
    title: "New student enrolled",
    description: "A student joined DSA Mastery 2026",
    time: "5 minutes ago",
    type: "STUDENT",
  },
  {
    id: "activity-002",
    title: "New cohort created",
    description: "Competitive Programming cohort",
    time: "25 minutes ago",
    type: "COHORT",
  },
  {
    id: "activity-003",
    title: "Mentor approved",
    description: "New mentor joined the community",
    time: "1 hour ago",
    type: "MENTOR",
  },
  {
    id: "activity-004",
    title: "Session completed",
    description: "Introduction to Graph Algorithms",
    time: "2 hours ago",
    type: "SESSION",
  },
  {
    id: "activity-005",
    title: "Assignment published",
    description: "Advanced Java Programming",
    time: "3 hours ago",
    type: "ASSIGNMENT",
  },
]