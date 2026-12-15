
import { useState } from "react"
import { Navigate, Outlet } from "react-router-dom"

import Sidebar from "@/components/dashboard/Sidebar"
import DashboardHeader from "@/components/dashboard/DashboardHeader"

import { useAuthStore } from "@/stores/auth.store"

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const user = useAuthStore((state) => state.user)

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="flex min-h-screen">

        <Sidebar
          role={user.role}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggle={() =>
            setCollapsed((previous) => !previous)
          }
          onMobileClose={() => setMobileOpen(false)}
        />

        <div className="min-w-0 flex-1">
          <DashboardHeader
            user={user}
            onMenuClick={() => setMobileOpen(true)}
          />

          <main className="min-h-[calc(100vh-5rem)] bg-zinc-900/30 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>

      </div>
    </div>
  )
}
