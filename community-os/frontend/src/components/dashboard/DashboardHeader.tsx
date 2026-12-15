
import {
  Menu,
  Bell,
  ChevronDown,
} from "lucide-react"

import type { User } from "@/features/auth/types/auth.types"

interface DashboardHeaderProps {
  user: User
  onMenuClick: () => void
}

export default function DashboardHeader({
  user,
  onMenuClick,
}: DashboardHeaderProps) {
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase()

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-950/95 px-4 backdrop-blur-xl sm:px-6">

      {/* Left Section */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
          className="text-zinc-400 hover:text-white lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="text-sm font-semibold text-white sm:text-lg">
            Welcome, {user.fullName.split(" ")[0]}
          </h2>

          <p className="hidden text-xs text-zinc-500 sm:block">
            Your NEXORA workspace
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">

        <div
          title="Notifications — coming soon"
          className="text-zinc-500"
        >
          <Bell size={21} />
        </div>

        <div className="h-8 w-px bg-zinc-800" />

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-indigo-500/30 bg-indigo-500/15 text-sm font-bold text-indigo-400">
            {initials || "U"}
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-medium text-white">
              {user.fullName}
            </p>

            <p className="text-xs capitalize text-zinc-500">
              {user.role.toLowerCase()}
            </p>
          </div>

          <ChevronDown
            size={16}
            className="hidden text-zinc-500 sm:block"
          />
        </div>
      </div>
    </header>
  )
}
