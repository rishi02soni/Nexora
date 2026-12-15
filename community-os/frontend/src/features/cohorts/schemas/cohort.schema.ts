
import { z } from "zod"

export const cohortSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Name must contain at least 3 characters")
      .max(100, "Name cannot exceed 100 characters"),

    description: z
      .string()
      .trim()
      .min(10, "Please provide a detailed description")
      .max(1000, "Description cannot exceed 1000 characters"),

    category: z
      .string()
      .trim()
      .min(1, "Please select a category"),

    level: z.enum([
      "BEGINNER",
      "INTERMEDIATE",
      "ADVANCED",
    ]),

    status: z.enum([
      "UPCOMING",
      "ACTIVE",
      "COMPLETED",
      "ARCHIVED",
    ]),

    startDate: z.iso.date(),

    endDate: z.iso.date(),

    capacity: z
      .number()
      .int()
      .min(1, "Capacity must be at least 1")
      .max(10000, "Capacity cannot exceed 10000"),

    mentorIds: z.array(z.string()),
  })
  .refine(
    (data) => data.endDate >= data.startDate,
    {
      message: "End date cannot be before start date",
      path: ["endDate"],
    }
  )

export type CohortFormData = z.infer<
  typeof cohortSchema
>
