
import { Outlet, Link } from "react-router-dom"
import {
  Users,
  Code2,
  GraduationCap,
  TrendingUp,
  ArrowLeft,
} from "lucide-react"

const features = [
  {
    icon: Users,
    title: "Community & Cohort Management",
    description: "Connect students and mentors.",
  },
  {
    icon: Code2,
    title: "Developer Intelligence",
    description: "Track coding activity across platforms.",
  },
  {
    icon: GraduationCap,
    title: "Mentor Collaboration",
    description: "Learn with structured guidance.",
  },
  {
    icon: TrendingUp,
    title: "Growth Analytics",
    description: "Measure progress and achievements.",
  },
]

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-zinc-950 text-white lg:grid-cols-2">

      {/* Left Branding Panel */}
      <aside className="relative hidden overflow-hidden border-r border-white/10 bg-zinc-900/40 p-12 lg:flex lg:flex-col">

        {/* Background Glow */}
        <div className="pointer-events-none absolute left-0 top-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />

        {/* Logo */}
        <Link
          to="/"
          className="relative flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold">
            N
          </div>

          <span className="text-2xl font-bold tracking-widest">
            NEXORA
          </span>
        </Link>

        {/* Content */}
        <div className="relative my-auto max-w-lg py-16">

          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-medium text-indigo-300">
            The Future of Community Growth
          </span>

          <h1 className="mt-8 text-5xl font-bold leading-tight tracking-tight">
            Learn. Connect.
            <span className="block bg-linear-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Grow Together.
            </span>
          </h1>

          <p className="mt-6 leading-relaxed text-zinc-400">
            One unified platform for students, mentors,
            developers and learning communities.
          </p>

          <div className="mt-12 space-y-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="flex items-center gap-4"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10">
                  <feature.icon
                    size={22}
                    className="text-indigo-400"
                  />
                </div>

                <div>
                  <h3 className="font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-1 text-sm text-zinc-400">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-sm text-zinc-500">
          © {new Date().getFullYear()} NEXORA.
          All rights reserved.
        </p>
      </aside>

      {/* Right Authentication Panel */}
      <main className="relative flex min-h-screen flex-col px-6 py-8 sm:px-12">

        <Link
          to="/"
          className="flex w-fit items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>

      </main>
    </div>
  )
}
