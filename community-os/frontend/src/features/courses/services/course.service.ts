
import type {
  Course,
  CourseFilters,

} from "../types/course.types"

export const defaultCourseFilters: CourseFilters = {
  search: "",
  status: "ALL",
  level: "ALL",
  category: "ALL",
}

export function filterCourses(
  courses: Course[],
  filters: CourseFilters
): Course[] {
  const search = filters.search
    .trim()
    .toLowerCase()

  return courses.filter((course) => {
    const matchesSearch =
      !search ||
      course.title.toLowerCase().includes(search) ||
      course.description.toLowerCase().includes(search) ||
      course.category.toLowerCase().includes(search) ||
      course.skills.some((skill) =>
        skill.toLowerCase().includes(search)
      )

    const matchesStatus =
      filters.status === "ALL" ||
      course.status === filters.status

    const matchesLevel =
      filters.level === "ALL" ||
      course.level === filters.level

    const matchesCategory =
      filters.category === "ALL" ||
      course.category === filters.category

    return (
      matchesSearch &&
      matchesStatus &&
      matchesLevel &&
      matchesCategory
    )
  })
}

export function sortCourses(
  courses: Course[],
  sortBy: "NEWEST" | "OLDEST" | "TITLE" | "DURATION"
): Course[] {
  const sorted = [...courses]

  switch (sortBy) {
    case "NEWEST":
      return sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )

    case "OLDEST":
      return sorted.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
      )

    case "TITLE":
      return sorted.sort((a, b) =>
        a.title.localeCompare(b.title)
      )

    case "DURATION":
      return sorted.sort(
        (a, b) =>
          a.durationHours - b.durationHours
      )

    default:
      return sorted
  }
}

export function getCourseCategories(
  courses: Course[]
): string[] {
  return Array.from(
    new Set(courses.map((course) => course.category))
  ).sort()
}

export function getCourseStatistics(
  courses: Course[]
) {
  return {
    totalCourses: courses.length,

    publishedCourses: courses.filter(
      (course) => course.status === "PUBLISHED"
    ).length,

    draftCourses: courses.filter(
      (course) => course.status === "DRAFT"
    ).length,

    archivedCourses: courses.filter(
      (course) => course.status === "ARCHIVED"
    ).length,

    totalLearningHours: courses.reduce(
      (total, course) =>
        total + course.durationHours,
      0
    ),
  }
}

export function exportCoursesToCsv(
  courses: Course[]
): void {
  if (courses.length === 0) return

  const headers = [
    "Course Title",
    "Category",
    "Level",
    "Status",
    "Duration (Hours)",
    "Skills",
    "Created At",
  ]

  const rows = courses.map((course) => [
    course.title,
    course.category,
    course.level,
    course.status,
    course.durationHours,
    course.skills.join("; "),
    course.createdAt,
  ])

  const escapeCsv = (value: unknown) => {
    const text = String(value ?? "")
    return `"${text.replace(/"/g, '""')}"`
  }

  const csv = [
    headers.map(escapeCsv).join(","),
    ...rows.map((row) =>
      row.map(escapeCsv).join(",")
    ),
  ].join("\n")

  const blob = new Blob(
    ["\uFEFF" + csv],
    {
      type: "text/csv;charset=utf-8;",
    }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")

  link.href = url
  link.download = "nexora-courses.csv"
  link.click()

  URL.revokeObjectURL(url)
}
