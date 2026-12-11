import { Link } from "react-router-dom"

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-white">

      <h1 className="text-8xl font-bold text-indigo-500">
        404
      </h1>

      <p className="mt-4 text-xl text-zinc-400">
        Page not found
      </p>

      <Link
        to="/"
        className="mt-8 rounded-lg bg-indigo-600 px-6 py-3 hover:bg-indigo-700"
      >
        Return to Home
      </Link>

    </main>
  )
}