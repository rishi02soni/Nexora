import { useMemo } from "react"
import { useNavigate } from "react-router-dom"

import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Layers,
  Trophy,
  Target,
  Flame,
  Award,
} from "lucide-react"

import { useCourseStore } from "@/stores/course.store"
import { useCourseProgressStore } from "@/stores/course-progress.store"

// ========================================
// Helpers
// ========================================

function formatDate(date?: string) {
  if (!date) return "Not started"

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function getProgressColor(progress: number) {
  if (progress === 100) return "bg-emerald-500"
  if (progress >= 50) return "bg-indigo-500"
  if (progress > 0) return "bg-amber-500"

  return "bg-muted-foreground/30"
}

// ========================================
// Stat Card
// ========================================

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string
  value: string | number
  subtitle: string
  icon: typeof BookOpen
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold text-foreground">
            {value}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {subtitle}
          </p>
        </div>

        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon size={23} />
        </div>
      </div>
    </div>
  )
}

// ========================================
// Progress Bar
// ========================================

function ProgressBar({
  value,
}: {
  value: number
}) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
      <div
        className={`h-full rounded-full transition-all duration-500 ${getProgressColor(value)}`}
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

// ========================================
// Course Progress Card
// ========================================

function CourseProgressCard({
  course,
  completed,
  total,
  percentage,
  lastUpdated,
  onOpen,
}: {
  course: {
    id: string
    title: string
    category: string
    level: string
  }
  completed: number
  total: number
  percentage: number
  lastUpdated?: string
  onOpen: (id: string) => void
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-primary">
            {course.category}
          </p>

          <h3 className="mt-2 font-semibold text-foreground">
            {course.title}
          </h3>

          <p className="mt-1 text-xs text-muted-foreground">
            {course.level}
          </p>
        </div>

        <span className="text-lg font-bold text-primary">
          {percentage}%
        </span>
      </div>

      <div className="mt-5">
        <ProgressBar value={percentage} />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {completed} of {total} lessons completed
        </span>

        <span>
          Updated: {formatDate(lastUpdated)}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onOpen(course.id)}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted"
      >
        {percentage > 0 ? "Continue Learning" : "Start Learning"}
        <ArrowRight size={16} />
      </button>
    </div>
  )
}

// ========================================
// Achievement Card
// ========================================

function AchievementCard({
  title,
  description,
  unlocked,
  icon: Icon,
}: {
  title: string
  description: string
  unlocked: boolean
  icon: typeof Trophy
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        unlocked
          ? "border-amber-500/30 bg-amber-500/5"
          : "border-border bg-card opacity-60"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
            unlocked
              ? "bg-amber-500/10 text-amber-500"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Icon size={21} />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">
            {title}
          </h3>

          <p className="mt-1 text-xs text-muted-foreground">
            {description}
          </p>

          <p
            className={`mt-2 text-[10px] font-semibold uppercase tracking-wider ${
              unlocked
                ? "text-amber-500"
                : "text-muted-foreground"
            }`}
          >
            {unlocked ? "Unlocked" : "Locked"}
          </p>
        </div>
      </div>
    </div>
  )
}

// ========================================
// Main Student Progress Page
// ========================================

export default function StudentProgressPage() {
  const navigate = useNavigate()

  const courses = useCourseStore(
    (state) => state.courses
  )

  const progressData = useCourseProgressStore(
    (state) => state.progress
  )

  // ========================================
  // Course-wise Progress
  // ========================================

  const courseStats = useMemo(() => {
    return courses
      .filter((course) => course.status === "PUBLISHED")
      .map((course) => {
        const lessons =
          course.modules?.flatMap(
            (module) => module.lessons
          ) ?? []

        const savedProgress =
          progressData[course.id]

        const validCompletedIds = new Set(
          lessons
            .filter((lesson) =>
              savedProgress?.completedLessonIds.includes(
                lesson.id
              )
            )
            .map((lesson) => lesson.id)
        )

        const completed = validCompletedIds.size
        const total = lessons.length

        const percentage =
          total > 0
            ? Math.round((completed / total) * 100)
            : 0

        return {
          course,
          completed,
          total,
          percentage,
          lastUpdated: savedProgress?.updatedAt,
        }
      })
  }, [courses, progressData])

  // ========================================
  // Overall Statistics
  // ========================================

  const stats = useMemo(() => {
    const totalCourses = courseStats.length

    const totalLessons = courseStats.reduce(
      (sum, item) => sum + item.total,
      0
    )

    const completedLessons = courseStats.reduce(
      (sum, item) => sum + item.completed,
      0
    )

    const completedCourses = courseStats.filter(
      (item) =>
        item.total > 0 &&
        item.percentage === 100
    ).length

    const coursesStarted = courseStats.filter(
      (item) => item.completed > 0
    ).length

    const totalLearningMinutes = courseStats.reduce(
      (sum, item) => {
        const completedIds = new Set(
          item.course.modules
            ?.flatMap((module) => module.lessons)
            .filter((lesson) =>
              progressData[item.course.id]
                ?.completedLessonIds.includes(lesson.id)
            )
            .map((lesson) => lesson.id) ?? []
        )

        const minutes =
          item.course.modules
            ?.flatMap((module) => module.lessons)
            .filter((lesson) =>
              completedIds.has(lesson.id)
            )
            .reduce(
              (total, lesson) =>
                total + lesson.durationMinutes,
              0
            ) ?? 0

        return sum + minutes
      },
      0
    )

    const overallPercentage =
      totalLessons > 0
        ? Math.round(
            (completedLessons / totalLessons) * 100
          )
        : 0

    return {
      totalCourses,
      totalLessons,
      completedLessons,
      completedCourses,
      coursesStarted,
      totalLearningMinutes,
      overallPercentage,
    }
  }, [courseStats, progressData])

  // ========================================
  // Achievements
  // ========================================

  const achievements = [
    {
      title: "First Step",
      description: "Complete your first lesson.",
      unlocked: stats.completedLessons >= 1,
      icon: GraduationCap,
    },
    {
      title: "Getting Started",
      description: "Complete 5 lessons.",
      unlocked: stats.completedLessons >= 5,
      icon: Target,
    },
    {
      title: "Learning Explorer",
      description: "Start 2 different courses.",
      unlocked: stats.coursesStarted >= 2,
      icon: Flame,
    },
    {
      title: "Course Champion",
      description: "Complete an entire course.",
      unlocked: stats.completedCourses >= 1,
      icon: Trophy,
    },
    {
      title: "Knowledge Builder",
      description: "Complete 10 lessons.",
      unlocked: stats.completedLessons >= 10,
      icon: BookOpen,
    },
    {
      title: "Learning Master",
      description: "Complete 3 courses.",
      unlocked: stats.completedCourses >= 3,
      icon: Award,
    },
  ]

  const unlockedAchievements =
    achievements.filter(
      (item) => item.unlocked
    ).length

  // ========================================
  // Recent Activity
  // ========================================

  const recentActivity = courseStats
    .filter((item) => item.lastUpdated)
    .sort(
      (a, b) =>
        new Date(b.lastUpdated!).getTime() -
        new Date(a.lastUpdated!).getTime()
    )
    .slice(0, 5)

  // ========================================
  // Navigation
  // ========================================

  function openCourse(courseId: string) {
    navigate(
      `/dev/student/learning/${courseId}`
    )
  }

  // ========================================
  // Render
  // ========================================

  return (
    <div className="space-y-7 p-4 md:p-6">

      {/* Header */}

      <section>
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <Activity size={18} />
          Student Intelligence
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
          My Progress
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Track your learning performance, course completion
          and achievements.
        </p>
      </section>

      {/* Overall Progress */}

      <section className="rounded-2xl border border-border bg-card p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Overall Learning Progress
            </p>

            <h2 className="mt-2 text-4xl font-bold text-foreground">
              {stats.overallPercentage}%
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              {stats.completedLessons} out of{" "}
              {stats.totalLessons} lessons completed
            </p>
          </div>

          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Trophy size={32} />
          </div>
        </div>

        <div className="mt-6">
          <ProgressBar
            value={stats.overallPercentage}
          />
        </div>
      </section>

      {/* Statistics */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Courses Started"
          value={stats.coursesStarted}
          subtitle={`Out of ${stats.totalCourses} published courses`}
          icon={BookOpen}
        />

        <StatCard
          title="Completed Lessons"
          value={stats.completedLessons}
          subtitle={`${stats.totalLessons} total lessons`}
          icon={CheckCircle2}
        />

        <StatCard
          title="Completed Courses"
          value={stats.completedCourses}
          subtitle="Courses finished"
          icon={GraduationCap}
        />

        <StatCard
          title="Learning Time"
          value={`${Math.floor(
            stats.totalLearningMinutes / 60
          )}h ${stats.totalLearningMinutes % 60}m`}
          subtitle="Duration of completed lessons"
          icon={Clock3}
        />
      </section>

      {/* Course-wise Progress */}

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Course-wise Progress
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Your completion status across courses.
            </p>
          </div>

          <Layers
            size={20}
            className="text-primary"
          />
        </div>

        {courseStats.length > 0 ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {courseStats.map((item) => (
              <CourseProgressCard
                key={item.course.id}
                course={item.course}
                completed={item.completed}
                total={item.total}
                percentage={item.percentage}
                lastUpdated={item.lastUpdated}
                onOpen={openCourse}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <BookOpen
              size={32}
              className="mx-auto text-muted-foreground"
            />

            <p className="mt-3 font-semibold text-foreground">
              No published courses available
            </p>
          </div>
        )}
      </section>

      {/* Achievements */}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Achievements
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Unlock milestones as you learn.
            </p>
          </div>

          <span className="rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-500">
            {unlockedAchievements}/{achievements.length} Unlocked
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {achievements.map((achievement) => (
            <AchievementCard
              key={achievement.title}
              {...achievement}
            />
          ))}
        </div>
      </section>

      {/* Recent Activity */}

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity
            size={20}
            className="text-primary"
          />

          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Recent Learning Activity
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Recently updated course progress.
            </p>
          </div>
        </div>

        {recentActivity.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            {recentActivity.map((item, index) => (
              <div
                key={item.course.id}
                className={`flex flex-wrap items-center justify-between gap-3 p-4 ${
                  index !== recentActivity.length - 1
                    ? "border-b border-border"
                    : ""
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <BookOpen size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {item.course.title}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.completed} lessons completed
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs font-semibold text-primary">
                    {item.percentage}%
                  </p>

                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {formatDate(item.lastUpdated)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <Activity
              size={30}
              className="mx-auto text-muted-foreground"
            />

            <p className="mt-3 text-sm font-medium text-foreground">
              No learning activity yet
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Complete your first lesson to see activity here.
            </p>
          </div>
        )}
      </section>

      {/* Development Notice */}

      <div className="rounded-xl border border-border bg-card p-4">
        <p className="text-xs leading-5 text-muted-foreground">
          Development preview: progress is calculated from
          completed lessons in local Zustand storage.
          Learning time represents the duration of completed
          lessons, not measured time spent watching.
          Historical activity tracking and backend
          synchronization are not yet implemented.
        </p>
      </div>
    </div>
  )
}
