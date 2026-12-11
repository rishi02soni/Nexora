import { Link } from "react-router-dom"

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-white">

      <h1 className="text-4xl font-bold">
        Welcome back to NEXORA
      </h1>

      <p className="mt-4 text-zinc-400">
        Login page coming soon.
      </p>

      <Link to="/" className="mt-6 text-indigo-400">
        Back to Home
      </Link>

    </main>
  )
}