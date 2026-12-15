
import { useState } from "react"

import {
  Trophy,
  Award,
  Medal,
  Crown,
  Shield,
  Flame,
  Code2,
  BookOpen,
  Users,
  Target,
  Lock,
  CheckCircle2,
  Zap,
  Star,
  GitCommitHorizontal,
  GraduationCap,
  Brain,
  Globe,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"

import type {
  Achievement,
  AchievementRarity,
  AchievementCategory,
} from "../types/dashboard.types"

import {
  formatDashboardDate,
  formatCompactNumber,
} from "../services/dashboard.service"

// ========================================
// Component Types
// ========================================

interface AchievementsProps {
  achievements: Achievement[]
  isPreview?: boolean
}

type AchievementFilter =
  | "ALL"
  | "UNLOCKED"
  | "LOCKED"

type CategoryFilter =
  | "ALL"
  | AchievementCategory

interface RarityConfiguration {
  label: string
  color: string
  background: string
  border: string
  progressColor: string
}

// ========================================
// Rarity Configuration
// ========================================

const rarityConfig: Record<
  AchievementRarity,
  RarityConfiguration
> = {
  COMMON: {
    label: "Common",
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    progressColor: "bg-emerald-500",
  },

  RARE: {
    label: "Rare",
    color: "text-sky-400",
    background: "bg-sky-500/10",
    border: "border-sky-500/20",
    progressColor: "bg-sky-500",
  },

  EPIC: {
    label: "Epic",
    color: "text-violet-400",
    background: "bg-violet-500/10",
    border: "border-violet-500/20",
    progressColor: "bg-violet-500",
  },

  LEGENDARY: {
    label: "Legendary",
    color: "text-amber-400",
    background: "bg-amber-500/10",
    border: "border-amber-500/20",
    progressColor: "bg-amber-500",
  },
}

const rarityOrder: Record<AchievementRarity, number> = {
  COMMON: 1,
  RARE: 2,
  EPIC: 3,
  LEGENDARY: 4,
}

// ========================================
// Achievement Icons
// ========================================

const categoryIcons: Record<
  AchievementCategory,
  LucideIcon
> = {
  CODING: Code2,
  CONSISTENCY: Flame,
  LEARNING: BookOpen,
  COMMUNITY: Users,
  COMPETITION: Trophy,
}

const achievementIcons: Record<string, LucideIcon> = {
  trophy: Trophy,
  award: Award,
  medal: Medal,
  crown: Crown,
  shield: Shield,
  flame: Flame,
  code: Code2,
  code2: Code2,
  codexml: Code2,
  book: BookOpen,
  bookopen: BookOpen,
  users: Users,
  target: Target,
  star: Star,
  zap: Zap,
  gitcommit: GitCommitHorizontal,
  gitcommithorizontal: GitCommitHorizontal,
  graduationcap: GraduationCap,
  brain: Brain,
  globe: Globe,
}

const statusFilters: {
  value: AchievementFilter
  label: string
}[] = [
  { value: "ALL", label: "All" },
  { value: "UNLOCKED", label: "Unlocked" },
  { value: "LOCKED", label: "Locked" },
]

const categoryFilters: {
  value: CategoryFilter
  label: string
}[] = [
  { value: "ALL", label: "All Categories" },
  { value: "CODING", label: "Coding" },
  { value: "CONSISTENCY", label: "Consistency" },
  { value: "LEARNING", label: "Learning" },
  { value: "COMMUNITY", label: "Community" },
  { value: "COMPETITION", label: "Competition" },
]

// ========================================
// Utility Functions
// ========================================


function getAchievementProgress(
  achievement: Achievement
): number {
  if (achievement.unlocked) {
    return 100
  }

  if (
    !Number.isFinite(achievement.target) ||
    !Number.isFinite(achievement.progress) ||
    achievement.target <= 0
  ) {
    return 0
  }

  return Math.max(
    0,
    Math.min(
      100,
      Math.floor(
        (achievement.progress / achievement.target) * 100
      )
    )
  )
}

function getRewardPoints(
  achievement: Achievement
): number {
  return Number.isFinite(achievement.points)
    ? Math.max(0, achievement.points)
    : 0
}

function filterAchievements(
  achievements: Achievement[],
  filter: AchievementFilter,
  category: CategoryFilter
): Achievement[] {
  return achievements
    .filter((achievement) => {
      const matchesStatus =
        filter === "ALL" ||
        (filter === "UNLOCKED" && achievement.unlocked) ||
        (filter === "LOCKED" && !achievement.unlocked)

      const matchesCategory =
        category === "ALL" ||
        achievement.category === category

      return matchesStatus && matchesCategory
    })
    .sort((first, second) => {
      if (first.unlocked !== second.unlocked) {
        return first.unlocked ? -1 : 1
      }

      return (
        rarityOrder[second.rarity] -
        rarityOrder[first.rarity]
      )
    })
}

// ========================================
// Achievement Card
// ========================================

function AchievementCard({
  achievement,
}: {
  achievement: Achievement
}) {
  const config = rarityConfig[achievement.rarity]
  const iconKey = achievement.icon
  .toLowerCase()
  .replace(/[^a-z0-9]/g, "")

const Icon =
  achievementIcons[iconKey] ??
  categoryIcons[achievement.category] ??
  Award
  const progress = getAchievementProgress(achievement)

  return (
    <article
      className={`relative flex min-w-0 flex-col rounded-xl border p-4 transition-colors ${
        achievement.unlocked
          ? `${config.border} ${config.background}`
          : "border-zinc-800 bg-zinc-950/50"
      }`}
    >
      {/* Unlock Status */}

      <div className="absolute right-3 top-3">
        {achievement.unlocked ? (
          <CheckCircle2
            size={17}
            className="text-emerald-400"
            aria-label="Unlocked"
          />
        ) : (
          <Lock
            size={15}
            className="text-zinc-600"
            aria-label="Locked"
          />
        )}
      </div>

      {/* Achievement Icon */}

      <div
        className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border ${
          achievement.unlocked
            ? `${config.background} ${config.border}`
            : "border-zinc-800 bg-zinc-900"
        }`}
      >
        <Icon
          size={32}
          className={
            achievement.unlocked
              ? config.color
              : "text-zinc-600"
          }
        />
      </div>

      {/* Achievement Information */}

      <div className="flex-1 text-center">
        <span
          className={`text-[10px] font-semibold uppercase tracking-wider ${config.color}`}
        >
          {config.label}
        </span>

        <h3 className="mt-2 wrap-break-word text-sm font-semibold text-zinc-200">
          {achievement.title}
        </h3>

        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
          {achievement.description}
        </p>
      </div>

      {/* XP Reward */}

      <div className="my-4 flex items-center justify-center gap-1.5">
        <Zap
          size={14}
          className="text-amber-400"
        />

        <span className="text-xs font-semibold text-amber-400">
          {formatCompactNumber(
            getRewardPoints(achievement)
          )}{" "}
          XP
        </span>
      </div>

      {/* Progress and Unlock Information */}

      {achievement.unlocked ? (
        <div className="border-t border-zinc-800/70 pt-3 text-center">
          <p className="text-xs font-medium text-emerald-400">
            Unlocked
          </p>

          {achievement.unlockedAt && (
            <p className="mt-1 text-[10px] text-zinc-500">
              {formatDashboardDate(
                achievement.unlockedAt
              )}
            </p>
          )}
        </div>
      ) : (
        <div className="border-t border-zinc-800 pt-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] text-zinc-500">
              Progress
            </span>

            <span
              className={`text-[11px] font-medium ${config.color}`}
            >
              {progress}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={`${achievement.title} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-1.5 overflow-hidden rounded-full bg-zinc-800"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${config.progressColor}`}
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          <p className="mt-2 text-center text-[10px] text-zinc-500">
            {achievement.progress} / {achievement.target}
          </p>
        </div>
      )}
    </article>
  )
}

// ========================================
// Main Achievements Component
// ========================================

export default function Achievements({
  achievements,
  isPreview = false,
}: AchievementsProps) {
  const [filter, setFilter] =
    useState<AchievementFilter>("ALL")

  const [category, setCategory] =
    useState<CategoryFilter>("ALL")

  // Achievement Statistics

  const unlockedAchievements = achievements.filter(
    (achievement) => achievement.unlocked
  )

  const totalAchievements = achievements.length

  const unlockedCount = unlockedAchievements.length

  const lockedCount =
    totalAchievements - unlockedCount

  const completionRate =
    totalAchievements > 0
      ? Math.round(
          (unlockedCount / totalAchievements) * 100
        )
      : 0

  const earnedRewards = unlockedAchievements.reduce(
    (total, achievement) =>
      total + getRewardPoints(achievement),
    0
  )

  // Direct calculation without manual memoization

  const filteredAchievements = filterAchievements(
    achievements,
    filter,
    category
  )

  const statistics = [
    {
      label: "Unlocked",
      value: unlockedCount,
      icon: Trophy,
      color: "text-amber-400",
    },
    {
      label: "Locked",
      value: lockedCount,
      icon: Lock,
      color: "text-zinc-400",
    },
    {
      label: "Completion",
      value: `${completionRate}%`,
      icon: Target,
      color: "text-indigo-400",
    },
    {
      label: "Reward XP",
      value: formatCompactNumber(earnedRewards),
      icon: Zap,
      color: "text-violet-400",
    },
  ]

  return (
    <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6">

      {/* Section Header */}

      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Achievements
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Celebrate your milestones and unlock new rewards.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">
          <Trophy
            size={22}
            className="text-amber-400"
          />
        </div>
      </div>

      {/* Statistics Cards */}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statistics.map((stat) => (
          <article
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
          </article>
        ))}
      </div>

      {/* Overall Achievement Progress */}

      <div className="mb-6 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-zinc-300">
            Achievement Collection
          </p>

          <span className="text-xs font-semibold text-amber-400">
            {unlockedCount}/{totalAchievements}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Achievement collection progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completionRate}
          className="h-2 overflow-hidden rounded-full bg-zinc-800"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-amber-600 to-yellow-400 transition-all duration-500"
            style={{
              width: `${completionRate}%`,
            }}
          />
        </div>
      </div>

      {/* Achievement Filters */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

        <div
          role="group"
          aria-label="Achievement status"
          className="flex flex-wrap gap-2"
        >
          {statusFilters.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                filter === item.value
                  ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-300"
                  : "border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Achievement category"
          value={category}
          onChange={(event) =>
            setCategory(
              event.target.value as CategoryFilter
            )
          }
          className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 outline-none focus:border-indigo-500"
        >
          {categoryFilters.map((item) => (
            <option
              key={item.value}
              value={item.value}
            >
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {/* Achievement Grid */}

      {filteredAchievements.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredAchievements.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-zinc-700 p-10 text-center">
          <Award
            size={38}
            className="mx-auto mb-3 text-zinc-600"
          />

          <h3 className="text-sm font-semibold text-zinc-300">
            No achievements found
          </h3>

          <p className="mt-2 text-xs text-zinc-500">
            Continue learning or select another filter.
          </p>

          <button
            type="button"
            onClick={() => {
              setFilter("ALL")
              setCategory("ALL")
            }}
            className="mt-4 rounded-lg bg-indigo-500/10 px-4 py-2 text-xs font-medium text-indigo-300 transition-colors hover:bg-indigo-500/20"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Rarity Legend */}

      <div className="mt-6 flex flex-wrap justify-center gap-4 border-t border-zinc-800 pt-5">
        {Object.entries(rarityConfig).map(
          ([rarity, config]) => (
            <div
              key={rarity}
              className="flex items-center gap-1.5"
            >
              <Award
                size={14}
                className={config.color}
              />

              <span className="text-[11px] text-zinc-400">
                {config.label}
              </span>
            </div>
          )
        )}
      </div>

      {/* Development Notice */}

      {isPreview && (
        <p className="mt-4 text-[11px] leading-relaxed text-zinc-600">
          Achievement records are illustrative.
          Automatic unlocking and XP allocation
          require backend integration.
        </p>
      )}
    </section>
  )
}
