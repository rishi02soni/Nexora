
import { useState } from "react"

import {
  Navigate,
  Outlet,
  NavLink,
  Link,
  useLocation,
} from "react-router-dom"

import {
  ShieldCheck,
  GraduationCap,
  Users,
  Home,
  FlaskConical,
} from "lucide-react"

import Sidebar from "@/components/dashboard/Sidebar"
import DashboardHeader from "@/components/dashboard/DashboardHeader"

import type {
  User,
  UserRole,
} from "@/features/auth/types/auth.types"

// ========================================
// Preview Users
// ========================================

const previewUsers: Record<UserRole, User> = {
  ADMIN: {
    id: "dev-admin-preview",
    fullName: "Nexora Admin",
    email: "admin@example.com",
    role: "ADMIN",
    status: "ACTIVE",
    onboardingCompleted: true,
    createdAt: "2026-12-15T00:00:00Z",
  },

  STUDENT: {
    id: "dev-student-preview",
    fullName: "Student Preview",
    email: "student@example.com",
    role: "STUDENT",
    status: "ACTIVE",
    onboardingCompleted: true,
    createdAt: "2026-12-15T00:00:00Z",
  },

  MENTOR: {
    id: "dev-mentor-preview",
    fullName: "Mentor Preview",
    email: "mentor@example.com",
    role: "MENTOR",
    status: "ACTIVE",
    onboardingCompleted: true,
    createdAt: "2026-12-15T00:00:00Z",
  },
}

// ========================================
// Preview Navigation
// ========================================

const previewNavigation = [
  {
    role: "ADMIN",
    label: "Admin",
    href: "/dev/admin",
    icon: ShieldCheck,
  },
  {
    role: "STUDENT",
    label: "Student",
    href: "/dev/student",
    icon: GraduationCap,
  },
  {
    role: "MENTOR",
    label: "Mentor",
    href: "/dev/mentor",
    icon: Users,
  },
] as const

// ========================================
// Resolve Preview Role
// ========================================

function getPreviewRole(pathname: string): UserRole {
  if (
    pathname === "/dev/student" ||
    pathname.startsWith("/dev/student/")
  ) {
    return "STUDENT"
  }

  if (
    pathname === "/dev/mentor" ||
    pathname.startsWith("/dev/mentor/")
  ) {
    return "MENTOR"
  }

  return "ADMIN"
}

// ========================================
// Development Dashboard Layout
// ========================================

export default function DevDashboardLayout() {
  const location = useLocation()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const role = getPreviewRole(location.pathname)
  const previewUser = previewUsers[role]

  if (!import.meta.env.DEV) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">

      <div className="flex min-h-screen">

        {/* Sidebar */}

        <Sidebar
          role={role}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggle={() =>
            setCollapsed((previous) => !previous)
          }
          onMobileClose={() => setMobileOpen(false)}
        />

        <div className="min-w-0 flex-1">

          {/* Dashboard Header */}

          <DashboardHeader
            user={previewUser}
            onMenuClick={() => setMobileOpen(true)}
          />

          {/* Development Preview Banner */}

          <div className="flex flex-wrap items-center gap-2 border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-xs text-amber-700 dark:text-amber-400 sm:px-6">

            <FlaskConical
              size={15}
              className="shrink-0"
            />

            <span>
              Development Preview | Mock Data |
              Authentication Not Connected
            </span>

          </div>

          {/* Role Switcher */}

          <div className="border-b border-[var(--border)] bg-[var(--card)] px-4 py-3 sm:px-6">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div className="flex flex-wrap items-center gap-2">

                <span className="mr-2 text-xs font-medium text-[var(--muted-foreground)]">
                  Preview Workspace:
                </span>

                {previewNavigation.map((item) => (
                  <NavLink
                    key={item.role}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      role === item.role
                        ? "border-[#8175f2]/40 bg-[#8175f2]/10 text-[#8175f2]"
                        : "border-[var(--border)] text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <item.icon size={15} />
                    {item.label}
                  </NavLink>
                ))}

              </div>

              {/* Landing Page Link */}

              <Link
                to="/"
                className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
              >
                <Home size={15} />
                Landing Page
              </Link>

            </div>

          </div>

          {/* Main Dashboard Content */}

          <main className="min-h-[calc(100vh-5rem)] bg-[var(--background)] p-4 sm:p-6 lg:p-8">

            <Outlet />

          </main>

        </div>

      </div>

    </div>
  )
}
