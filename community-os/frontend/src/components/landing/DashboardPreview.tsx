import {
  LayoutDashboard,
  Users,
  Code2,
  Trophy,
  CalendarDays,
  BarChart3,
  Settings,
  TrendingUp,
} from "lucide-react"

const navigation = [
  { icon: LayoutDashboard, label: "Overview" },
  { icon: Users, label: "Community" },
  { icon: Code2, label: "Coding Profiles" },
  { icon: Trophy, label: "Leaderboard" },
  { icon: CalendarDays, label: "Events" },
  { icon: BarChart3, label: "Analytics" },
  { icon: Settings, label: "Settings" },
]

const stats = [
  { label: "Total Students", value: "1,248", growth: "+12%" },
  { label: "Active Members", value: "986", growth: "+8%" },
  { label: "Problems Solved", value: "24.8K", growth: "+18%" },
  { label: "Active Events", value: "12", growth: "+4 events" },
]

const activity = [
  { day: "Mon", value: 35 },
  { day: "Tue", value: 65 },
  { day: "Wed", value: 48 },
  { day: "Thu", value: 78 },
  { day: "Fri", value: 62 },
  { day: "Sat", value: 90 },
  { day: "Sun", value: 100 },
]

export default function DashboardPreview() {
  return (
    <section className="relative overflow-hidden px-6 pb-24 pt-10">

      <div className="mx-auto max-w-6xl">

        <div className="mb-12 text-center">

          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-400">
            The Nexora Experience
          </p>

          <h2 className="mt-4 text-3xl font-bold text-white md:text-5xl">
            Your entire community.
            <span className="block text-indigo-400">
              One workspace.
            </span>
          </h2>

          <p className="mt-5 text-zinc-400">
            Everything you need to track, manage and grow.
          </p>

        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl shadow-indigo-500/10">

          {/* Window Header */}
          <div className="flex items-center gap-2 border-b border-zinc-800 bg-zinc-900 px-5 py-4">

            <span className="h-3 w-3 rounded-full bg-red-500" />
            <span className="h-3 w-3 rounded-full bg-yellow-500" />
            <span className="h-3 w-3 rounded-full bg-green-500" />

            <span className="ml-4 text-xs text-zinc-500">
              NEXORA / Dashboard
            </span>

          </div>

          <div className="flex">

            {/* Sidebar Preview */}
            <aside className="hidden w-56 shrink-0 border-r border-zinc-800 bg-zinc-900/40 p-5 md:block">

              <div className="mb-8 text-lg font-bold tracking-widest">
                NEXORA
              </div>

              <div className="space-y-2">

                {navigation.map((item, index) => {
                  const Icon = item.icon

                  return (
                    <div
                      key={item.label}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm ${
                        index === 0
                          ? "bg-indigo-500/15 text-indigo-400"
                          : "text-zinc-400"
                      }`}
                    >
                      <Icon size={18} />
                      {item.label}
                    </div>
                  )
                })}

              </div>
            </aside>

            {/* Dashboard Content */}
            <div className="min-w-0 flex-1 p-5 md:p-8">

              <h3 className="text-2xl font-bold text-white">
                Community Overview
              </h3>

              <p className="mt-2 text-sm text-zinc-400">
                Monitor your community's performance.
              </p>

              {/* Statistics */}
              <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
                  >
                    <p className="text-xs text-zinc-400">
                      {stat.label}
                    </p>

                    <h4 className="mt-3 text-2xl font-bold text-white">
                      {stat.value}
                    </h4>

                    <div className="mt-3 flex items-center gap-1 text-xs text-green-400">
                      <TrendingUp size={14} />
                      {stat.growth}
                    </div>
                  </div>
                ))}

              </div>

              {/* Activity Chart */}
              <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">

                <h4 className="font-semibold text-white">
                  Weekly Coding Activity
                </h4>

                <p className="mt-1 text-xs text-zinc-500">
                  Student engagement overview
                </p>

                <div className="mt-8 flex h-44 items-end gap-3 md:gap-6">

                  {activity.map((item) => (
                    <div
                      key={item.day}
                      className="flex h-full min-w-0 flex-1 flex-col justify-end"
                    >
                      <div
                        style={{ height: `${item.value}%` }}
                        className="rounded-t-md bg-linear-to-t from-indigo-700 to-indigo-400"
                      />
                    </div>
                  ))}

                </div>

                <div className="mt-3 flex gap-3 md:gap-6">

                  {activity.map((item) => (
                    <span
                      key={item.day}
                      className="flex-1 text-center text-xs text-zinc-500"
                    >
                      {item.day}
                    </span>
                  ))}

                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-zinc-500">
          Product preview · Illustrative data
        </p>

      </div>
    </section>
  )
}