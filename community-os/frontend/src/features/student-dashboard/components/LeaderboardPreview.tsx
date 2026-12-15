
import {
  Trophy,
  Medal,
  Crown,
  Flame,
  Code2,
  TrendingUp,
  TrendingDown,
  Minus,
  Users,
  Zap,
} from "lucide-react"

import type {
  LeaderboardEntry,
} from "../types/dashboard.types"

import {
  getLeaderboardPreview,
  getDashboardInitials,
  formatCompactNumber,
} from "../services/dashboard.service"

interface LeaderboardPreviewProps {
  leaderboard: LeaderboardEntry[]
  isPreview?: boolean
}

const rankStyles: Record<number, string> = {
  1: "text-amber-400",
  2: "text-slate-300",
  3: "text-orange-400",
}

function RankChange({
  entry,
}: {
  entry: LeaderboardEntry
}) {
  if (entry.previousRank == null) {
    return (
      <span className="text-[10px] text-zinc-500">
        â€”
      </span>
    )
  }

  const difference =
    entry.previousRank - entry.rank

  if (difference > 0) {
    return (
      <span className="flex items-center gap-1 text-xs text-emerald-400">
        <TrendingUp size={13} />
        {difference}
      </span>
    )
  }

  if (difference < 0) {
    return (
      <span className="flex items-center gap-1 text-xs text-red-400">
        <TrendingDown size={13} />
        {Math.abs(difference)}
      </span>
    )
  }

  return (
    <Minus
      size={14}
      className="text-zinc-500"
    />
  )
}

function StudentAvatar({
  entry,
  large = false,
}: {
  entry: LeaderboardEntry
  large?: boolean
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-indigo-500/20 bg-indigo-500/10 font-semibold text-indigo-300 ${
        large
          ? "h-14 w-14 text-lg"
          : "h-9 w-9 text-xs"
      }`}
    >
      {getDashboardInitials(entry.fullName)}
    </div>
  )
}

export default function LeaderboardPreview({
  leaderboard,
  isPreview = false,
}: LeaderboardPreviewProps) {
  const rankedStudents = [...leaderboard].sort(
    (first, second) => first.rank - second.rank
  )

  const topStudents =
    rankedStudents.slice(0, 3)

  const visibleStudents =
    getLeaderboardPreview(rankedStudents, 5)

  const currentStudent = rankedStudents.find(
    (entry) => entry.isCurrentStudent
  )

  const podiumOrder =
    topStudents.length === 3
      ? [
          topStudents[1],
          topStudents[0],
          topStudents[2],
        ]
      : topStudents

  return (
    <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6">

      {/* Header */}

      <div className="mb-6 flex items-start justify-between gap-3">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Community Leaderboard
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Learn, compete and grow together.
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">

          <Trophy
            size={23}
            className="text-amber-400"
          />

        </div>

      </div>

      {/* Current Student Statistics */}

      <div className="mb-6 grid grid-cols-3 gap-2">

        {[
          {
            label: "Your Rank",
            value: currentStudent
              ? `#${currentStudent.rank}`
              : "â€”",
            icon: Trophy,
            color: "text-amber-400",
          },
          {
            label: "Total XP",
            value: currentStudent
              ? formatCompactNumber(
                  currentStudent.points
                )
              : "â€”",
            icon: Zap,
            color: "text-violet-400",
          },
          {
            label: "Participants",
            value: rankedStudents.length,
            icon: Users,
            color: "text-sky-400",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3"
          >

            <stat.icon
              size={18}
              className={stat.color}
            />

            <p className="mt-2 text-xl font-bold text-white">
              {stat.value}
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              {stat.label}
            </p>

          </div>
        ))}

      </div>

      {/* Empty State */}

      {rankedStudents.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-700 p-9 text-center">

          <Trophy
            size={36}
            className="mx-auto mb-3 text-zinc-600"
          />

          <h3 className="text-sm font-semibold text-zinc-300">
            No rankings available
          </h3>

          <p className="mt-2 text-xs text-zinc-500">
            Active student rankings will appear here.
          </p>

        </div>
      )}

      {/* Top Three Podium */}

      {podiumOrder.length > 0 && (
        <div className="mb-6 grid grid-cols-1 items-end gap-3 sm:grid-cols-3">

          {podiumOrder.map((entry) => (
            <article
              key={entry.studentId}
              className={`relative flex min-w-0 flex-col items-center rounded-xl border p-4 text-center ${
                entry.rank === 1
                  ? "border-amber-500/30 bg-amber-500/5 sm:pb-8 sm:pt-6"
                  : "border-zinc-800 bg-zinc-950/50"
              }`}
            >

              {entry.rank === 1 ? (
                <Crown
                  size={25}
                  className="mb-3 text-amber-400"
                />
              ) : (
                <Medal
                  size={23}
                  className={`mb-3 ${
                    rankStyles[entry.rank] ??
                    "text-zinc-400"
                  }`}
                />
              )}

              <StudentAvatar
                entry={entry}
                large
              />

              <p className={`mt-3 text-xl font-bold ${
                rankStyles[entry.rank] ??
                "text-zinc-300"
              }`}>
                #{entry.rank}
              </p>

              <h3 className="mt-1 w-full truncate text-sm font-semibold text-white">
                {entry.fullName}
              </h3>

              {entry.isCurrentStudent && (
                <span className="mt-1 rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] text-indigo-300">
                  You
                </span>
              )}

              <p className="mt-3 text-sm font-bold text-violet-400">
                {entry.points.toLocaleString("en-IN")} XP
              </p>

              <p className="mt-1 text-[11px] text-zinc-500">
                {entry.problemsSolved} problems solved
              </p>

            </article>
          ))}

        </div>
      )}

      {/* Ranking Table */}

      {visibleStudents.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-zinc-800">

          <table className="w-full min-w-125 text-left">

            <thead className="bg-zinc-950/70">

              <tr className="text-[11px] uppercase tracking-wide text-zinc-500">

                <th scope="col" className="px-4 py-3 font-medium">
                  Rank
                </th>

                <th scope="col" className="px-4 py-3 font-medium">
                  Student
                </th>

                <th scope="col" className="px-3 py-3 font-medium">
                  Solved
                </th>

                <th scope="col" className="px-3 py-3 font-medium">
                  Streak
                </th>

                <th scope="col" className="px-4 py-3 text-right font-medium">
                  XP
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-zinc-800">

              {visibleStudents.map((entry) => (
                <tr
                  key={entry.studentId}
                  className={`transition-colors ${
                    entry.isCurrentStudent
                      ? "bg-indigo-500/10"
                      : "hover:bg-zinc-800/30"
                  }`}
                >

                  <td className="px-4 py-4">

                    <div className="flex flex-col items-start gap-1">

                      <span className={`text-sm font-semibold ${
                        rankStyles[entry.rank] ??
                        "text-zinc-400"
                      }`}>
                        #{entry.rank}
                      </span>

                      <RankChange entry={entry} />

                    </div>

                  </td>

                  <td className="px-4 py-4">

                    <div className="flex items-center gap-3">

                      <StudentAvatar entry={entry} />

                      <div>

                        <p className="whitespace-nowrap text-xs font-medium text-zinc-200">
                          {entry.fullName}
                        </p>

                        {entry.isCurrentStudent && (
                          <p className="mt-1 text-[10px] text-indigo-400">
                            You
                          </p>
                        )}

                      </div>

                    </div>

                  </td>

                  <td className="px-3 py-4">

                    <div className="flex items-center gap-1.5 text-xs text-zinc-400">

                      <Code2
                        size={14}
                        className="text-sky-400"
                      />

                      {entry.problemsSolved}

                    </div>

                  </td>

                  <td className="px-3 py-4">

                    <div className="flex items-center gap-1.5 whitespace-nowrap text-xs text-zinc-400">

                      <Flame
                        size={14}
                        className="text-orange-400"
                      />

                      {entry.currentStreak}d

                    </div>

                  </td>

                  <td className="px-4 py-4 text-right">

                    <span className="whitespace-nowrap text-xs font-semibold text-violet-400">
                      {entry.points.toLocaleString("en-IN")}
                    </span>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

      {/* Footer */}

      <div className="mt-5 border-t border-zinc-800 pt-4">

        <p className="text-xs leading-relaxed text-zinc-500">
          Rankings are based on total points,
          problems solved and current coding streak.
        </p>

        {isPreview && (
          <p className="mt-2 text-[11px] text-amber-400/70">
            Development leaderboard using local student records.
          </p>
        )}

      </div>

    </section>
  )
}
