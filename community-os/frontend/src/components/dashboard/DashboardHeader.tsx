
import {
  Bell,
  ChevronDown,
  Menu,
  UserRound,
} from "lucide-react"

import ThemeToggle from "@/components/theme/ThemeToggle"

import type { User } from "@/features/auth/types/auth.types"

// ========================================
// Dashboard Header Props
// ========================================

interface DashboardHeaderProps {
  user?: User
  onMenuClick?: () => void
}

// ========================================
// Helper: Generate User Initials
// ========================================

function getUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

// ========================================
// Helper: Format User Role
// ========================================

function formatUserRole(role: string): string {
  return role
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    )
}

// ========================================
// Dashboard Header
// ========================================

export default function DashboardHeader({
  user,
  onMenuClick,
}: DashboardHeaderProps) {
  const userName = user?.fullName?.trim() || "NEXORA User"

  const userRole = user?.role || "Workspace"

  const initials = getUserInitials(userName)

  return (
    <header
      className="
        sticky top-0 z-40
        flex h-16 w-full
        items-center justify-between
        gap-3
        border-b border-[var(--border)]
        bg-[var(--background)]
        px-4 sm:px-6 lg:px-8
      "
    >
      {/* LEFT SECTION */}

      <div className="flex min-w-0 items-center gap-3">

        {/* Mobile Navigation Button */}

        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="
              flex size-9 shrink-0
              items-center justify-center
              rounded-lg
              text-[var(--muted-foreground)]
              transition-colors
              hover:bg-[var(--accent)]
              hover:text-[var(--foreground)]
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-violet-500
              lg:hidden
            "
          >
            <Menu size={21} />
          </button>
        )}

        {/* Page Heading */}

        <div className="min-w-0">

          <h1
            className="
              truncate
              text-base font-semibold
              tracking-tight
              text-[var(--foreground)]
              sm:text-lg
            "
          >
            Welcome, {userName}
          </h1>

          <p
            className="
              hidden
              text-xs
              text-[var(--muted-foreground)]
              sm:block
            "
          >
            Your NEXORA workspace
          </p>

        </div>

      </div>

      {/* RIGHT SECTION */}

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">

        {/* Theme Toggle */}

        <ThemeToggle />

        {/* Notifications */}

        <button
          type="button"
          aria-label="Notifications"
          className="
            relative
            flex size-10 shrink-0
            items-center justify-center
            rounded-xl
            border border-[var(--border)]
            text-[var(--muted-foreground)]
            transition-colors
            hover:bg-[var(--accent)]
            hover:text-[var(--foreground)]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-violet-500
          "
        >
          <Bell size={19} />

          {/* Notification Indicator */}

          <span
            aria-hidden="true"
            className="
              absolute right-2 top-2
              size-2 rounded-full
              bg-violet-500
              ring-2 ring-[var(--background)]
            "
          />

        </button>

        {/* User Profile */}

        <button
          type="button"
          aria-label={`Current user: ${userName}`}
          className="
            flex min-w-0
            items-center gap-2
            rounded-xl p-1.5
            transition-colors
            hover:bg-[var(--accent)]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-violet-500
          "
        >

          {/* Avatar */}

          <div
            className="
              flex size-9 shrink-0
              items-center justify-center
              rounded-full
              bg-[#5145c5]
              text-sm font-semibold
              text-white
            "
          >
            {initials || <UserRound size={18} />}
          </div>

          {/* User Information */}

          <div className="hidden min-w-0 text-left sm:block">

            <p
              className="
                max-w-36 truncate
                text-sm font-semibold
                text-[var(--foreground)]
              "
            >
              {userName}
            </p>

            <p
              className="
                text-xs
                text-[var(--muted-foreground)]
              "
            >
              {formatUserRole(userRole)}
            </p>

          </div>

          {/* Dropdown Indicator */}

          <ChevronDown
            size={15}
            className="
              hidden shrink-0
              text-[var(--muted-foreground)]
              sm:block
            "
          />

        </button>

      </div>

    </header>
  )
}
