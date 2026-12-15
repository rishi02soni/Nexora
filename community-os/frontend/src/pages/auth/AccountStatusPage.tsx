
import { Link } from "react-router-dom"
import { Clock, ShieldAlert } from "lucide-react"

import { useAuthStore } from "@/stores/auth.store"

export default function AccountStatusPage() {
  const user = useAuthStore((state) => state.user)

  const isSuspended = user?.status === "SUSPENDED"

  const StatusIcon = isSuspended
    ? ShieldAlert
    : Clock

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-white">
      <div className="max-w-md text-center">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10">
          <StatusIcon
            size={36}
            className="text-amber-400"
          />
        </div>

        <h1 className="text-3xl font-bold">
          {isSuspended
            ? "Account Suspended"
            : "Approval Pending"}
        </h1>

        <p className="mt-4 leading-relaxed text-zinc-400">
          {isSuspended
            ? "Your account has been suspended. Please contact the platform administrator."
            : "Your account is awaiting approval. You will be able to access your dashboard once your account is approved."}
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold transition hover:bg-indigo-500"
        >
          Back to Home
        </Link>

      </div>
    </div>
  )
}
