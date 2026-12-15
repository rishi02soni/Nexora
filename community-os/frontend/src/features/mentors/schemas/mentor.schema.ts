
import { z } from "zod"

export const mentorStatusSchema = z.enum([
  "ACTIVE",
  "PENDING",
  "SUSPENDED",
  "INACTIVE",
])

export const mentorTypeSchema = z.enum([
  "FULL_TIME",
  "PART_TIME",
  "VOLUNTEER",
  "GUEST",
])

export const mentorLevelSchema = z.enum([
  "JUNIOR",
  "MID_LEVEL",
  "SENIOR",
  "EXPERT",
])

export const dayOfWeekSchema = z.enum([
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
])

const timeSchema = z.string().regex(
  /^([01]\d|2[0-3]):[0-5]\d$/,
  "Enter a valid time in HH:mm format."
)

const optionalHttpsUrl = z.string()
  .trim()
  .refine((value) => {
    if (!value) return true

    try {
      return new URL(value).protocol === "https:"
    } catch {
      return false
    }
  }, "Enter a valid HTTPS URL.")
  .optional()

export const mentorAvailabilitySchema = z.object({
  id: z.string().min(1),

  day: dayOfWeekSchema,

  startTime: timeSchema,

  endTime: timeSchema,

  enabled: z.boolean(),
}).refine(
  (slot) => slot.startTime < slot.endTime,
  {
    message: "End time must be after start time.",
    path: ["endTime"],
  }
)

export const mentorSocialProfilesSchema = z.object({
  github: optionalHttpsUrl,
  linkedin: optionalHttpsUrl,
  portfolio: optionalHttpsUrl,
})

export const mentorSchema = z.object({
  fullName: z.string()
    .trim()
    .min(3, "Name must contain at least 3 characters.")
    .max(100),

  email: z.string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address.")),

  phone: z.string()
    .trim()
    .regex(
      /^(?:\+?[1-9]\d{6,14})?$/,
      "Enter a valid phone number."
    ),

  company: z.string()
    .trim()
    .min(2, "Company name is required.")
    .max(150),

  designation: z.string()
    .trim()
    .min(2, "Designation is required.")
    .max(100),

  experienceYears: z.number()
    .min(0, "Experience cannot be negative.")
    .max(60),

  specialization: z.string()
    .trim()
    .min(2, "Specialization is required.")
    .max(100),

  skills: z.array(
    z.string().trim().min(1).max(50)
  )
    .min(1, "Add at least one skill.")
    .max(30)
    .refine(
      (skills) =>
        new Set(
          skills.map((skill) => skill.toLowerCase())
        ).size === skills.length,
      "Duplicate skills are not allowed."
    ),

  bio: z.string()
    .trim()
    .max(2000),

  status: mentorStatusSchema,

  mentorType: mentorTypeSchema,

  level: mentorLevelSchema,

  cohortIds: z.array(z.string().min(1))
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "Duplicate cohort assignments are not allowed."
    ),

  maxCohorts: z.number()
    .int()
    .min(1)
    .max(50),

  maxStudents: z.number()
    .int()
    .min(1)
    .max(10000),

  timezone: z.string()
    .trim()
    .min(1)
    .refine((value) => {
      try {
        new Intl.DateTimeFormat("en", {
          timeZone: value,
        })

        return true
      } catch {
        return false
      }
    }, "Invalid timezone."),

  availability: z.array(
    mentorAvailabilitySchema
  ).max(50),

  socialProfiles: mentorSocialProfilesSchema,

}).superRefine((data, context) => {
  if (data.cohortIds.length > data.maxCohorts) {
    context.addIssue({
      code: "custom",
      path: ["cohortIds"],
      message: "Maximum cohort assignment limit exceeded.",
    })
  }

  const slotIds = data.availability.map(
    (slot) => slot.id
  )

  if (new Set(slotIds).size !== slotIds.length) {
    context.addIssue({
      code: "custom",
      path: ["availability"],
      message: "Duplicate availability IDs are not allowed.",
    })
  }

  const slots = data.availability.filter(
    (slot) => slot.enabled
  )

  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const first = slots[i]
      const second = slots[j]

      const overlaps =
        first.day === second.day &&
        first.startTime < second.endTime &&
        second.startTime < first.endTime

      if (overlaps) {
        context.addIssue({
          code: "custom",
          path: ["availability"],
          message: `Overlapping availability on ${first.day}.`,
        })
      }
    }
  }
})

export type MentorFormData = z.infer<
  typeof mentorSchema
>
