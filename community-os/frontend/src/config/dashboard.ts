
import {
  LayoutDashboard,
  Layers,
  GraduationCap,
  Users,
  CalendarDays,
  ClipboardList,
  Code2,
  Trophy,
  ChartNoAxesCombined,
  Settings,
  UserRound,
  BookOpen,
  Activity,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react"

import type {
  UserRole,
} from "@/features/auth/types/auth.types"

export interface NavigationItem {
  title: string
  href: string
  icon: LucideIcon
}

export interface NavigationGroup {
  title: string
  items: NavigationItem[]
}

export const dashboardNavigation: Record<
  UserRole,
  NavigationGroup[]
> = {
  ADMIN: [
    {
      title: "WORKSPACE",
      items: [

        {
          title: "Courses",
          href: "/dashboard/admin/courses",
          icon: BookOpen,
        },

        {
          title: "Overview",
          href: "/dashboard/admin",
          icon: LayoutDashboard,
        },
        {
          title: "Cohorts",
          href: "/dashboard/admin/cohorts",
          icon: Layers,
        },
        {
          title: "Students",
          href: "/dashboard/admin/students",
          icon: GraduationCap,
        },
        {
          title: "Mentors",
          href: "/dashboard/admin/mentors",
          icon: Users,
        },
        {
          title: "Sessions",
          href: "/dashboard/admin/sessions",
          icon: CalendarDays,
        },
        {
          title: "Assignments",
          href: "/dashboard/admin/assignments",
          icon: ClipboardList,
        },
      ],
    },
    {
      title: "INTELLIGENCE",
      items: [
        {
          title: "Coding Profiles",
          href: "/dashboard/admin/profiles",
          icon: Code2,
        },
        {
          title: "Leaderboard",
          href: "/dashboard/admin/leaderboard",
          icon: Trophy,
        },
        {
          title: "Analytics",
          href: "/dashboard/admin/analytics",
          icon: ChartNoAxesCombined,
        },
      ],
    },
    {
      title: "MANAGEMENT",
      items: [
        {
          title: "Access Control",
          href: "/dashboard/admin/access",
          icon: ShieldCheck,
        },
        {
          title: "Settings",
          href: "/dashboard/admin/settings",
          icon: Settings,
        },
      ],
    },
  ],

  STUDENT: [
    {
      title: "WORKSPACE",
      items: [
        {
          title: "Overview",
          href: "/dashboard/student",
          icon: LayoutDashboard,
        },
        {
          title: "My Cohorts",
          href: "/dashboard/student/cohorts",
          icon: Layers,
        },
        {
          title: "My Learning",
          href: "/dashboard/student/learning",
          icon: BookOpen,
        },
        {
          title: "Sessions",
          href: "/dashboard/student/sessions",
          icon: CalendarDays,
        },
        {
          title: "Assignments",
          href: "/dashboard/student/assignments",
          icon: ClipboardList,
        },
      ],
    },
    {
      title: "DEVELOPER INTELLIGENCE",
      items: [
        {
          title: "Coding Profiles",
          href: "/dashboard/student/profiles",
          icon: Code2,
        },
        {
          title: "My Progress",
          href: "/dashboard/student/progress",
          icon: Activity,
        },
        {
          title: "Leaderboard",
          href: "/dashboard/student/leaderboard",
          icon: Trophy,
        },
        {
          title: "Analytics",
          href: "/dashboard/student/analytics",
          icon: ChartNoAxesCombined,
        },
      ],
    },
    {
      title: "ACCOUNT",
      items: [
        {
          title: "My Profile",
          href: "/dashboard/student/account",
          icon: UserRound,
        },
        {
          title: "Settings",
          href: "/dashboard/student/settings",
          icon: Settings,
        },
      ],
    },
  ],

  MENTOR: [
    {
      title: "WORKSPACE",
      items: [
        {
          title: "Overview",
          href: "/dashboard/mentor",
          icon: LayoutDashboard,
        },
        {
          title: "My Cohorts",
          href: "/dashboard/mentor/cohorts",
          icon: Layers,
        },
        {
          title: "My Students",
          href: "/dashboard/mentor/students",
          icon: GraduationCap,
        },
        {
          title: "Sessions",
          href: "/dashboard/mentor/sessions",
          icon: CalendarDays,
        },
        {
          title: "Assignments",
          href: "/dashboard/mentor/assignments",
          icon: ClipboardList,
        },
      ],
    },
    {
      title: "INTELLIGENCE",
      items: [
        {
          title: "Student Progress",
          href: "/dashboard/mentor/progress",
          icon: Activity,
        },
        {
          title: "Leaderboard",
          href: "/dashboard/mentor/leaderboard",
          icon: Trophy,
        },
        {
          title: "Analytics",
          href: "/dashboard/mentor/analytics",
          icon: ChartNoAxesCombined,
        },
      ],
    },
    {
      title: "ACCOUNT",
      items: [
        {
          title: "My Profile",
          href: "/dashboard/mentor/account",
          icon: UserRound,
        },
        {
          title: "Settings",
          href: "/dashboard/mentor/settings",
          icon: Settings,
        },
      ],
    },
  ],
}
