
import { create } from "zustand"
import { persist } from "zustand/middleware"

export type AchievementCategory =
  | "CODING"
  | "ACADEMIC"
  | "ATTENDANCE"
  | "COMMUNITY"
  | "SPECIAL"

export type AchievementRarity =
  | "COMMON"
  | "RARE"
  | "EPIC"
  | "LEGENDARY"

export interface AchievementBadge {
  id: string
  name: string
  description: string
  category: AchievementCategory
  rarity: AchievementRarity
  icon: string
  points: number
  isActive: boolean
  createdAt: string
}

export interface StudentAchievement {
  id: string
  studentId: string
  badgeId: string
  awardedBy: string
  awardedAt: string
  note?: string
}

export type AchievementResult =
  | { success: true; message: string }
  | { success: false; message: string }

interface AchievementState {
  badges: AchievementBadge[]
  awards: StudentAchievement[]

  addBadge: (
    badge: Omit<AchievementBadge, "id" | "createdAt">
  ) => AchievementResult

  updateBadge: (
    id: string,
    updates: Partial<Omit<AchievementBadge, "id" | "createdAt">>
  ) => AchievementResult

  deleteBadge: (id: string) => AchievementResult
  awardBadge: (
    studentId: string,
    badgeId: string,
    awardedBy: string,
    note?: string
  ) => AchievementResult
  revokeBadge: (awardId: string) => AchievementResult

  getStudentAchievements: (studentId: string) => StudentAchievement[]
  getBadgeById: (badgeId: string) => AchievementBadge | undefined
  resetAchievements: () => void
}

const initialBadges: AchievementBadge[] = [
  {
    id: "badge-first-code",
    name: "First Code",
    description: "Completed the first coding problem.",
    category: "CODING",
    rarity: "COMMON",
    icon: "Code",
    points: 50,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "badge-problem-solver",
    name: "Problem Solver",
    description: "Solved 100 coding problems.",
    category: "CODING",
    rarity: "RARE",
    icon: "Trophy",
    points: 150,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "badge-streak-master",
    name: "Streak Master",
    description: "Maintained a consistent coding streak.",
    category: "CODING",
    rarity: "EPIC",
    icon: "Flame",
    points: 200,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "badge-perfect-attendance",
    name: "Perfect Attendance",
    description: "Maintained 100% attendance.",
    category: "ATTENDANCE",
    rarity: "RARE",
    icon: "CalendarCheck",
    points: 150,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "badge-top-performer",
    name: "Top Performer",
    description: "Achieved outstanding overall performance.",
    category: "ACADEMIC",
    rarity: "LEGENDARY",
    icon: "Award",
    points: 300,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "badge-community-star",
    name: "Community Star",
    description: "Made a valuable contribution to the community.",
    category: "COMMUNITY",
    rarity: "RARE",
    icon: "Star",
    points: 100,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
]

const isDevelopment = import.meta.env.DEV

export const useAchievementStore = create<AchievementState>()(
  persist(
    (set, get) => ({
      badges: initialBadges,
      awards: [],

      addBadge: (badge) => {
        if (!isDevelopment) {
          return { success: false, message: "Development mode only." }
        }

        if (!badge.name.trim()) {
          return { success: false, message: "Badge name is required." }
        }

        if (!Number.isFinite(badge.points) || badge.points < 0) {
          return { success: false, message: "Points must be a valid non-negative number." }
        }

        const newBadge: AchievementBadge = {
          ...badge,
          id: `badge-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: badge.name.trim(),
          createdAt: new Date().toISOString(),
        }

        set((state) => ({
          badges: [...state.badges, newBadge],
        }))

        return { success: true, message: "Badge created successfully." }
      },

      updateBadge: (id, updates) => {
        if (!isDevelopment) {
          return { success: false, message: "Development mode only." }
        }

        const existing = get().badges.find((badge) => badge.id === id)

        if (!existing) {
          return { success: false, message: "Badge not found." }
        }

        if (updates.name !== undefined && !updates.name.trim()) {
          return { success: false, message: "Badge name is required." }
        }

        if (
          updates.points !== undefined &&
          (!Number.isFinite(updates.points) || updates.points < 0)
        ) {
          return { success: false, message: "Points must be a valid non-negative number." }
        }

        set((state) => ({
          badges: state.badges.map((badge) =>
            badge.id === id
              ? {
                  ...badge,
                  ...updates,
                  name: updates.name?.trim() ?? badge.name,
                }
              : badge
          ),
        }))

        return { success: true, message: "Badge updated successfully." }
      },

      deleteBadge: (id) => {
        if (!isDevelopment) {
          return { success: false, message: "Development mode only." }
        }

        const exists = get().badges.some((badge) => badge.id === id)

        if (!exists) {
          return { success: false, message: "Badge not found." }
        }

        const hasAwards = get().awards.some((award) => award.badgeId === id)

        if (hasAwards) {
          return {
            success: false,
            message: "This badge has awards. Revoke them before deleting it.",
          }
        }

        set((state) => ({
          badges: state.badges.filter((badge) => badge.id !== id),
        }))

        return { success: true, message: "Badge deleted successfully." }
      },

      awardBadge: (studentId, badgeId, awardedBy, note) => {
        if (!isDevelopment) {
          return { success: false, message: "Development mode only." }
        }

        if (!studentId.trim() || !awardedBy.trim()) {
          return {
            success: false,
            message: "Student and awarding authority are required.",
          }
        }

        const badge = get().badges.find(
          (item) => item.id === badgeId && item.isActive
        )

        if (!badge) {
          return { success: false, message: "Active badge not found." }
        }

        const alreadyAwarded = get().awards.some(
          (award) =>
            award.studentId === studentId && award.badgeId === badgeId
        )

        if (alreadyAwarded) {
          return {
            success: false,
            message: "This student already has this badge.",
          }
        }

        const newAward: StudentAchievement = {
          id: `award-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          studentId,
          badgeId,
          awardedBy,
          awardedAt: new Date().toISOString(),
          note,
        }

        set((state) => ({
          awards: [...state.awards, newAward],
        }))

        return { success: true, message: "Badge awarded successfully." }
      },

      revokeBadge: (awardId) => {
        if (!isDevelopment) {
          return { success: false, message: "Development mode only." }
        }

        const exists = get().awards.some((award) => award.id === awardId)

        if (!exists) {
          return { success: false, message: "Award not found." }
        }

        set((state) => ({
          awards: state.awards.filter((award) => award.id !== awardId),
        }))

        return { success: true, message: "Badge revoked successfully." }
      },

      getStudentAchievements: (studentId) =>
        get().awards.filter((award) => award.studentId === studentId),

      getBadgeById: (badgeId) =>
        get().badges.find((badge) => badge.id === badgeId),

      resetAchievements: () => {
        if (!isDevelopment) return

        set({
          badges: initialBadges,
          awards: [],
        })
      },
    }),
    {
      name: "nexora-achievements-v1",
    }
  )
)
