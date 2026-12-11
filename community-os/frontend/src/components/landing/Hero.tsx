import {
  ArrowRight,
  Sparkles,
  Users,
  Code2,
  TrendingUp,
} from "lucide-react"
import { Link } from "react-router-dom"

export default function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-zinc-950 px-6 py-24"
    >
      {/* Background Grid */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-size-[60px_60px]" />

      {/* Background Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-112.5 w-175 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/15 blur-[120px]" />

      {/* Hero Content */}
      <div className="relative z-10 mx-auto max-w-5xl text-center">

        {/* Announcement Badge */}
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300">
          <Sparkles size={16} />
          The Future of Community & Developer Growth
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl font-bold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
          Empowering Communities.
          <span className="mt-2 block bg-linear-to-r from-indigo-400 via-violet-500 to-purple-400 bg-clip-text text-transparent">
            Accelerating Growth.
          </span>
        </h1>

        {/* Description */}
        <p className="mx-auto mt-7 max-w-3xl text-base leading-relaxed text-zinc-400 md:text-lg">
          NEXORA brings students, mentors and communities together
          in one powerful platform. Manage cohorts, track coding
          performance, organize learning sessions and unlock
          measurable student growth.
        </p>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">

          <Link
            to="/register"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-indigo-500 sm:w-auto"
          >
            Get Started
            <ArrowRight size={18} />
          </Link>

          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900/50 px-7 py-3.5 font-semibold text-white transition-colors hover:border-zinc-500 hover:bg-zinc-800 sm:w-auto"
          >
            Sign In
          </Link>

        </div>

        {/* Core Platform Highlights */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-6 text-sm text-zinc-400 md:gap-10">

          <div className="flex items-center gap-2">
            <Users size={18} className="text-indigo-400" />
            Community & Cohorts
          </div>

          <div className="flex items-center gap-2">
            <Code2 size={18} className="text-indigo-400" />
            Developer Intelligence
          </div>

          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-indigo-400" />
            Student Growth Analytics
          </div>

        </div>
      </div>
    </section>
  )
}