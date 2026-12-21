import type {
  CourseModule,
  CurriculumStatistics,
  Lesson,
} from "../types/curriculum.types"

/**
 * Sort modules by their configured order.
 */
export function sortModules(modules: CourseModule[]): CourseModule[] {
  return [...modules].sort((a, b) => a.order - b.order)
}

/**
 * Sort lessons by their configured order.
 */
export function sortLessons(lessons: Lesson[]): Lesson[] {
  return [...lessons].sort((a, b) => a.order - b.order)
}

/**
 * Calculate curriculum statistics for a course.
 */
export function getCurriculumStatistics(
  modules: CourseModule[],
): CurriculumStatistics {
  const lessons = modules.flatMap((module) => module.lessons)

  return {
    totalModules: modules.length,

    publishedModules: modules.filter(
      (module) => module.status === "PUBLISHED",
    ).length,

    totalLessons: lessons.length,

    publishedLessons: lessons.filter(
      (lesson) => lesson.status === "PUBLISHED",
    ).length,

    totalDurationMinutes: lessons.reduce(
      (total, lesson) => total + lesson.durationMinutes,
      0,
    ),

    totalResources: lessons.reduce(
      (total, lesson) => total + lesson.resources.length,
      0,
    ),
  }
}

/**
 * Format minutes into readable duration.
 * Examples: 45m, 2h, 2h 30m
 */
export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours === 0) return `${minutes}m`
  if (minutes === 0) return `${hours}h`

  return `${hours}h ${minutes}m`
}

/**
 * Calculate the total duration of a module.
 */
export function getModuleDuration(module: CourseModule): number {
  return module.lessons.reduce(
    (total, lesson) => total + lesson.durationMinutes,
    0,
  )
}

/**
 * Count published lessons in a module.
 */
export function getPublishedLessonCount(module: CourseModule): number {
  return module.lessons.filter(
    (lesson) => lesson.status === "PUBLISHED",
  ).length
}