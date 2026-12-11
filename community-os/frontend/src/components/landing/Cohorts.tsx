import {
  Users,
  GraduationCap,
  CalendarDays,
  ClipboardList,
  ChartNoAxesCombined,
  Trophy,
} from "lucide-react"

const cohortFeatures = [
  {
    icon: Users,
    title: "Cohort Management",
    description:
      "Create and manage structured learning communities with dedicated student batches.",
  },
  {
    icon: GraduationCap,
    title: "Mentor Collaboration",
    description:
      "Connect students with mentors for personalized guidance and continuous learning.",
  },
  {
    icon: CalendarDays,
    title: "Learning Sessions",
    description:
      "Schedule live sessions, workshops, meetings and track student attendance.",
  },
  {
    icon: ClipboardList,
    title: "Assignments & Resources",
    description:
      "Distribute assignments, share learning resources and monitor submissions.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Student Progress",
    description:
      "Track individual and cohort-level performance through meaningful analytics.",
  },
  {
    icon: Trophy,
    title: "Cohort Leaderboards",
    description:
      "Encourage healthy competition through rankings, achievements and milestones.",
  },
]

export default function Cohorts() {
  return (
    <section
      id="cohorts"
      className="scroll-mt-24 border-y border-zinc-800 bg-zinc-950 px-6 py-24"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Header */}
        <div className="mx-auto mb-16 max-w-3xl text-center">

          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-400">
            Community Operating System
          </span>

          <h2 className="mt-6 text-4xl font-bold tracking-tight text-white md:text-5xl">
            Build Communities.
            <span className="mt-2 block bg-linear-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Grow Together.
            </span>
          </h2>

          <p className="mt-5 text-lg leading-relaxed text-zinc-400">
            Everything students, mentors and community leaders
            need to collaborate, learn and grow within a
            unified digital workspace.
          </p>

        </div>

        {/* Feature Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {cohortFeatures.map((feature) => {
            const Icon = feature.icon

            return (
              <article
                key={feature.title}
                className="group rounded-2xl border border-zinc-800 bg-zinc-900/50 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/50 hover:bg-zinc-900"
              >
                <div className="mb-6 inline-flex rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-3 text-indigo-400">
                  <Icon size={25} />
                </div>

                <h3 className="mb-3 text-xl font-semibold text-white">
                  {feature.title}
                </h3>

                <p className="text-sm leading-relaxed text-zinc-400">
                  {feature.description}
                </p>
              </article>
            )
          })}

        </div>
      </div>
    </section>
  )
}