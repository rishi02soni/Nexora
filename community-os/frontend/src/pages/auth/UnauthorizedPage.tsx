
import { Link } from "react-router-dom"
import { ShieldAlert, ArrowLeft } from "lucide-react"

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-white">
      <div className="max-w-md text-center">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
          <ShieldAlert
            size={40}
            className="text-red-400"
          />
        </div>

        <p className="mb-3 text-sm font-semibold tracking-widest text-red-400">
          ERROR 403
        </p>

        <h1 className="text-4xl font-bold">
          Access Denied
        </h1>

        <p className="mt-4 leading-relaxed text-zinc-400">
          You do not have the required permissions
          to access this page.
        </p>

        <Link
          to="/dashboard"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold transition hover:bg-indigo-500"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

      </div>
    </div>
  )
}
