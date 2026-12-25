import { useEffect, useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"

import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock3,
  Code2,
  FileText,
  GraduationCap,
  PlayCircle,
  Trophy,
} from "lucide-react"

import { useCourseStore } from "@/stores/course.store"
import { useCourseProgressStore } from "@/stores/course-progress.store"

import type {
  CourseLesson,
  CourseModule,
} from "@/features/courses/types/course.types"

// ========================================
// Helpers
// ========================================

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`

  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60

  return remaining > 0
    ? `${hours}h ${remaining}m`
    : `${hours}h`
}

function getLessonIcon(type: CourseLesson["type"]) {
  switch (type) {
    case "VIDEO":
      return PlayCircle
    case "ARTICLE":
      return FileText
    case "CODING":
      return Code2
    case "QUIZ":
      return GraduationCap
    default:
      return BookOpen
  }
}

// ========================================
// Component
// ========================================

export default function StudentCourseLearningPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()

  const courses = useCourseStore((state) => state.courses)

  const progress = useCourseProgressStore(
    (state) => state.progress
  )

  const markLessonComplete = useCourseProgressStore(
    (state) => state.markLessonComplete
  )

  const markLessonIncomplete = useCourseProgressStore(
    (state) => state.markLessonIncomplete
  )

  const setLastAccessedLesson = useCourseProgressStore(
    (state) => state.setLastAccessedLesson
  )

  const getCourseProgress = useCourseProgressStore(
    (state) => state.getCourseProgress
  )

  const course = courses.find(
    (item) => item.id === courseId
  )

  const modules = useMemo(
    () => course?.modules ?? [],
    [course]
  )

  const lessons = useMemo(
    () =>
      modules.flatMap((module) => module.lessons),
    [modules]
  )

  const completedLessonIds =
    progress[courseId ?? ""]?.completedLessonIds ?? []

  const totalLessons = lessons.length

  const completedCount = lessons.filter(
    (lesson) =>
      completedLessonIds.includes(lesson.id)
  ).length

  const percentage = getCourseProgress(
    courseId ?? "",
    totalLessons
  )

  const [activeLessonId, setActiveLessonId] =
    useState<string | null>(null)

  const [expandedModules, setExpandedModules] =
    useState<string[]>([])

  // ========================================
  // Initial Lesson Selection
  // ========================================

  useEffect(() => {
    if (!course || lessons.length === 0) return

    const savedLessonId =
      progress[course.id]?.lastAccessedLessonId

    const savedLessonExists = lessons.some(
      (lesson) => lesson.id === savedLessonId
    )

    const initialLesson = savedLessonExists
      ? savedLessonId!
      : lessons[0].id

    setActiveLessonId(initialLesson)

    const activeModule = modules.find((module) =>
      module.lessons.some(
        (lesson) => lesson.id === initialLesson
      )
    )

    if (activeModule) {
      setExpandedModules([activeModule.id])
    }
  }, [course, lessons, modules, progress])

  // ========================================
  // Active Lesson
  // ========================================

  const activeLesson = lessons.find(
    (lesson) => lesson.id === activeLessonId
  )

  const activeModule = modules.find((module) =>
    module.lessons.some(
      (lesson) => lesson.id === activeLessonId
    )
  )

  // ========================================
  // Lesson Selection
  // ========================================

  function selectLesson(lesson: CourseLesson) {
    if (!courseId) return

    setActiveLessonId(lesson.id)

    setLastAccessedLesson(
      courseId,
      lesson.id
    )

    const module = modules.find((item) =>
      item.lessons.some(
        (itemLesson) => itemLesson.id === lesson.id
      )
    )

    if (
      module &&
      !expandedModules.includes(module.id)
    ) {
      setExpandedModules((previous) => [
        ...previous,
        module.id,
      ])
    }
  }

  // ========================================
  // Module Toggle
  // ========================================

  function toggleModule(moduleId: string) {
    setExpandedModules((previous) =>
      previous.includes(moduleId)
        ? previous.filter((id) => id !== moduleId)
        : [...previous, moduleId]
    )
  }

  // ========================================
  // Completion Toggle
  // ========================================

  function toggleCompletion() {
    if (!courseId || !activeLesson) return

    const isCompleted =
      completedLessonIds.includes(activeLesson.id)

    if (isCompleted) {
      markLessonIncomplete(
        courseId,
        activeLesson.id
      )
    } else {
      markLessonComplete(
        courseId,
        activeLesson.id
      )
    }
  }

  // ========================================
  // Previous / Next Lesson
  // ========================================

  const activeIndex = lessons.findIndex(
    (lesson) => lesson.id === activeLessonId
  )

  const previousLesson =
    activeIndex > 0
      ? lessons[activeIndex - 1]
      : null

  const nextLesson =
    activeIndex >= 0 &&
    activeIndex < lessons.length - 1
      ? lessons[activeIndex + 1]
      : null

  // ========================================
  // Loading / Not Found
  // ========================================

  if (!course) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <BookOpen
          size={48}
          className="mb-4 text-muted-foreground"
        />

        <h2 className="text-xl font-semibold">
          Course not found
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          This course may not exist or may no longer be available.
        </p>

        <button
          type="button"
          onClick={() =>
            navigate("/dev/student/learning")
          }
          className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Back to My Learning
        </button>
      </div>
    )
  }

  if (lessons.length === 0) {
    return (
      <div className="p-6">
        <button
          type="button"
          onClick={() =>
            navigate("/dev/student/learning")
          }
          className="mb-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={17} />
          Back to My Learning
        </button>

        <div className="rounded-xl border border-[var(--border)] p-10 text-center">
          <BookOpen
            size={42}
            className="mx-auto mb-4 text-muted-foreground"
          />

          <h2 className="text-lg font-semibold">
            Curriculum coming soon
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Lessons have not been added to this course yet.
          </p>
        </div>
      </div>
    )
  }

  // ========================================
  // Current Lesson UI
  // ========================================

  return (
    <div className="min-h-full space-y-6 p-4 sm:p-6">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() =>
              navigate("/dev/student/learning")
            }
            className="mb-3 flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft size={17} />
            Back to My Learning
          </button>

          <h1 className="text-2xl font-bold tracking-tight">
            {course.title}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {course.category} · {course.level}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3">
          <Trophy
            size={20}
            className="text-amber-500"
          />

          <div>
            <p className="text-xs text-muted-foreground">
              Course Progress
            </p>

            <p className="text-lg font-bold">
              {percentage}%
            </p>
          </div>
        </div>
      </div>

      {/* Progress */}

      <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">
              Your learning journey
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {completedCount} of {totalLessons} lessons completed
            </p>
          </div>

          <span className="text-sm font-semibold text-indigo-500">
            {percentage}%
          </span>
        </div>

        <div className="h-2.5 overflow-hidden rounded-full bg-[var(--muted)]">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </section>

      {/* Main Layout */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">

        {/* Lesson Content */}

        <main className="min-w-0 space-y-5">

          {/* Lesson Viewer */}

          <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">

            <div className="flex aspect-video items-center justify-center bg-slate-950 p-6 text-center text-white">
              <div className="max-w-md">
                {activeLesson?.type === "VIDEO" ? (
                  <>
                    <PlayCircle
                      size={60}
                      className="mx-auto mb-4 text-indigo-400"
                    />

                    <p className="text-lg font-semibold">
                      Video lesson
                    </p>

                    <p className="mt-2 text-sm text-slate-400">
                      {activeLesson.videoUrl
                        ? "Video resource is available."
                        : "Video URL has not been added yet."}
                    </p>
                  </>
                ) : activeLesson?.type === "CODING" ? (
                  <>
                    <Code2
                      size={56}
                      className="mx-auto mb-4 text-indigo-400"
                    />

                    <p className="text-lg font-semibold">
                      Coding Practice
                    </p>

                    <p className="mt-2 text-sm text-slate-400">
                      Coding exercises can be added to this lesson.
                    </p>
                  </>
                ) : activeLesson?.type === "QUIZ" ? (
                  <>
                    <GraduationCap
                      size={56}
                      className="mx-auto mb-4 text-indigo-400"
                    />

                    <p className="text-lg font-semibold">
                      Knowledge Assessment
                    </p>

                    <p className="mt-2 text-sm text-slate-400">
                      Quiz questions have not been configured yet.
                    </p>
                  </>
                ) : (
                  <>
                    <FileText
                      size={56}
                      className="mx-auto mb-4 text-indigo-400"
                    />

                    <p className="text-lg font-semibold">
                      Reading Lesson
                    </p>

                    <p className="mt-2 text-sm text-slate-400">
                      Article content can be added to this lesson.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-4 p-5">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{activeModule?.title}</span>
                    <ChevronRight size={13} />
                    <span>{activeLesson?.type}</span>
                  </div>

                  <h2 className="text-xl font-bold">
                    {activeLesson?.title}
                  </h2>
                </div>

                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock3 size={15} />
                  {formatDuration(
                    activeLesson?.durationMinutes ?? 0
                  )}
                </span>
              </div>

              <p className="text-sm leading-6 text-muted-foreground">
                {activeLesson?.description}
              </p>

              {/* Lesson Resources */}

              {activeLesson?.resources &&
                activeLesson.resources.length > 0 && (
                  <div className="border-t border-[var(--border)] pt-4">
                    <h3 className="mb-3 text-sm font-semibold">
                      Learning Resources
                    </h3>

                    <div className="space-y-2">
                      {activeLesson.resources.map(
                        (resource) => (
                          <a
                            key={resource.id}
                            href={resource.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 rounded-lg border border-[var(--border)] p-3 text-sm transition hover:bg-[var(--accent)]"
                          >
                            <FileText size={17} />
                            {resource.title}
                          </a>
                        )
                      )}
                    </div>
                  </div>
                )}

              {/* Completion */}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                <button
                  type="button"
                  onClick={toggleCompletion}
                  className={`
                    flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition
                    ${
                      activeLesson &&
                      completedLessonIds.includes(activeLesson.id)
                        ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
                        : "bg-indigo-600 text-white hover:bg-indigo-700"
                    }
                  `}
                >
                  <CheckCircle2 size={17} />

                  {activeLesson &&
                  completedLessonIds.includes(activeLesson.id)
                    ? "Completed · Undo"
                    : "Mark as Completed"}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!previousLesson}
                    onClick={() =>
                      previousLesson &&
                      selectLesson(previousLesson)
                    }
                    className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={!nextLesson}
                    onClick={() =>
                      nextLesson &&
                      selectLesson(nextLesson)
                    }
                    className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next Lesson
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Course Information */}

          <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h3 className="font-semibold">
              About this course
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {course.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {course.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-muted-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </main>

        {/* Curriculum Sidebar */}

        <aside className="h-fit overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] xl:sticky xl:top-6">

          <div className="border-b border-[var(--border)] p-5">
            <div className="flex items-center gap-2">
              <BookOpen
                size={19}
                className="text-indigo-500"
              />

              <h2 className="font-semibold">
                Course Curriculum
              </h2>
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
              {modules.length} modules · {totalLessons} lessons
            </p>
          </div>

          <div className="max-h-[650px] space-y-2 overflow-y-auto p-3">

            {modules.map((module: CourseModule) => {
              const isExpanded =
                expandedModules.includes(module.id)

              const moduleCompleted =
                module.lessons.filter((lesson) =>
                  completedLessonIds.includes(lesson.id)
                ).length

              return (
                <div
                  key={module.id}
                  className="overflow-hidden rounded-lg border border-[var(--border)]"
                >
                  <button
                    type="button"
                    onClick={() =>
                      toggleModule(module.id)
                    }
                    className="flex w-full items-center justify-between gap-3 p-3 text-left transition hover:bg-[var(--accent)]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        {module.order}. {module.title}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {moduleCompleted}/{module.lessons.length} completed
                      </p>
                    </div>

                    {isExpanded ? (
                      <ChevronDown
                        size={18}
                        className="shrink-0"
                      />
                    ) : (
                      <ChevronRight
                        size={18}
                        className="shrink-0"
                      />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[var(--border)] p-2">

                      {module.lessons.map((lesson) => {
                        const isActive =
                          lesson.id === activeLessonId

                        const isCompleted =
                          completedLessonIds.includes(
                            lesson.id
                          )

                        const LessonIcon =
                          getLessonIcon(lesson.type)

                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() =>
                              selectLesson(lesson)
                            }
                            className={`
                              flex w-full items-start gap-3 rounded-lg p-3 text-left transition
                              ${
                                isActive
                                  ? "bg-indigo-600/10 text-indigo-600"
                                  : "hover:bg-[var(--accent)]"
                              }
                            `}
                          >
                            <div className="mt-0.5 shrink-0">
                              {isCompleted ? (
                                <CheckCircle2
                                  size={18}
                                  className="text-emerald-500"
                                />
                              ) : isActive ? (
                                <LessonIcon size={18} />
                              ) : (
                                <Circle
                                  size={18}
                                  className="text-muted-foreground"
                                />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium leading-5">
                                {lesson.title}
                              </p>

                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                <span>{lesson.type}</span>
                                <span>·</span>
                                <span>
                                  {formatDuration(
                                    lesson.durationMinutes
                                  )}
                                </span>
                                {lesson.isPreview && (
                                  <>
                                    <span>·</span>
                                    <span className="text-emerald-600">
                                      Preview
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Completion Summary */}

          <div className="border-t border-[var(--border)] p-4">
            {percentage === 100 ? (
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
                <Trophy size={18} />
                Course completed!
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Complete all lessons to finish this course.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}