
import { useMemo } from "react"

import {
  Globe,
  Link2,
  Link2Off,
  ExternalLink,
  CheckCircle2,
  Clock,
  Info,
  RefreshCw,
  Layers,
} from "lucide-react"

import type {
  CodingPlatform,
} from "@/features/students/types/student.types"

import type {
  PlatformMetrics,
} from "../types/dashboard.types"

import {
  platformConfig,
  platformOrder,
} from "../config/platform.config"

import {
  formatRelativeTime,
  getSafeExternalUrl,
} from "../services/dashboard.service"

import PlatformLogo from "./PlatformLogo"

// ========================================
// Component Types
// ========================================

interface CodingPlatformsOverviewProps {
  platforms: PlatformMetrics[]
  isPreview?: boolean
}

interface PlatformCardProps {
  platform: CodingPlatform
  metrics?: PlatformMetrics
}

// ========================================
// Individual Platform Card
// ========================================

function PlatformCard({
  platform,
  metrics,
}: PlatformCardProps) {
  const config = platformConfig[platform]

  const isConnected =
    metrics?.status === "CONNECTED"

  const profileUrl = getSafeExternalUrl(
    metrics?.profileUrl
  )

  return (
    <article className="group flex min-w-0 flex-col rounded-xl border border-zinc-800 bg-zinc-950/50 p-5 transition-colors duration-200 hover:border-zinc-700">

      {/* Platform Header */}

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">

        <PlatformLogo
          platform={platform}
          size={27}
        />

        {isConnected ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-medium text-emerald-400">

            <CheckCircle2 size={12} />

            Connected

          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/50 px-2.5 py-1 text-[10px] text-zinc-400">

            <Link2Off size={12} />

            Not connected

          </span>
        )}

      </div>

      {/* Platform Information */}

      <h3 className="text-base font-semibold text-white">
        {config.name}
      </h3>

      <p className="mt-1 text-xs leading-relaxed text-zinc-500">
        {config.description}
      </p>

      {/* Username */}

      <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">

        <p className="text-[10px] uppercase tracking-wider text-zinc-500">
          Username
        </p>

        <p className="mt-1 break-all text-sm font-medium text-zinc-300">
          {metrics?.username || "Not linked"}
        </p>

      </div>

      {/* Supported Metrics */}

      <div className="mt-4 flex-1">

        <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Planned metrics
        </p>

        <div className="space-y-2.5">

          {config.features.map((feature) => (
            <div
              key={feature}
              className="flex items-center justify-between gap-3"
            >

              <span className="text-xs text-zinc-400">
                {feature}
              </span>

              <span className="text-xs text-zinc-600">
                â€”
              </span>

            </div>
          ))}

        </div>

      </div>

      {/* Synchronization Information */}

      <div className="mt-5 flex items-center gap-2 border-t border-zinc-800 pt-4">

        <Clock
          size={13}
          className="shrink-0 text-zinc-500"
        />

        <span className="text-[11px] text-zinc-500">

          {metrics?.lastSyncedAt
            ? `Last synced ${formatRelativeTime(
                metrics.lastSyncedAt
              )}`
            : "Not synchronized yet"}

        </span>

      </div>

      {/* Platform Actions */}

      <div className="mt-4 flex gap-2">

        {isConnected && profileUrl ? (
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-indigo-500/30 hover:text-indigo-300"
          >

            <ExternalLink size={14} />

            View Profile

          </a>
        ) : (
          <button
            type="button"
            disabled
            title="Platform account management requires backend integration"
            className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-xs font-medium text-zinc-600"
          >

            <Link2 size={14} />

            Connect Profile

          </button>
        )}

        <a
          href={config.website}
          target="_blank"
          rel="noopener noreferrer"
          title={`Visit ${config.name}`}
          aria-label={`Visit ${config.name}`}
          className="inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-zinc-400 transition-colors hover:text-white"
        >

          <Globe size={15} />

        </a>

      </div>

    </article>
  )
}

// ========================================
// Main Platform Overview
// ========================================

export default function CodingPlatformsOverview({
  platforms,
  isPreview = false,
}: CodingPlatformsOverviewProps) {
  const platformMap = useMemo(
    () =>
      new Map(
        platforms.map((platform) => [
          platform.platform,
          platform,
        ])
      ),
    [platforms]
  )

  const connectedCount = platformOrder.filter(
    (platform) =>
      platformMap.get(platform)?.status ===
      "CONNECTED"
  ).length

  const totalPlatforms = platformOrder.length

  const disconnectedCount =
    totalPlatforms - connectedCount

  const connectionProgress = Math.round(
    (connectedCount / totalPlatforms) * 100
  )

  const statistics = [
    {
      title: "Supported Platforms",
      value: totalPlatforms,
      icon: Layers,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
    },

    {
      title: "Connected",
      value: connectedCount,
      icon: Link2,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },

    {
      title: "Not Connected",
      value: disconnectedCount,
      icon: Link2Off,
      color: "text-orange-400",
      background: "bg-orange-500/10",
    },
  ]

  return (
    <section
      aria-labelledby="coding-platforms-title"
      className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 md:p-6"
    >

      {/* Section Header */}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">

        <div>

          <h2
            id="coding-platforms-title"
            className="text-lg font-semibold text-white"
          >
            Coding Platforms
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Manage your unified developer identity
            across coding and professional platforms.
          </p>

        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10">

          <Globe
            size={21}
            className="text-indigo-400"
          />

        </div>

      </div>

      {/* Connection Statistics */}

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">

        {statistics.map((stat) => (
          <article
            key={stat.title}
            className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4"
          >

            <div className="flex items-center gap-3">

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.background}`}
              >

                <stat.icon
                  size={19}
                  className={stat.color}
                />

              </div>

              <div>

                <p className="text-xs text-zinc-500">
                  {stat.title}
                </p>

                <p className="mt-1 text-2xl font-bold text-white">
                  {stat.value}
                </p>

              </div>

            </div>

          </article>
        ))}

      </div>

      {/* Profile Completion Progress */}

      <div className="mb-6 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">

        <div className="mb-3 flex items-center justify-between gap-3">

          <span className="text-sm font-medium text-zinc-300">
            Platform Connection Progress
          </span>

          <span className="text-sm font-semibold text-indigo-400">
            {connectionProgress}%
          </span>

        </div>

        <div
          role="progressbar"
          aria-label="Platform connection progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={connectionProgress}
          className="h-2 overflow-hidden rounded-full bg-zinc-800"
        >

          <div
            className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-400 transition-all duration-500"
            style={{
              width: `${connectionProgress}%`,
            }}
          />

        </div>

        <p className="mt-3 text-xs text-zinc-500">
          {connectedCount} of {totalPlatforms} platforms linked
        </p>

      </div>

      {/* Integration Notice */}

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-indigo-500/15 bg-indigo-500/5 p-4">

        <Info
          size={18}
          className="mt-0.5 shrink-0 text-indigo-400"
        />

        <div className="flex-1">

          <p className="text-xs font-medium text-indigo-300">
            Platform Integration
          </p>

          <p className="mt-1 text-xs leading-relaxed text-zinc-400">

            {isPreview
              ? "Connection information is based on local development records. Live synchronization and account management require backend integration."
              : "Live platform synchronization is not available yet."}

          </p>

        </div>

      </div>

      {/* Platform Cards */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">

        {platformOrder.map((platform) => (
          <PlatformCard
            key={platform}
            platform={platform}
            metrics={platformMap.get(platform)}
          />
        ))}

      </div>

      {/* Synchronization Footer */}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-5">

        <div className="flex items-center gap-2">

          <RefreshCw
            size={14}
            className="text-zinc-500"
          />

          <p className="text-xs text-zinc-500">
            Automatic synchronization is not enabled.
          </p>

        </div>

        <button
          type="button"
          disabled
          title="Synchronization requires backend integration"
          className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs text-zinc-600"
        >

          <RefreshCw size={14} />

          Sync All Platforms

        </button>

      </div>

    </section>
  )
}
