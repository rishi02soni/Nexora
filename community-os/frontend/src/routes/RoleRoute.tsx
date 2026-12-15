
import { Navigate, Outlet } from "react-router-dom"

import { useAuthStore } from "@/stores/auth.store"

import type {
  UserRole,
} from "@/features/auth/types/auth.types"

interface RoleRouteProps {
  allowedRoles: UserRole[]
}

export default function RoleRoute({
  allowedRoles,
}: RoleRouteProps) {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.status !== "ACTIVE") {
    return (
      <Navigate
        to="/account-status"
        replace
      />
    )
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to="/unauthorized"
        replace
      />
    )
  }

  if (
    user.role !== "ADMIN" &&
    !user.onboardingCompleted
  ) {
    return (
      <Navigate
        to="/onboarding"
        replace
      />
    )
  }

  return <Outlet />
}
