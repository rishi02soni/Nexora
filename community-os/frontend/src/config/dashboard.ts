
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

import type { UserRole } from "@/features/auth/types/auth.types"

export interface NavigationItem {
  title: string
  href: string
  icon: LucideIcon
}

export interface NavigationGroup {
  title: string
  items: NavigationItem[]
}

// Development Preview and Production route bases
const adminBase = import.meta.env.DEV
  ? "/dev/admin"
  : "/dashboard/admin"

const studentBase = import.meta.env.DEV
  ? "/dev/student"
  : "/dashboard/student"

const mentorBase = import.meta.env.DEV
  ? "/dev/mentor"
  : "/dashboard/mentor"

export const dashboardNavigation: Record<
  UserRole,
  NavigationGroup[]
> = {
  // ========================================
  // ADMIN
  // ========================================

  ADMIN: [
    {
      title: "WORKSPACE",
      items: [
        {
          title: "Courses",
          href: `${adminBase}/courses`,
          icon: BookOpen,
        },
        {
          title: "Overview",
          href: adminBase,
          icon: LayoutDashboard,
        },
        {
          title: "Cohorts",
          href: `${adminBase}/cohorts`,
          icon: Layers,
        },
        {
          title: "Students",
          href: `${adminBase}/students`,
          icon: GraduationCap,
        },
        {
          title: "Mentors",
          href: `${adminBase}/mentors`,
          icon: Users,
        },
        {
          title: "Sessions",
          href: `${adminBase}/sessions`,
          icon: CalendarDays,
        },
        {
          title: "Assignments",
          href: `${adminBase}/assignments`,
          icon: ClipboardList,
        },
      ],
    },
    {
      title: "INTELLIGENCE",
      items: [
        {
          title: "Coding Profiles",
          href: `${adminBase}/profiles`,
          icon: Code2,
        },
        {
          title: "Leaderboard",
          href: `${adminBase}/leaderboard`,
          icon: Trophy,
        },
        {
          title: "Analytics",
          href: `${adminBase}/analytics`,
          icon: ChartNoAxesCombined,
        },
      ],
    },
    {
      title: "MANAGEMENT",
      items: [
        {
          title: "Access Control",
          href: `${adminBase}/access`,
          icon: ShieldCheck,
        },
        {
          title: "Settings",
          href: `${adminBase}/settings`,
          icon: Settings,
        },
      ],
    },
  ],

  // ========================================
  // STUDENT
  // ========================================

  STUDENT: [
    {
      title: "WORKSPACE",
      items: [
        {
          title: "Overview",
          href: studentBase,
          icon: LayoutDashboard,
        },
        {
          title: "My Cohorts",
          href: `${studentBase}/cohorts`,
          icon: Layers,
        },
        {
          title: "My Learning",
          href: `${studentBase}/learning`,
          icon: BookOpen,
        },
        {
          title: "Sessions",
          href: `${studentBase}/sessions`,
          icon: CalendarDays,
        },
        {
          title: "Assignments",
          href: `${studentBase}/assignments`,
          icon: ClipboardList,
        },
      ],
    },
    {
      title: "DEVELOPER INTELLIGENCE",
      items: [
        {
          title: "Coding Profiles",
          href: `${studentBase}/profiles`,
          icon: Code2,
        },
        {
          title: "My Progress",
          href: `${studentBase}/progress`,
          icon: Activity,
        },
        {
          title: "Leaderboard",
          href: `${studentBase}/leaderboard`,
          icon: Trophy,
        },
        {
          title: "Analytics",
          href: `${studentBase}/analytics`,
          icon: ChartNoAxesCombined,
        },
      ],
    },
    {
      title: "ACCOUNT",
      items: [
        {
          title: "My Profile",
          href: `${studentBase}/account`,
          icon: UserRound,
        },
        {
          title: "Settings",
          href: `${studentBase}/settings`,
          icon: Settings,
        },
      ],
    },
  ],

  // ========================================
  // MENTOR
  // ========================================

  MENTOR: [
    {
      title: "WORKSPACE",
      items: [
        {
          title: "Overview",
          href: mentorBase,
          icon: LayoutDashboard,
        },
        {
          title: "My Cohorts",
          href: `${mentorBase}/cohorts`,
          icon: Layers,
        },
        {
          title: "My Students",
          href: `${mentorBase}/students`,
          icon: GraduationCap,
        },
        {
          title: "Sessions",
          href: `${mentorBase}/sessions`,
          icon: CalendarDays,
        },
        {
          title: "Assignments",
          href: `${mentorBase}/assignments`,
          icon: ClipboardList,
        },
      ],
    },
    {
      title: "INTELLIGENCE",
      items: [
        {
          title: "Student Progress",
          href: `${mentorBase}/progress`,
          icon: Activity,
        },
        {
          title: "Leaderboard",
          href: `${mentorBase}/leaderboard`,
          icon: Trophy,
        },
        {
          title: "Analytics",
          href: `${mentorBase}/analytics`,
          icon: ChartNoAxesCombined,
        },
      ],
    },
    {
      title: "ACCOUNT",
      items: [
        {
          title: "My Profile",
          href: `${mentorBase}/account`,
          icon: UserRound,
        },
        {
          title: "Settings",
          href: `${mentorBase}/settings`,
          icon: Settings,
        },
      ],
    },
  ],
}
