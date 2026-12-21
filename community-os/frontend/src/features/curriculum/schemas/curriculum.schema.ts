
import { z } from "zod"

// ========================================
// Enums
// ========================================

export const moduleStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
])

export const lessonStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
])

export const lessonTypeSchema = z.enum([
  "VIDEO",
  "ARTICLE",
  "DOCUMENT",
  "QUIZ",
  "EXTERNAL_LINK",
])

export const resourceTypeSchema = z.enum([
  "PDF",
  "DOCUMENT",
  "LINK",
  "CODE",
  "OTHER",
])

// ========================================
// Module Validation
// ========================================

export const createModuleSchema = z.object({
  courseId: z.string().min(1, "Course is required."),

  title: z
    .string()
    .trim()
    .min(3, "Module title must contain at least 3 characters.")
    .max(100, "Module title cannot exceed 100 characters."),

  description: z
    .string()
    .trim()
    .min(10, "Module description must contain at least 10 characters.")
    .max(500, "Module description cannot exceed 500 characters."),

  status: moduleStatusSchema,

  order: z
    .number()
    .int()
    .min(1, "Module order must be at least 1."),
})

export const updateModuleSchema =
  createModuleSchema
    .omit({ courseId: true })
    .partial()

// ========================================
// Lesson Base Schema
// ========================================

const lessonBaseSchema = z.object({
  moduleId: z.string().min(1, "Module is required."),

  title: z
    .string()
    .trim()
    .min(3, "Lesson title must contain at least 3 characters.")
    .max(120, "Lesson title cannot exceed 120 characters."),

  description: z
    .string()
    .trim()
    .min(10, "Lesson description must contain at least 10 characters.")
    .max(1000, "Lesson description cannot exceed 1000 characters."),

  type: lessonTypeSchema,

  status: lessonStatusSchema,

  durationMinutes: z
    .number()
    .int()
    .min(1, "Duration must be at least 1 minute.")
    .max(1440, "Duration cannot exceed 24 hours."),

  videoUrl: z
    .union([
      z.string().url("Enter a valid video URL."),
      z.literal(""),
    ])
    .optional(),

  content: z
    .string()
    .max(20000, "Lesson content is too long.")
    .optional(),

  order: z
    .number()
    .int()
    .min(1, "Lesson order must be at least 1."),

  isPreview: z.boolean(),
})

// ========================================
// Shared Lesson Validation
// ========================================

const validateLesson = (
  data: {
    type?: z.infer<typeof lessonTypeSchema>
    videoUrl?: string
    content?: string
  },
  context: z.RefinementCtx,
) => {
  if (data.type === "VIDEO" && !data.videoUrl?.trim()) {
    context.addIssue({
      code: "custom",
      path: ["videoUrl"],
      message: "Video URL is required for video lessons.",
    })
  }

  if (
    (data.type === "ARTICLE" || data.type === "DOCUMENT") &&
    !data.content?.trim()
  ) {
    context.addIssue({
      code: "custom",
      path: ["content"],
      message: "Lesson content is required.",
    })
  }
}

// ========================================
// Create Lesson Schema
// ========================================

export const createLessonSchema =
  lessonBaseSchema.superRefine(validateLesson)

// ========================================
// Update Lesson Schema
// ========================================

export const updateLessonSchema =
  lessonBaseSchema
    .omit({ moduleId: true })
    .partial()
    .superRefine(validateLesson)

// ========================================
// Learning Resource Validation
// ========================================

export const createResourceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Resource title must contain at least 2 characters.")
    .max(100, "Resource title cannot exceed 100 characters."),

  type: resourceTypeSchema,

  url: z
    .string()
    .trim()
    .url("Enter a valid resource URL."),

  description: z
    .string()
    .max(500, "Resource description cannot exceed 500 characters.")
    .optional(),
})

// ========================================
// Export Inferred Types
// ========================================

export type CurriculumModuleFormData =
  z.infer<typeof createModuleSchema>

export type CurriculumLessonFormData =
  z.infer<typeof createLessonSchema>

export type CurriculumResourceFormData =
  z.infer<typeof createResourceSchema>
