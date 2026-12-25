
import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"

import {
  Search,
  BookOpen,
  Clock,
  GraduationCap,
  Filter,
  X,
  ChevronRight,
  Layers,
} from "lucide-react"

import { useCourseStore } from "@/stores/course.store"
import { useCourseProgressStore } from "@/stores/course-progress.store"

import type {
  Course,
  CourseLevel,
} from "@/features/courses/types/course.types"

type LevelFilter = "ALL" | CourseLevel

const levelStyles: Record<CourseLevel, string> = {
  BEGINNER:
    "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  INTERMEDIATE:
    "bg-amber-500/10 text-amber-500 border-amber-500/20",
  ADVANCED:
    "bg-violet-500/10 text-violet-500 border-violet-500/20",
}

const levelLabels: Record<CourseLevel, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
}

function OverviewCard({
  title,
  value,
  icon: Icon,
}: {
  title: string
  value: number
  icon: typeof BookOpen
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-foreground">
        {value}
      </p>
    </div>
  )
}

function CourseCard({
  course,
  onView,
  progress,
}: {
  course: Course
  onView: (courseId: string) => void
  progress: number
}) {
  const moduleCount = course.modules?.length ?? 0

  const lessonCount =
    course.modules?.reduce(
      (total, module) => total + module.lessons.length,
      0
    ) ?? 0

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary/40 hover:shadow-lg">
      <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex size-20 items-center justify-center rounded-3xl border border-primary/20 bg-primary/10 text-primary transition group-hover:scale-110">
            <BookOpen size={38} />
          </div>
        )}

        <span
          className={`absolute right-4 top-4 rounded-full border px-3 py-1 text-xs font-semibold ${levelStyles[course.level]}`}
        >
          {levelLabels[course.level]}
        </span>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <p className="text-xs font-medium text-primary">
            {course.category}
          </p>

          <h3 className="mt-2 line-clamp-2 text-lg font-bold text-foreground">
            {course.title}
          </h3>

          <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
            {course.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {course.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-border bg-muted/50 px-2 py-1 text-[11px] text-muted-foreground"
            >
              {skill}
            </span>
          ))}

          {course.skills.length > 4 && (
            <span className="rounded-md border border-border bg-muted/50 px-2 py-1 text-[11px] text-muted-foreground">
              +{course.skills.length - 4} more
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <Clock size={15} className="text-primary" />
            {course.durationHours} hours
          </span>

          <span className="flex items-center gap-2">
            <Layers size={15} className="text-primary" />
            {moduleCount} modules
          </span>

          <span className="flex items-center gap-2">
            <BookOpen size={15} className="text-primary" />
            {lessonCount} lessons
          </span>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              Your Progress
            </span>
            <span className="font-semibold text-primary">
              {progress}%
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onView(course.id)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          {progress > 0 ? "Continue Learning" : "Start Learning"}
          <ChevronRight size={17} />
        </button>
      </div>
    </article>
  )
}

export default function StudentLearningPage() {
  const navigate = useNavigate()

  const courses = useCourseStore((state) => state.courses)

  const getCourseProgress = useCourseProgressStore(
    (state) => state.getCourseProgress
  )

  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("ALL")
  const [selectedLevel, setSelectedLevel] =
    useState<LevelFilter>("ALL")

  const publishedCourses = useMemo(
    () => courses.filter((course) => course.status === "PUBLISHED"),
    [courses]
  )

  const categories = useMemo(
    () =>
      Array.from(
        new Set(publishedCourses.map((course) => course.category))
      ).sort(),
    [publishedCourses]
  )

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase()

    return publishedCourses.filter((course) => {
      const matchesSearch =
        !query ||
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query) ||
        course.skills.some((skill) =>
          skill.toLowerCase().includes(query)
        )

      const matchesCategory =
        selectedCategory === "ALL" ||
        course.category === selectedCategory

      const matchesLevel =
        selectedLevel === "ALL" ||
        course.level === selectedLevel

      return matchesSearch && matchesCategory && matchesLevel
    })
  }, [
    publishedCourses,
    search,
    selectedCategory,
    selectedLevel,
  ])

  const totalHours = publishedCourses.reduce(
    (sum, course) => sum + course.durationHours,
    0
  )

  const totalCategories = categories.length

  const coursesInProgress = publishedCourses.filter((course) => {
    const totalLessons =
      course.modules?.reduce(
        (total, module) => total + module.lessons.length,
        0
      ) ?? 0

    return getCourseProgress(course.id, totalLessons) > 0
  }).length

  function openCourse(courseId: string) {
    navigate(`/dev/student/learning/${courseId}`)
  }

  function clearFilters() {
    setSearch("")
    setSelectedCategory("ALL")
    setSelectedLevel("ALL")
  }

  const hasFilters =
    search.trim() !== "" ||
    selectedCategory !== "ALL" ||
    selectedLevel !== "ALL"

  return (
    <div className="space-y-6 p-4 md:p-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            Student Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            My Learning
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Explore courses, develop new skills and continue your learning journey.
          </p>
        </div>

        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <GraduationCap size={25} />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <OverviewCard
          title="Published Courses"
          value={publishedCourses.length}
          icon={BookOpen}
        />
        <OverviewCard
          title="Available Categories"
          value={totalCategories}
          icon={Layers}
        />
        <OverviewCard
          title="Total Learning Hours"
          value={totalHours}
          icon={Clock}
        />
      </section>

      <section className="rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Your Learning Activity
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Courses where you have started completing lessons.
            </p>
          </div>

          <div className="text-right">
            <p className="text-2xl font-bold text-primary">
              {coursesInProgress}
            </p>
            <p className="text-xs text-muted-foreground">
              Courses in progress
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-4 md:p-5">
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-primary" />
          <h2 className="font-semibold text-foreground">
            Explore Courses
          </h2>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search courses or skills..."
              className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(event.target.value)
            }
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="ALL">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={selectedLevel}
            onChange={(event) =>
              setSelectedLevel(event.target.value as LevelFilter)
            }
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="ALL">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>

        {hasFilters && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-2 text-xs font-medium text-primary hover:underline"
            >
              <X size={14} />
              Clear all filters
            </button>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Available Courses
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {filteredCourses.length} of {publishedCourses.length} published courses
          </p>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <Search
              size={34}
              className="mx-auto text-muted-foreground"
            />
            <h3 className="mt-3 font-semibold text-foreground">
              No courses found
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Try changing your search or filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => {
              const totalLessons =
                course.modules?.reduce(
                  (total, module) => total + module.lessons.length,
                  0
                ) ?? 0

              const courseProgress = getCourseProgress(
                course.id,
                totalLessons
              )

              return (
                <CourseCard
                  key={course.id}
                  course={course}
                  onView={openCourse}
                  progress={courseProgress}
                />
              )
            })}
          </div>
        )}
      </section>

      <div className="rounded-xl border border-border bg-card p-4">
        <p className="text-xs leading-5 text-muted-foreground">
          Development preview: courses and learning progress currently use
          local Zustand storage. Actual video playback, enrollment APIs and
          backend synchronization are not yet connected.
        </p>
      </div>
    </div>
  )
}
