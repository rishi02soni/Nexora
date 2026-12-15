
import { useState } from "react"
import { X, UserPlus, Save, AlertCircle } from "lucide-react"

import {
  mentorSchema,
  type MentorFormData,
} from "@/features/mentors/schemas/mentor.schema"

import type {
  Mentor,
} from "@/features/mentors/types/mentor.types"

import type {
  MentorResult,
} from "@/stores/mentor.store"

interface MentorFormProps {
  open: boolean
  mentor?: Mentor
  onClose: () => void
  onSubmit: (data: MentorFormData) => MentorResult
}

const inputClass =
  "h-11 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-500"

const labelClass =
  "block space-y-2 text-sm text-zinc-400"

function createFormData(mentor?: Mentor): MentorFormData {
  if (mentor) {
    return {
      fullName: mentor.fullName,
      email: mentor.email,
      phone: mentor.phone,
      company: mentor.company,
      designation: mentor.designation,
      experienceYears: mentor.experienceYears,
      specialization: mentor.specialization,
      skills: [...mentor.skills],
      bio: mentor.bio,
      status: mentor.status,
      mentorType: mentor.mentorType,
      level: mentor.level,
      cohortIds: [...mentor.cohortIds],
      maxCohorts: mentor.maxCohorts,
      maxStudents: mentor.maxStudents,
      availability: structuredClone(mentor.availability),
      timezone: mentor.timezone,
      socialProfiles: { ...mentor.socialProfiles },
    }
  }

  return {
    fullName: "",
    email: "",
    phone: "",
    company: "",
    designation: "",
    experienceYears: 0,
    specialization: "",
    skills: [],
    bio: "",
    status: "PENDING",
    mentorType: "PART_TIME",
    level: "MID_LEVEL",
    cohortIds: [],
    maxCohorts: 3,
    maxStudents: 100,
    availability: [],
    timezone: "Asia/Kolkata",
    socialProfiles: {
      github: "",
      linkedin: "",
      portfolio: "",
    },
  }
}

function MentorFormContent({
  mentor,
  onClose,
  onSubmit,
}: Omit<MentorFormProps, "open">) {
  const [form, setForm] = useState<MentorFormData>(
    () => createFormData(mentor)
  )

  const [skillsInput, setSkillsInput] = useState(
    mentor?.skills.join(", ") ?? ""
  )

  const [error, setError] = useState("")

  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string>
  >({})

  function updateField<K extends keyof MentorFormData>(
    key: K,
    value: MentorFormData[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }))

    setFieldErrors((previous) => ({
      ...previous,
      [key]: "",
    }))

    setError("")
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError("")
    setFieldErrors({})

    const skills = skillsInput
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean)

    const result = mentorSchema.safeParse({
      ...form,
      skills,
    })

    if (!result.success) {
      const errors: Record<string, string> = {}

      result.error.issues.forEach((issue) => {
        const field = String(issue.path[0] ?? "form")

        if (!errors[field]) {
          errors[field] = issue.message
        }
      })

      setFieldErrors(errors)
      setError(
        result.error.issues[0]?.message ??
          "Please correct the highlighted fields."
      )

      return
    }

    const response = onSubmit(result.data)

    if (!response.success) {
      setError(response.message)
      return
    }

    onClose()
  }

  function fieldError(field: string) {
    return fieldErrors[field] ? (
      <span className="block text-xs text-red-400">
        {fieldErrors[field]}
      </span>
    ) : null
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="mentor-form-title"
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
      >

        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 p-6">
          <div className="flex items-center gap-4">

            <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
              <UserPlus size={24} />
            </div>

            <div>
              <h2
                id="mentor-form-title"
                className="text-xl font-semibold text-white"
              >
                {mentor ? "Edit Mentor" : "Add New Mentor"}
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Manage professional and mentoring information.
              </p>
            </div>

          </div>

          <button
            type="button"
            aria-label="Close mentor form"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >

          <div className="space-y-8 overflow-y-auto p-6">

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
              >
                <AlertCircle size={19} className="shrink-0" />
                {error}
              </div>
            )}

            {/* Personal Information */}
            <section className="space-y-4">

              <h3 className="border-b border-zinc-800 pb-3 font-semibold text-white">
                Personal Information
              </h3>

              <div className="grid gap-4 md:grid-cols-2">

                <label className={labelClass}>
                  Full Name *

                  <input
                    className={inputClass}
                    value={form.fullName}
                    placeholder="Enter full name"
                    onChange={(event) =>
                      updateField("fullName", event.target.value)
                    }
                  />

                  {fieldError("fullName")}
                </label>

                <label className={labelClass}>
                  Email Address *

                  <input
                    type="email"
                    className={inputClass}
                    value={form.email}
                    placeholder="mentor@example.com"
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                  />

                  {fieldError("email")}
                </label>

                <label className={labelClass}>
                  Phone Number

                  <input
                    type="tel"
                    className={inputClass}
                    value={form.phone}
                    placeholder="+91XXXXXXXXXX"
                    onChange={(event) =>
                      updateField("phone", event.target.value)
                    }
                  />

                  {fieldError("phone")}
                </label>

                <label className={labelClass}>
                  Timezone *

                  <input
                    className={inputClass}
                    value={form.timezone}
                    placeholder="Asia/Kolkata"
                    onChange={(event) =>
                      updateField("timezone", event.target.value)
                    }
                  />

                  {fieldError("timezone")}
                </label>

              </div>
            </section>

            {/* Professional Information */}
            <section className="space-y-4">

              <h3 className="border-b border-zinc-800 pb-3 font-semibold text-white">
                Professional Information
              </h3>

              <div className="grid gap-4 md:grid-cols-2">

                <label className={labelClass}>
                  Company *

                  <input
                    className={inputClass}
                    value={form.company}
                    placeholder="Company name"
                    onChange={(event) =>
                      updateField("company", event.target.value)
                    }
                  />

                  {fieldError("company")}
                </label>

                <label className={labelClass}>
                  Designation *

                  <input
                    className={inputClass}
                    value={form.designation}
                    placeholder="Senior Software Engineer"
                    onChange={(event) =>
                      updateField("designation", event.target.value)
                    }
                  />

                  {fieldError("designation")}
                </label>

                <label className={labelClass}>
                  Experience (Years) *

                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    className={inputClass}
                    value={Number.isNaN(form.experienceYears)
                      ? ""
                      : form.experienceYears}
                    onChange={(event) =>
                      updateField(
                        "experienceYears",
                        event.target.valueAsNumber
                      )
                    }
                  />

                  {fieldError("experienceYears")}
                </label>

                <label className={labelClass}>
                  Specialization *

                  <input
                    className={inputClass}
                    value={form.specialization}
                    placeholder="System Design"
                    onChange={(event) =>
                      updateField("specialization", event.target.value)
                    }
                  />

                  {fieldError("specialization")}
                </label>

              </div>

              <label className={labelClass}>
                Technical Skills *

                <input
                  className={inputClass}
                  value={skillsInput}
                  placeholder="Java, Spring Boot, React, PostgreSQL"
                  onChange={(event) => {
                    setSkillsInput(event.target.value)
                    setError("")
                    setFieldErrors((previous) => ({
                      ...previous,
                      skills: "",
                    }))
                  }}
                />

                <span className="block text-xs text-zinc-500">
                  Separate each skill with a comma.
                </span>

                {fieldError("skills")}
              </label>

              <div className="flex flex-wrap gap-2">
                {skillsInput
                  .split(",")
                  .map((skill) => skill.trim())
                  .filter(Boolean)
                  .map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-md border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-400"
                    >
                      {skill}
                    </span>
                  ))}
              </div>

              <label className={labelClass}>
                Professional Biography

                <textarea
                  rows={4}
                  maxLength={2000}
                  value={form.bio}
                  onChange={(event) =>
                    updateField("bio", event.target.value)
                  }
                  placeholder="Describe professional experience and mentoring interests..."
                  className="w-full resize-y rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-sm text-white outline-none focus:border-indigo-500"
                />

                <span className="block text-right text-xs text-zinc-500">
                  {form.bio.length}/2000
                </span>

                {fieldError("bio")}
              </label>

            </section>

            {/* Account Configuration */}
            <section className="space-y-4">

              <h3 className="border-b border-zinc-800 pb-3 font-semibold text-white">
                Account Configuration
              </h3>

              <div className="grid gap-4 md:grid-cols-3">

                <label className={labelClass}>
                  Account Status

                  <input
                    readOnly
                    value={form.status}
                    className={`${inputClass} cursor-not-allowed opacity-60`}
                  />

                  <span className="block text-xs text-zinc-500">
                    Use account actions to change status.
                  </span>
                </label>

                <label className={labelClass}>
                  Mentor Type *

                  <select
                    className={inputClass}
                    value={form.mentorType}
                    onChange={(event) =>
                      updateField(
                        "mentorType",
                        event.target.value as MentorFormData["mentorType"]
                      )
                    }
                  >
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="VOLUNTEER">Volunteer</option>
                    <option value="GUEST">Guest</option>
                  </select>
                </label>

                <label className={labelClass}>
                  Experience Level *

                  <select
                    className={inputClass}
                    value={form.level}
                    onChange={(event) =>
                      updateField(
                        "level",
                        event.target.value as MentorFormData["level"]
                      )
                    }
                  >
                    <option value="JUNIOR">Junior</option>
                    <option value="MID_LEVEL">Mid Level</option>
                    <option value="SENIOR">Senior</option>
                    <option value="EXPERT">Expert</option>
                  </select>
                </label>

              </div>
            </section>

            {/* Mentoring Capacity */}
            <section className="space-y-4">

              <h3 className="border-b border-zinc-800 pb-3 font-semibold text-white">
                Mentoring Capacity
              </h3>

              <div className="grid gap-4 md:grid-cols-2">

                <label className={labelClass}>
                  Maximum Cohorts *

                  <input
                    type="number"
                    min={1}
                    max={50}
                    className={inputClass}
                    value={Number.isNaN(form.maxCohorts)
                      ? ""
                      : form.maxCohorts}
                    onChange={(event) =>
                      updateField(
                        "maxCohorts",
                        event.target.valueAsNumber
                      )
                    }
                  />

                  {fieldError("maxCohorts")}
                </label>

                <label className={labelClass}>
                  Maximum Students *

                  <input
                    type="number"
                    min={1}
                    max={10000}
                    className={inputClass}
                    value={Number.isNaN(form.maxStudents)
                      ? ""
                      : form.maxStudents}
                    onChange={(event) =>
                      updateField(
                        "maxStudents",
                        event.target.valueAsNumber
                      )
                    }
                  />

                  {fieldError("maxStudents")}
                </label>

              </div>

              <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-4 text-xs leading-relaxed text-indigo-300">
                Cohort assignments are managed through the
Cohorts module. Weekly availability is managed
from the mentor profile. Maximum cohort capacity
cannot be lower than existing assignments.
              </div>

            </section>

            {/* Social Profiles */}
            <section className="space-y-4">

              <h3 className="border-b border-zinc-800 pb-3 font-semibold text-white">
                Developer & Social Profiles
              </h3>

              {([
                ["github", "GitHub", "https://github.com/username"],
                ["linkedin", "LinkedIn", "https://linkedin.com/in/username"],
                ["portfolio", "Portfolio", "https://yourportfolio.com"],
              ] as const).map(([key, label, placeholder]) => (
                <label key={key} className={labelClass}>
                  {label}

                  <input
                    type="url"
                    className={inputClass}
                    placeholder={placeholder}
                    value={form.socialProfiles[key] ?? ""}
                    onChange={(event) =>
                      updateField("socialProfiles", {
                        ...form.socialProfiles,
                        [key]: event.target.value,
                      })
                    }
                  />
                </label>
              ))}

              {fieldError("socialProfiles")}

            </section>

          </div>

          {/* Footer */}
          <div className="flex flex-wrap justify-end gap-3 border-t border-zinc-800 p-5">

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-800 px-5 py-3 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              <Save size={17} />

              {mentor ? "Save Changes" : "Create Mentor"}
            </button>

          </div>

        </form>
      </section>
    </div>
  )
}

export default function MentorForm({
  open,
  mentor,
  onClose,
  onSubmit,
}: MentorFormProps) {
  if (!open) return null

  return (
    <MentorFormContent
      key={mentor?.id ?? "new-mentor"}
      mentor={mentor}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}
