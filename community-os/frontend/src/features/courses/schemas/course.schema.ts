
import { z } from "zod"

export const courseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Course title must be at least 3 characters.")
    .max(100, "Course title cannot exceed 100 characters."),

  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters.")
    .max(1000, "Description cannot exceed 1000 characters."),

  category: z
    .string()
    .trim()
    .min(2, "Please select a valid category."),

  level: z.enum([
    "BEGINNER",
    "INTERMEDIATE",
    "ADVANCED",
  ]),

  status: z.enum([
    "DRAFT",
    "PUBLISHED",
    "ARCHIVED",
  ]),

  thumbnailUrl: z
    .union([
      z.string().trim().url("Enter a valid thumbnail URL."),
      z.literal(""),
    ])
    .optional(),

  durationHours: z
    .number()
    .int("Duration must be a whole number.")
    .min(1, "Duration must be at least 1 hour.")
    .max(2000, "Duration cannot exceed 2000 hours."),

  skills: z
    .array(
      z.string()
        .trim()
        .min(1, "Skill cannot be empty.")
    )
    .min(1, "Add at least one skill.")
    .max(20, "You can add up to 20 skills."),
})

export type CourseFormData =
  z.infer<typeof courseSchema>
