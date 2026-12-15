
import type {
  Mentor,
  MentorFilters,
  MentorSortBy,
} from "@/features/mentors/types/mentor.types"

export const defaultMentorFilters: MentorFilters = {
  search: "",
  status: "ALL",
  mentorType: "ALL",
  level: "ALL",
  cohortId: "ALL",
  specialization: "ALL",
}

// Search and Filter Mentors
export function filterMentors(
  mentors: Mentor[],
  filters: MentorFilters
): Mentor[] {
  const search = filters.search
    .trim()
    .toLowerCase()

  return mentors.filter((mentor) => {
    const searchableText = [
      mentor.fullName,
      mentor.email,
      mentor.phone,
      mentor.company,
      mentor.designation,
      mentor.specialization,
      ...mentor.skills,
    ]
      .join(" ")
      .toLowerCase()

    const matchesSearch =
      !search ||
      searchableText.includes(search)

    const matchesStatus =
      filters.status === "ALL" ||
      mentor.status === filters.status

    const matchesType =
      filters.mentorType === "ALL" ||
      mentor.mentorType === filters.mentorType

    const matchesLevel =
      filters.level === "ALL" ||
      mentor.level === filters.level

    const matchesCohort =
      filters.cohortId === "ALL" ||
      mentor.cohortIds.includes(filters.cohortId)

    const matchesSpecialization =
      filters.specialization === "ALL" ||
      mentor.specialization ===
        filters.specialization

    return (
      matchesSearch &&
      matchesStatus &&
      matchesType &&
      matchesLevel &&
      matchesCohort &&
      matchesSpecialization
    )
  })
}

// Sort Mentors
export function sortMentors(
  mentors: Mentor[],
  sortBy: MentorSortBy
): Mentor[] {
  return [...mentors].sort((a, b) => {
    switch (sortBy) {
      case "NAME":
        return a.fullName.localeCompare(b.fullName)

      case "NEWEST":
        return (
          new Date(b.joinedAt).getTime() -
          new Date(a.joinedAt).getTime()
        )

      case "OLDEST":
        return (
          new Date(a.joinedAt).getTime() -
          new Date(b.joinedAt).getTime()
        )

      case "EXPERIENCE":
        return b.experienceYears - a.experienceYears

      case "RATING":
        return (
          b.performance.averageRating -
          a.performance.averageRating
        )

      case "SESSIONS":
        return (
          b.performance.totalSessions -
          a.performance.totalSessions
        )

      case "STUDENTS":
        return (
          b.performance.totalStudents -
          a.performance.totalStudents
        )

      default:
        return 0
    }
  })
}

// Get Mentor Initials
export function getMentorInitials(
  name: string
): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("")
}

// Format Date
export function formatMentorDate(
  date: string
): string {
  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) {
    return "Not available"
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

// Get Unique Specializations
export function getMentorSpecializations(
  mentors: Mentor[]
): string[] {
  return [
    ...new Set(
      mentors.map(
        (mentor) => mentor.specialization
      )
    ),
  ].sort((a, b) => a.localeCompare(b))
}

// Format Enum Labels
export function formatMentorLabel(
  value: string
): string {
  return value
    .toLowerCase()
    .split("_")
    .map(
      (word) =>
        word.charAt(0).toUpperCase() +
        word.slice(1)
    )
    .join(" ")
}

// Calculate Weekly Availability Hours
export function getWeeklyAvailabilityHours(
  mentor: Mentor
): number {
  const totalMinutes = mentor.availability
    .filter((slot) => slot.enabled)
    .reduce((sum, slot) => {
      const [startHour, startMinute] =
        slot.startTime.split(":").map(Number)

      const [endHour, endMinute] =
        slot.endTime.split(":").map(Number)

      const start =
        startHour * 60 + startMinute

      const end =
        endHour * 60 + endMinute

      return sum + Math.max(0, end - start)
    }, 0)

  return Number(
    (totalMinutes / 60).toFixed(2)
  )
}

// Escape CSV Values
function escapeCsv(
  value: string | number
): string {
  let text = String(value)

  // Prevent spreadsheet formula injection
  if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(text)) {
    text = "'" + text
  }

  return `"${text.replace(/"/g, '""')}"`
}

// Export Mentors to CSV
export function exportMentorsToCsv(
  mentors: Mentor[]
): void {
  const headers = [
    "Mentor ID",
    "Full Name",
    "Email",
    "Phone",
    "Company",
    "Designation",
    "Experience Years",
    "Specialization",
    "Skills",
    "Status",
    "Mentor Type",
    "Level",
    "Assigned Cohorts",
    "Total Students",
    "Total Sessions",
    "Completed Sessions",
    "Average Rating",
    "Mentoring Hours",
    "Weekly Availability Hours",
    "Joined At",
  ]

  const rows = mentors.map((mentor) => [
    mentor.id,
    mentor.fullName,
    mentor.email,
    mentor.phone,
    mentor.company,
    mentor.designation,
    mentor.experienceYears,
    mentor.specialization,
    mentor.skills.join("; "),
    mentor.status,
    mentor.mentorType,
    mentor.level,
    mentor.cohortIds.length,
    mentor.performance.totalStudents,
    mentor.performance.totalSessions,
    mentor.performance.completedSessions,
    mentor.performance.averageRating,
    mentor.performance.mentoringHours,
    getWeeklyAvailabilityHours(mentor),
    mentor.joinedAt,
  ])

  const csv = [
    headers.map(escapeCsv).join(","),
    ...rows.map(
      (row) => row.map(escapeCsv).join(",")
    ),
  ].join("\r\n")

  const blob = new Blob(
    ["\uFEFF", csv],
    {
      type: "text/csv;charset=utf-8;",
    }
  )

  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")

  link.href = url

  link.download =
    `nexora-mentors-${
      new Date().toISOString().slice(0, 10)
    }.csv`

  document.body.appendChild(link)

  link.click()

  link.remove()

  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}
