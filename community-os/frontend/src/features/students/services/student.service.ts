
import type {
  Student,
  StudentFilters,
  StudentSortBy,
} from "../types/student.types"

// Default Filters
export const defaultStudentFilters: StudentFilters = {
  search: "",
  status: "ALL",
  cohortId: "ALL",
  graduationYear: "ALL",
}

// Filter Students
export function filterStudents(
  students: Student[],
  filters: StudentFilters
): Student[] {
  const search = filters.search.trim().toLowerCase()

  return students.filter((student) => {
    const matchesSearch =
      student.fullName.toLowerCase().includes(search) ||
      student.email.toLowerCase().includes(search) ||
      student.college.toLowerCase().includes(search) ||
      student.department.toLowerCase().includes(search) ||
      student.phone.includes(search)

    const matchesStatus =
      filters.status === "ALL" ||
      student.status === filters.status

    const matchesCohort =
      filters.cohortId === "ALL" ||
      student.cohortIds.includes(filters.cohortId)

    const matchesGraduationYear =
      filters.graduationYear === "ALL" ||
      student.graduationYear === filters.graduationYear

    return (
      matchesSearch &&
      matchesStatus &&
      matchesCohort &&
      matchesGraduationYear
    )
  })
}

// Sort Students
export function sortStudents(
  students: Student[],
  sortBy: StudentSortBy
): Student[] {
  const sorted = [...students]

  switch (sortBy) {
    case "NAME":
      return sorted.sort((a, b) =>
        a.fullName.localeCompare(b.fullName)
      )

    case "NEWEST":
      return sorted.sort(
        (a, b) =>
          new Date(b.joinedAt).getTime() -
          new Date(a.joinedAt).getTime()
      )

    case "OLDEST":
      return sorted.sort(
        (a, b) =>
          new Date(a.joinedAt).getTime() -
          new Date(b.joinedAt).getTime()
      )

    case "PROGRESS":
      return sorted.sort(
        (a, b) =>
          b.performance.courseProgress -
          a.performance.courseProgress
      )

    case "POINTS":
      return sorted.sort(
        (a, b) =>
          b.performance.totalPoints -
          a.performance.totalPoints
      )

    default:
      return sorted
  }
}

// Get Student Initials
export function getStudentInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("")
}

// Format Date
export function formatStudentDate(date: string): string {
  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) {
    return "N/A"
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed)
}

// Graduation Year Options
export function getGraduationYears(
  students: Student[]
): number[] {
  return [
    ...new Set(
      students.map((student) => student.graduationYear)
    ),
  ].sort((a, b) => a - b)
}

// Prevent CSV Formula Injection
function escapeCsv(value: string | number): string {
  let text = String(value)

  if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(text)) {
    text = `'${text}`
  }

  return `"${text.replace(/"/g, '""')}"`
}

// Export Students to CSV
export function exportStudentsToCsv(
  students: Student[]
): void {
  const headers = [
    "Student ID",
    "Full Name",
    "Email",
    "Phone",
    "College",
    "Department",
    "Graduation Year",
    "Status",
    "Problems Solved",
    "Course Progress",
    "Attendance",
    "Total Points",
    "Joined At",
  ]

  const rows = students.map((student) => [
    student.id,
    student.fullName,
    student.email,
    student.phone,
    student.college,
    student.department,
    student.graduationYear,
    student.status,
    student.performance.problemsSolved,
    student.performance.courseProgress,
    student.performance.attendancePercentage,
    student.performance.totalPoints,
    student.joinedAt,
  ])

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n")

  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  })

  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")

  link.href = url
  link.download = `nexora-students-${
    new Date().toISOString().split("T")[0]
  }.csv`

  document.body.appendChild(link)

  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
