const platforms = [
  "GitHub",
  "LeetCode",
  "Codeforces",
  "CodeChef",
  "HackerRank",
  "GeeksforGeeks",
  "LinkedIn",
]

export default function Platforms() {
  return (
    <section
      id="platform"
      className="scroll-mt-24 border-y border-white/5 bg-zinc-900/30 px-6 py-20"
    >
      <div className="mx-auto max-w-7xl text-center">

        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-400">
          Planned Integrations
        </p>

        <h2 className="mt-4 text-3xl font-bold text-white md:text-4xl">
          Your developer journey. One platform.
        </h2>

        <p className="mt-4 text-zinc-400">
          Bring your coding achievements and professional
          profiles together.
        </p>

        <div className="mt-12 flex flex-wrap justify-center gap-4">

          {platforms.map((platform) => (
            <div
              key={platform}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-7 py-5 text-lg font-semibold text-zinc-300 transition hover:border-indigo-500/50 hover:text-white"
            >
              {platform}
            </div>
          ))}

        </div>
      </div>
    </section>
  )
}