
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom"

import { LoaderCircle } from "lucide-react"
import { useAuthStore } from "@/stores/auth.store"

export default function ProtectedRoute() {
  const location = useLocation()

  const user = useAuthStore((state) => state.user)

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  )

  const isLoading = useAuthStore(
    (state) => state.isLoading
  )

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="flex flex-col items-center gap-4">
          <LoaderCircle
            size={32}
            className="animate-spin text-indigo-500"
          />

          <p className="text-sm text-zinc-400">
            Verifying your session...
          </p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    )
  }

  return <Outlet />
}
