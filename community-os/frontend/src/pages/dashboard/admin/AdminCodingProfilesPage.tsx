
import { useMemo, useState } from "react"
import type { ReactNode } from "react"

import {
  Code2,
  Search,
  ExternalLink,
  Users,
  Link2,
  Unlink,
  Download,
  RefreshCw,
  Filter,
  UserRound,
} from "lucide-react"

import { useStudentStore } from "@/stores/student.store"
import { useCohortStore } from "@/stores/cohort.store"

import type {
  CodingPlatform,
} from "@/features/students/types/student.types"

type PlatformFilter = CodingPlatform | "ALL"
type ConnectionFilter = "ALL" | "CONNECTED" | "NOT_CONNECTED"

const platforms: CodingPlatform[] = [
  "GITHUB",
  "LEETCODE",
  "CODEFORCES",
  "CODECHEF",
  "HACKERRANK",
  "GEEKSFORGEEKS",
  "LINKEDIN",
]

const platformLabels: Record<CodingPlatform, string> = {
  GITHUB: "GitHub",
  LEETCODE: "LeetCode",
  CODEFORCES: "Codeforces",
  CODECHEF: "CodeChef",
  HACKERRANK: "HackerRank",
  GEEKSFORGEEKS: "GeeksforGeeks",
  LINKEDIN: "LinkedIn",
}

function formatDate(value?: string) {
  if (!value) return "Never synced"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "Invalid date"

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function exportCSV(
  rows: Array<{
    student: string
    email: string
    cohort: string
    platform: string
    username: string
    profileUrl: string
    connected: string
    lastSynced: string
  }>
) {
  const headers = [
    "Student",
    "Email",
    "Cohort",
    "Platform",
    "Username",
    "Profile URL",
    "Connection Status",
    "Last Synced",
  ]

  const escapeCSV = (value: string) =>
    `"${String(value).replace(/"/g, '""')}"`

  const csv = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) =>
      [
        row.student,
        row.email,
        row.cohort,
        row.platform,
        row.username,
        row.profileUrl,
        row.connected,
        row.lastSynced,
      ]
        .map(escapeCSV)
        .join(",")
    ),
  ].join("\n")

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  })

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")

  anchor.href = url
  anchor.download = "nexora-coding-profiles.csv"
  anchor.click()

  URL.revokeObjectURL(url)
}

export default function AdminCodingProfilesPage() {
  const students = useStudentStore((state) => state.students)
  const cohorts = useCohortStore((state) => state.cohorts)

  const [search, setSearch] = useState("")
  const [platformFilter, setPlatformFilter] =
    useState<PlatformFilter>("ALL")
  const [connectionFilter, setConnectionFilter] =
    useState<ConnectionFilter>("ALL")
  const [cohortFilter, setCohortFilter] = useState("ALL")

  const cohortMap = useMemo(
    () => new Map(cohorts.map((cohort) => [cohort.id, cohort.name])),
    [cohorts]
  )

  const activeStudents = useMemo(
    () => students.filter((student) => student.status === "ACTIVE"),
    [students]
  )

  const allProfiles = useMemo(
    () =>
      activeStudents.flatMap((student) =>
        (student.codingProfiles ?? []).map((profile) => ({
          studentId: student.id,
          studentName: student.fullName,
          email: student.email,
          cohortIds: student.cohortIds ?? [],
          profile,
        }))
      ),
    [activeStudents]
  )

  const connectedProfiles = allProfiles.filter(
    (item) => item.profile.connected
  )

  const uniqueStudentsWithProfiles = new Set(
    allProfiles.map((item) => item.studentId)
  ).size

  const filteredProfiles = useMemo(() => {
    const query = search.trim().toLowerCase()

    return allProfiles.filter((item) => {
      const matchesSearch =
        !query ||
        item.studentName.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        item.profile.username.toLowerCase().includes(query) ||
        platformLabels[item.profile.platform].toLowerCase().includes(query)

      const matchesPlatform =
        platformFilter === "ALL" ||
        item.profile.platform === platformFilter

      const matchesConnection =
        connectionFilter === "ALL" ||
        (connectionFilter === "CONNECTED" && item.profile.connected) ||
        (connectionFilter === "NOT_CONNECTED" && !item.profile.connected)

      const matchesCohort =
        cohortFilter === "ALL" ||
        item.cohortIds.includes(cohortFilter)

      return (
        matchesSearch &&
        matchesPlatform &&
        matchesConnection &&
        matchesCohort
      )
    })
  }, [
    allProfiles,
    search,
    platformFilter,
    connectionFilter,
    cohortFilter,
  ])

  const csvRows = filteredProfiles.map((item) => ({
    student: item.studentName,
    email: item.email,
    cohort: item.cohortIds
      .map((id) => cohortMap.get(id) ?? id)
      .join("; "),
    platform: platformLabels[item.profile.platform],
    username: item.profile.username,
    profileUrl: item.profile.profileUrl,
    connected: item.profile.connected ? "Connected" : "Not Connected",
    lastSynced: formatDate(item.profile.lastSyncedAt),
  }))

  const platformCounts = platforms.map((platform) => ({
    platform,
    count: allProfiles.filter(
      (item) => item.profile.platform === platform
    ).length,
  }))

  const resetFilters = () => {
    setSearch("")
    setPlatformFilter("ALL")
    setConnectionFilter("ALL")
    setCohortFilter("ALL")
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-8 pb-10">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-400">
            <Code2 size={15} />
            DEVELOPER INTELLIGENCE
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Coding Profiles
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Manage and monitor student developer profiles across coding platforms.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportCSV(csvRows)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {/* Preview Notice */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-400">
        Development preview · Profile information is loaded from existing student records.
        Live platform synchronization is not enabled yet.
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Students"
          value={activeStudents.length}
          icon={<Users size={19} />}
          color="indigo"
        />

        <StatCard
          label="Students With Profiles"
          value={uniqueStudentsWithProfiles}
          icon={<UserRound size={19} />}
          color="blue"
        />

        <StatCard
          label="Total Profiles"
          value={allProfiles.length}
          icon={<Code2 size={19} />}
          color="violet"
        />

        <StatCard
          label="Connected Profiles"
          value={connectedProfiles.length}
          icon={<Link2 size={19} />}
          color="emerald"
        />
      </div>

      {/* Platform Overview */}
      <section className="rounded-2xl border border-white/10 bg-[#121212] p-5">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white">
            Platform Overview
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            Student profiles available on each platform.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {platformCounts.map((item) => (
            <button
              type="button"
              key={item.platform}
              onClick={() =>
                setPlatformFilter(
                  platformFilter === item.platform ? "ALL" : item.platform
                )
              }
              className={`rounded-xl border p-4 text-left transition ${
                platformFilter === item.platform
                  ? "border-indigo-500/50 bg-indigo-500/10"
                  : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]"
              }`}
            >
              <p className="text-sm font-medium text-zinc-300">
                {platformLabels[item.platform]}
              </p>

              <p className="mt-3 text-2xl font-bold text-white">
                {item.count}
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Profiles
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Student Directory */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#121212]">

        <div className="border-b border-white/10 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Student Developer Directory
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Browse student profiles and their connected platforms.
              </p>
            </div>

            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-400">
              {filteredProfiles.length} profiles
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

            {/* Search */}
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search student or username..."
                className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-10 pr-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-indigo-500"
              />
            </div>

            {/* Platform */}
            <select
              value={platformFilter}
              onChange={(event) =>
                setPlatformFilter(event.target.value as PlatformFilter)
              }
              className="rounded-xl border border-white/10 bg-[#171717] px-3 py-3 text-sm text-zinc-300 outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Platforms</option>

              {platforms.map((platform) => (
                <option key={platform} value={platform}>
                  {platformLabels[platform]}
                </option>
              ))}
            </select>

            {/* Cohort */}
            <select
              value={cohortFilter}
              onChange={(event) => setCohortFilter(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#171717] px-3 py-3 text-sm text-zinc-300 outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Cohorts</option>

              {cohorts.map((cohort) => (
                <option key={cohort.id} value={cohort.id}>
                  {cohort.name}
                </option>
              ))}
            </select>

            {/* Connection */}
            <select
              value={connectionFilter}
              onChange={(event) =>
                setConnectionFilter(event.target.value as ConnectionFilter)
              }
              className="rounded-xl border border-white/10 bg-[#171717] px-3 py-3 text-sm text-zinc-300 outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Connections</option>
              <option value="CONNECTED">Connected</option>
              <option value="NOT_CONNECTED">Not Connected</option>
            </select>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 text-xs text-zinc-500 transition hover:text-white"
            >
              <RefreshCw size={13} />
              Reset filters
            </button>

            <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
              <Filter size={13} />
              Filters
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="border-b border-white/10 bg-white/[0.02]">
              <tr className="text-[11px] uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-4 font-medium">Student</th>
                <th className="px-5 py-4 font-medium">Platform</th>
                <th className="px-5 py-4 font-medium">Username</th>
                <th className="px-5 py-4 font-medium">Cohort</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Last Synced</th>
                <th className="px-5 py-4 text-right font-medium">Profile</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredProfiles.map((item, index) => (
                <tr
                  key={`${item.studentId}-${item.profile.platform}-${index}`}
                  className="transition hover:bg-white/[0.025]"
                >
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-white">
                      {item.studentName}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {item.email}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-300">
                      {platformLabels[item.profile.platform]}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-zinc-300">
                    @{item.profile.username}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1">
                      {item.cohortIds.length > 0 ? (
                        item.cohortIds.map((id) => (
                          <span
                            key={id}
                            className="rounded-md bg-indigo-500/10 px-2 py-1 text-xs text-indigo-300"
                          >
                            {cohortMap.get(id) ?? "Unknown Cohort"}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-zinc-600">
                          No cohort
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    {item.profile.connected ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-400">
                        <Link2 size={12} />
                        Connected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-500/20 bg-zinc-500/10 px-2.5 py-1 text-xs text-zinc-400">
                        <Unlink size={12} />
                        Not Connected
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-xs text-zinc-500">
                    {formatDate(item.profile.lastSyncedAt)}
                  </td>

                  <td className="px-5 py-4 text-right">
                    {item.profile.profileUrl &&
                    /^https?:\/\//i.test(item.profile.profileUrl) ? (
                      <a
                        href={item.profile.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${item.studentName}'s ${platformLabels[item.profile.platform]} profile`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white"
                      >
                        View
                        <ExternalLink size={13} />
                      </a>
                    ) : (
                      <span className="text-xs text-zinc-600">
                        No URL
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredProfiles.length === 0 && (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <Code2 size={28} className="text-zinc-500" />
              </div>

              <h3 className="text-base font-semibold text-white">
                No coding profiles found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                No profiles match your current filters. Try changing your
                search or platform selection.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-lg bg-indigo-500/10 px-4 py-2 text-sm text-indigo-400 hover:bg-indigo-500/20"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-white/10 px-5 py-4 text-xs text-zinc-500">
          Showing {filteredProfiles.length} of {allProfiles.length} coding profiles.
        </div>
      </section>

      {/* Integration Notice */}
      <section className="rounded-2xl border border-indigo-500/20 bg-indigo-500/[0.04] p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-400">
            <Code2 size={20} />
          </div>

          <div>
            <h3 className="font-semibold text-white">
              Platform Integration
            </h3>

            <p className="mt-2 text-sm leading-6 text-zinc-400">
              This module currently displays profile information saved in
              student records. Automated GitHub contributions, LeetCode
              statistics, Codeforces ratings and other platform metrics
              require separate API integrations and synchronization services.
            </p>
          </div>
        </div>
      </section>

    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string
  value: number
  icon: ReactNode
  color: "indigo" | "blue" | "violet" | "emerald"
}) {
  const colorClasses = {
    indigo: "bg-indigo-500/10 text-indigo-400",
    blue: "bg-sky-500/10 text-sky-400",
    violet: "bg-violet-500/10 text-violet-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#121212] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">{label}</p>

        <div className={`rounded-xl p-2.5 ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-5 text-3xl font-bold tracking-tight text-white">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  )
}
