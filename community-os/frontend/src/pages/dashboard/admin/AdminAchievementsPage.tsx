
import { useMemo, useState } from "react"
import type { FormEvent, ReactNode, ElementType } from "react"

import {
  Award,
  Trophy,
  Plus,
  Search,
  Star,
  Trash2,
  Pencil,
  CheckCircle2,
  XCircle,
  Medal,
  Code,
  Brain,
  Flame,
  CalendarCheck,
  Target,
  X,
} from "lucide-react"

import {
  useAchievementStore,
  type AchievementBadge,
  type AchievementCategory,
  type AchievementRarity,
} from "@/features/achievements/stores/achievement.store"

import { useStudentStore } from "@/stores/student.store"

const categoryOptions: AchievementCategory[] = [
  "CODING",
  "ACADEMIC",
  "ATTENDANCE",
  "COMMUNITY",
  "SPECIAL",
]

const rarityOptions: AchievementRarity[] = [
  "COMMON",
  "RARE",
  "EPIC",
  "LEGENDARY",
]

const iconOptions = [
  "Award",
  "Trophy",
  "Code",
  "Brain",
  "Flame",
  "Star",
  "Target",
  "CalendarCheck",
]

const iconMap: Record<string, ElementType> = {
  Award,
  Trophy,
  Code,
  Brain,
  Flame,
  Star,
  Target,
  CalendarCheck,
}

const rarityStyles: Record<AchievementRarity, string> = {
  COMMON: "bg-slate-500/10 text-slate-500",
  RARE: "bg-blue-500/10 text-blue-500",
  EPIC: "bg-purple-500/10 text-purple-500",
  LEGENDARY: "bg-amber-500/10 text-amber-500",
}

const emptyForm = {
  name: "",
  description: "",
  category: "CODING" as AchievementCategory,
  rarity: "COMMON" as AchievementRarity,
  icon: "Award",
  points: 50,
  isActive: true,
}

export default function AdminAchievementsPage() {
  const badges = useAchievementStore((state) => state.badges)
  const awards = useAchievementStore((state) => state.awards)

  const addBadge = useAchievementStore((state) => state.addBadge)
  const updateBadge = useAchievementStore((state) => state.updateBadge)
  const deleteBadge = useAchievementStore((state) => state.deleteBadge)
  const awardBadge = useAchievementStore((state) => state.awardBadge)
  const revokeBadge = useAchievementStore((state) => state.revokeBadge)

  const students = useStudentStore((state) => state.students)

  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("ALL")
  const [rarityFilter, setRarityFilter] = useState("ALL")

  const [showBadgeForm, setShowBadgeForm] = useState(false)
  const [editingBadge, setEditingBadge] =
    useState<AchievementBadge | null>(null)

  const [form, setForm] = useState(emptyForm)

  const [showAwardForm, setShowAwardForm] = useState(false)
  const [selectedBadgeId, setSelectedBadgeId] = useState("")
  const [selectedStudentId, setSelectedStudentId] = useState("")
  const [awardNote, setAwardNote] = useState("")

  const [feedback, setFeedback] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  const activeStudents = students.filter(
    (student) => student.status === "ACTIVE"
  )

  const filteredBadges = useMemo(() => {
    return badges.filter((badge) => {
      const searchText = search.toLowerCase()

      const matchesSearch =
        badge.name.toLowerCase().includes(searchText) ||
        badge.description.toLowerCase().includes(searchText)

      const matchesCategory =
        categoryFilter === "ALL" ||
        badge.category === categoryFilter

      const matchesRarity =
        rarityFilter === "ALL" ||
        badge.rarity === rarityFilter

      return matchesSearch && matchesCategory && matchesRarity
    })
  }, [badges, search, categoryFilter, rarityFilter])

  const activeBadges = badges.filter(
    (badge) => badge.isActive
  ).length

  const totalPointsAwarded = awards.reduce((total, award) => {
    const badge = badges.find(
      (item) => item.id === award.badgeId
    )

    return total + (badge?.points ?? 0)
  }, 0)

  const showFeedback = (
    type: "success" | "error",
    message: string
  ) => {
    setFeedback({ type, message })
  }

  const openCreateForm = () => {
    setEditingBadge(null)
    setForm(emptyForm)
    setShowBadgeForm(true)
  }

  const openEditForm = (badge: AchievementBadge) => {
    setEditingBadge(badge)

    setForm({
      name: badge.name,
      description: badge.description,
      category: badge.category,
      rarity: badge.rarity,
      icon: badge.icon,
      points: badge.points,
      isActive: badge.isActive,
    })

    setShowBadgeForm(true)
  }

  const handleSaveBadge = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const result = editingBadge
      ? updateBadge(editingBadge.id, form)
      : addBadge(form)

    showFeedback(
      result.success ? "success" : "error",
      result.message
    )

    if (result.success) {
      setShowBadgeForm(false)
      setEditingBadge(null)
      setForm(emptyForm)
    }
  }

  const handleToggleBadge = (badge: AchievementBadge) => {
    const result = updateBadge(badge.id, {
      isActive: !badge.isActive,
    })

    showFeedback(
      result.success ? "success" : "error",
      result.message
    )
  }

  const handleDeleteBadge = (badge: AchievementBadge) => {
    const confirmed = window.confirm(
      `Delete the "${badge.name}" badge?`
    )

    if (!confirmed) return

    const result = deleteBadge(badge.id)

    showFeedback(
      result.success ? "success" : "error",
      result.message
    )
  }

  const openAwardForm = (badgeId?: string) => {
    setSelectedBadgeId(badgeId ?? "")
    setSelectedStudentId("")
    setAwardNote("")
    setShowAwardForm(true)
  }

  const handleAwardBadge = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const result = awardBadge(
      selectedStudentId,
      selectedBadgeId,
      "NEXORA Admin",
      awardNote.trim() || undefined
    )

    showFeedback(
      result.success ? "success" : "error",
      result.message
    )

    if (result.success) {
      setShowAwardForm(false)
      setSelectedStudentId("")
      setSelectedBadgeId("")
      setAwardNote("")
    }
  }

  const handleRevoke = (achievementId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to revoke this achievement?"
    )

    if (!confirmed) return

    const result = revokeBadge(achievementId)

    showFeedback(
      result.success ? "success" : "error",
      result.message
    )
  }

  const getStudentName = (studentId: string) => {
    return (
      students.find((student) => student.id === studentId)
        ?.fullName ?? "Unknown Student"
    )
  }

  const getBadge = (badgeId: string) => {
    return badges.find((badge) => badge.id === badgeId)
  }

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Award size={16} />
            Admin / Achievements
          </p>

          <h1 className="text-2xl font-bold md:text-3xl">
            Achievements & Badges
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Create badges, recognize student performance and manage achievements.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openAwardForm()}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-muted"
          >
            <Medal size={17} />
            Award Badge
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Plus size={17} />
            Create Badge
          </button>
        </div>
      </div>

      {/* Development Notice */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-600">
        Development Preview: Achievement records are stored locally using Zustand.
        Backend integration is not connected.
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600"
              : "border-red-500/20 bg-red-500/5 text-red-500"
          }`}
        >
          <span>{feedback.message}</span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setFeedback(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Analytics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Badges"
          value={badges.length}
          icon={<Award size={20} />}
        />

        <StatCard
          title="Active Badges"
          value={activeBadges}
          icon={<CheckCircle2 size={20} />}
        />

        <StatCard
          title="Achievements Awarded"
          value={awards.length}
          icon={<Trophy size={20} />}
        />

        <StatCard
          title="Points Awarded"
          value={totalPointsAwarded.toLocaleString()}
          icon={<Star size={20} />}
        />
      </div>

      {/* Badge Management */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-semibold">Badge Library</h2>

            <p className="text-sm text-muted-foreground">
              Manage the achievement badges available to students.
            </p>
          </div>

          <span className="text-xs text-muted-foreground">
            {filteredBadges.length} badges found
          </span>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search badges..."
              className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-11 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={rarityFilter}
            onChange={(event) => setRarityFilter(event.target.value)}
            className="h-11 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Rarities</option>
            {rarityOptions.map((rarity) => (
              <option key={rarity} value={rarity}>
                {rarity}
              </option>
            ))}
          </select>
        </div>

        {/* Badge Cards */}
        {filteredBadges.length === 0 ? (
          <EmptyState message="No badges found. Create your first badge to get started." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredBadges.map((badge) => {
              const BadgeIcon = iconMap[badge.icon] ?? Award

              const awardedCount = awards.filter(
                (award) => award.badgeId === badge.id
              ).length

              return (
                <div
                  key={badge.id}
                  className="rounded-xl border border-border bg-card p-5 transition hover:border-indigo-500/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                      <BadgeIcon size={24} />
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${rarityStyles[badge.rarity]}`}
                    >
                      {badge.rarity}
                    </span>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-semibold">{badge.name}</h3>

                    <p className="mt-1 min-h-10 text-sm text-muted-foreground">
                      {badge.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded-md bg-muted px-2 py-1">
                      {badge.category}
                    </span>

                    <span className="rounded-md bg-muted px-2 py-1">
                      {badge.points} points
                    </span>

                    <span className="rounded-md bg-muted px-2 py-1">
                      {awardedCount} awarded
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                    <span
                      className={`flex items-center gap-1.5 text-xs font-medium ${
                        badge.isActive
                          ? "text-emerald-500"
                          : "text-muted-foreground"
                      }`}
                    >
                      {badge.isActive ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <XCircle size={14} />
                      )}

                      {badge.isActive ? "Active" : "Inactive"}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Award badge"
                        disabled={!badge.isActive}
                        onClick={() => openAwardForm(badge.id)}
                        className="rounded-lg p-2 text-indigo-500 transition hover:bg-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Medal size={16} />
                      </button>

                      <button
                        type="button"
                        title="Edit badge"
                        onClick={() => openEditForm(badge)}
                        className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title={badge.isActive ? "Deactivate badge" : "Activate badge"}
                        onClick={() => handleToggleBadge(badge)}
                        className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      >
                        {badge.isActive ? (
                          <XCircle size={16} />
                        ) : (
                          <CheckCircle2 size={16} />
                        )}
                      </button>

                      <button
                        type="button"
                        title="Delete badge"
                        onClick={() => handleDeleteBadge(badge)}
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-500/10"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Award History */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Achievement History</h2>

          <p className="text-sm text-muted-foreground">
            Review badges awarded to students.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4">Achievement</th>
                  <th className="px-5 py-4">Awarded By</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {[...awards].reverse().map((award) => {
                  const badge = getBadge(award.badgeId)

                  return (
                    <tr key={award.id} className="hover:bg-muted/30">
                      <td className="px-5 py-4 font-medium">
                        {getStudentName(award.studentId)}
                      </td>

                      <td className="px-5 py-4">
                        {badge?.name ?? "Deleted Badge"}
                      </td>

                      <td className="px-5 py-4 text-muted-foreground">
                        {award.awardedBy}
                      </td>

                      <td className="px-5 py-4 text-muted-foreground">
                        {new Date(award.awardedAt).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleRevoke(award.id)}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-500/10"
                        >
                          Revoke
                        </button>
                      </td>
                    </tr>
                  )
                })}

                {awards.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-12">
                      <EmptyState message="No achievements have been awarded yet." />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Create / Edit Badge Modal */}
      {showBadgeForm && (
        <Modal
          title={editingBadge ? "Edit Badge" : "Create New Badge"}
          onClose={() => setShowBadgeForm(false)}
        >
          <form onSubmit={handleSaveBadge} className="space-y-4">
            <FormField label="Badge Name">
              <input
                required
                maxLength={60}
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="e.g. Coding Champion"
                className="form-input"
              />
            </FormField>

            <FormField label="Description">
              <textarea
                required
                maxLength={200}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                rows={3}
                placeholder="Describe what this achievement represents..."
                className="form-input"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Category">
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      category: event.target.value as AchievementCategory,
                    })
                  }
                  className="form-input"
                >
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Rarity">
                <select
                  value={form.rarity}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      rarity: event.target.value as AchievementRarity,
                    })
                  }
                  className="form-input"
                >
                  {rarityOptions.map((rarity) => (
                    <option key={rarity} value={rarity}>
                      {rarity}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Badge Icon">
                <select
                  value={form.icon}
                  onChange={(event) =>
                    setForm({ ...form, icon: event.target.value })
                  }
                  className="form-input"
                >
                  {iconOptions.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Points">
                <input
                  type="number"
                  min={0}
                  max={100000}
                  required
                  value={form.points}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      points: Number(event.target.value),
                    })
                  }
                  className="form-input"
                />
              </FormField>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm({
                    ...form,
                    isActive: event.target.checked,
                  })
                }
                className="size-4 accent-indigo-600"
              />
              Make badge active
            </label>

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setShowBadgeForm(false)}
                className="rounded-lg border border-border px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {editingBadge ? "Save Changes" : "Create Badge"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Award Student Modal */}
      {showAwardForm && (
        <Modal
          title="Award Achievement"
          onClose={() => setShowAwardForm(false)}
        >
          <form onSubmit={handleAwardBadge} className="space-y-4">
            <FormField label="Select Badge">
              <select
                required
                value={selectedBadgeId}
                onChange={(event) => setSelectedBadgeId(event.target.value)}
                className="form-input"
              >
                <option value="">Choose a badge</option>

                {badges
                  .filter((badge) => badge.isActive)
                  .map((badge) => (
                    <option key={badge.id} value={badge.id}>
                      {badge.name} ({badge.points} points)
                    </option>
                  ))}
              </select>
            </FormField>

            <FormField label="Select Student">
              <select
                required
                value={selectedStudentId}
                onChange={(event) => setSelectedStudentId(event.target.value)}
                className="form-input"
              >
                <option value="">Choose a student</option>

                {activeStudents.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.fullName} — {student.email}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Award Note (Optional)">
              <textarea
                rows={3}
                maxLength={300}
                value={awardNote}
                onChange={(event) => setAwardNote(event.target.value)}
                placeholder="Add a note about this achievement..."
                className="form-input"
              />
            </FormField>

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setShowAwardForm(false)}
                className="rounded-lg border border-border px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  !activeStudents.length ||
                  !selectedStudentId ||
                  !badges.some(
                    (badge) =>
                      badge.id === selectedBadgeId && badge.isActive
                  )
                }
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Award Achievement
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

// ========================================
// Reusable Components
// ========================================

function StatCard({
  title,
  value,
  icon,
}: {
  title: string
  value: string | number
  icon: ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>

        <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-500">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold">{value}</p>
    </div>
  )
}

function FormField({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  )
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
      <Award size={30} className="mb-3 text-muted-foreground/50" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}
