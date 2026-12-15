
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  UserPlus,
  UserRound,
  Save,
  X,
  AlertCircle,
} from "lucide-react"

import {
  studentSchema,
  type StudentFormData,
} from "../schemas/student.schema"

import type { Student } from "../types/student.types"
import type { StudentResult } from "@/stores/student.store"

interface CohortOption {
  id: string
  name: string
}

interface StudentFormProps {
  open: boolean
  student?: Student
  cohorts: CohortOption[]
  onClose: () => void
  onSubmit: (data: StudentFormData) => StudentResult
}

const inputClass =
  "h-11 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-500"

const labelClass =
  "mb-2 block text-sm font-medium text-zinc-300"

const errorClass =
  "mt-1 text-xs text-red-400"

export default function StudentForm({
  open,
  ...props
}: StudentFormProps) {
  if (!open) return null

  return (
    <StudentFormContent
      key={props.student?.id ?? "new-student"}
      {...props}
    />
  )
}

function StudentFormContent({
  student,
  cohorts,
  onClose,
  onSubmit,
}: Omit<StudentFormProps, "open">) {
  const [submitError, setSubmitError] = useState("")

  const isEditing = Boolean(student)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),

    defaultValues: {
      fullName: student?.fullName ?? "",
      email: student?.email ?? "",
      phone: student?.phone ?? "",
      college: student?.college ?? "",
      department: student?.department ?? "",
      graduationYear:
        student?.graduationYear ??
        new Date().getFullYear() + 1,
      status: student?.status ?? "PENDING",
      cohortIds: student?.cohortIds ?? [],
    },
  })

  function submitForm(data: StudentFormData) {
    setSubmitError("")

    const result = onSubmit(data)

    if (!result.success) {
      setSubmitError(result.message)
      return
    }

    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-form-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
      >

        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-800 p-6">

          <div className="flex items-center gap-4">

            <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
              {isEditing ? (
                <UserRound size={24} />
              ) : (
                <UserPlus size={24} />
              )}
            </div>

            <div>
              <h2
                id="student-form-title"
                className="text-xl font-bold text-white"
              >
                {isEditing
                  ? "Edit Student"
                  : "Add New Student"}
              </h2>

              <p className="mt-1 text-xs text-zinc-400">
                {isEditing
                  ? "Update student information."
                  : "Register a student in your community."}
              </p>
            </div>

          </div>

          <button
            type="button"
            aria-label="Close student form"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X size={20} />
          </button>

        </header>

        {/* Form */}
        <form
          onSubmit={handleSubmit(submitForm)}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >

          <div className="space-y-6 overflow-y-auto p-6">

            {/* Personal Information */}
            <section>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Personal Information
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">

                <div className="sm:col-span-2">
                  <label
                    htmlFor="student-name"
                    className={labelClass}
                  >
                    Full Name *
                  </label>

                  <input
                    id="student-name"
                    autoComplete="name"
                    placeholder="Enter full name"
                    {...register("fullName")}
                    className={inputClass}
                  />

                  {errors.fullName && (
                    <p className={errorClass}>
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="student-email"
                    className={labelClass}
                  >
                    Email Address *
                  </label>

                  <input
                    id="student-email"
                    type="email"
                    autoComplete="email"
                    placeholder="student@example.com"
                    {...register("email")}
                    className={inputClass}
                  />

                  {errors.email && (
                    <p className={errorClass}>
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="student-phone"
                    className={labelClass}
                  >
                    Phone Number
                  </label>

                  <input
                    id="student-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+919876543210"
                    {...register("phone")}
                    className={inputClass}
                  />

                  {errors.phone && (
                    <p className={errorClass}>
                      {errors.phone.message}
                    </p>
                  )}
                </div>

              </div>
            </section>

            <div className="border-t border-zinc-800" />

            {/* Academic Information */}
            <section>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Academic Information
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">

                <div className="sm:col-span-2">
                  <label
                    htmlFor="student-college"
                    className={labelClass}
                  >
                    College / University *
                  </label>

                  <input
                    id="student-college"
                    placeholder="Enter college name"
                    {...register("college")}
                    className={inputClass}
                  />

                  {errors.college && (
                    <p className={errorClass}>
                      {errors.college.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="student-department"
                    className={labelClass}
                  >
                    Department *
                  </label>

                  <input
                    id="student-department"
                    placeholder="Computer Science"
                    {...register("department")}
                    className={inputClass}
                  />

                  {errors.department && (
                    <p className={errorClass}>
                      {errors.department.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="student-year"
                    className={labelClass}
                  >
                    Graduation Year *
                  </label>

                  <input
                    id="student-year"
                    type="number"
                    min={2000}
                    max={new Date().getFullYear() + 10}
                    {...register("graduationYear", {
                      valueAsNumber: true,
                    })}
                    className={inputClass}
                  />

                  {errors.graduationYear && (
                    <p className={errorClass}>
                      {errors.graduationYear.message}
                    </p>
                  )}
                </div>

              </div>
            </section>

            <div className="border-t border-zinc-800" />

            {/* Account Status */}
            <section>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Account Management
              </h3>

              <label
                htmlFor="student-status"
                className={labelClass}
              >
                Account Status
              </label>

              <select
                id="student-status"
                {...register("status")}
                className={inputClass}
              >
                <option value="PENDING">
                  Pending Approval
                </option>

                <option value="ACTIVE">
                  Active
                </option>

                <option value="SUSPENDED">
                  Suspended
                </option>

                <option value="INACTIVE">
                  Inactive
                </option>
              </select>

              {errors.status && (
                <p className={errorClass}>
                  {errors.status.message}
                </p>
              )}
            </section>

            {/* Cohort Assignment */}
            <fieldset>
              <legend className="mb-3 text-sm font-medium text-zinc-300">
                Assign Cohorts
              </legend>

              <p className="mb-3 text-xs text-zinc-500">
              Only active students can join available cohorts.
Enrollment is subject to cohort capacity.
              </p>

              <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3">

                {cohorts.length === 0 ? (
                  <p className="p-3 text-sm text-zinc-500">
                    No cohorts available.
                  </p>
                ) : (
                  cohorts.map((cohort) => (
                    <label
                      key={cohort.id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg p-3 transition hover:bg-zinc-800"
                    >
                      <input
                        type="checkbox"
                        value={cohort.id}
                        {...register("cohortIds")}
                        className="size-4 accent-indigo-500"
                      />

                      <span className="text-sm text-zinc-300">
                        {cohort.name}
                      </span>
                    </label>
                  ))
                )}

              </div>

              {errors.cohortIds && (
                <p className={errorClass}>
                  {errors.cohortIds.message}
                </p>
              )}
            </fieldset>

            {/* Error Message */}
            {submitError && (
              <div
                role="alert"
                className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
              >
                <AlertCircle size={18} />
                {submitError}
              </div>
            )}

          </div>

          {/* Footer */}
          <footer className="flex items-center justify-end gap-3 border-t border-zinc-800 p-5">

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-700 px-5 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              {isEditing ? (
                <Save size={17} />
              ) : (
                <UserPlus size={17} />
              )}

              {isEditing
                ? "Save Changes"
                : "Add Student"}
            </button>

          </footer>

        </form>

      </section>
    </div>
  )
}
