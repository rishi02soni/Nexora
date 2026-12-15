
import { z } from "zod"

export const studentStatusSchema = z.enum([
  "ACTIVE",
  "PENDING",
  "SUSPENDED",
  "INACTIVE",
])

export const studentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Full name must contain at least 3 characters")
    .max(100, "Full name is too long"),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Please enter a valid email address")),

  phone: z
    .string()
    .trim()
    .regex(
      /^(?:\+?[1-9]\d{6,14})?$/,
      "Please enter a valid phone number"
    ),

  college: z
    .string()
    .trim()
    .min(2, "College name is required")
    .max(150, "College name is too long"),

  department: z
    .string()
    .trim()
    .min(2, "Department is required")
    .max(100, "Department name is too long"),

  graduationYear: z
    .number()
    .int("Graduation year must be a whole number")
    .min(2000, "Invalid graduation year")
    .max(
      new Date().getFullYear() + 10,
      "Invalid graduation year"
    ),

  status: studentStatusSchema,

  cohortIds: z
    .array(z.string().min(1))
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "Duplicate cohorts are not allowed"
    ),
})

export type StudentFormData = z.infer<typeof studentSchema>
