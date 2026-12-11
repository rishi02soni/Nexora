import {
  Users,
  Code2,
  Trophy,
  BarChart3,
  GraduationCap,
  CalendarDays,
} from "lucide-react"

const features = [
  {
    icon: Users,
    title: "Community Management",
    description:
      "Manage students, mentors, teams and communities from a unified workspace.",
  },
  {
    icon: Code2,
    title: "Coding Activity Tracking",
    description:
      "Bring coding profiles and developer achievements together in one place.",
  },
  {
    icon: Trophy,
    title: "Competitive Leaderboards",
    description:
      "Encourage healthy competition through rankings, challenges and achievements.",
  },
  {
    icon: BarChart3,
    title: "Growth Analytics",
    description:
      "Understand student performance through meaningful insights and progress reports.",
  },
  {
    icon: GraduationCap,
    title: "Mentorship & Learning",
    description:
      "Connect students with mentors and organize structured learning programs.",
  },
  {
    icon: CalendarDays,
    title: "Events & Activities",
    description:
      "Organize workshops, hackathons, sessions and community activities.",
  },
]

export default function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-24 border-t border-white/5 px-6 py-24"
    >
      <div className="mx-auto max-w-7xl">

        <div className="mb-14 text-center">

          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-400">
            Powerful Features
          </p>

          <h2 className="mt-4 text-4xl font-bold text-white md:text-5xl">
            Everything your community needs.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-zinc-400">
            Replace fragmented tools with one connected
            ecosystem designed for student success.
          </p>

        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <article
                key={feature.title}
                className="group rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 transition duration-300 hover:border-indigo-500/50 hover:bg-zinc-900"
              >

                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                  <Icon size={24} />
                </div>

                <h3 className="text-xl font-semibold text-white">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-relaxed text-zinc-400">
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