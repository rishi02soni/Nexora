
import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/stores/auth.store"

export default function DashboardRedirect() {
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

  switch (user.role) {
    case "ADMIN":
      return (
        <Navigate
          to="/dashboard/admin"
          replace
        />
      )

    case "MENTOR":
      return (
        <Navigate
          to="/dashboard/mentor"
          replace
        />
      )

    case "STUDENT":
      return (
        <Navigate
          to="/dashboard/student"
          replace
        />
      )

    default:
      return (
        <Navigate
          to="/unauthorized"
          replace
        />
      )
  }
}
