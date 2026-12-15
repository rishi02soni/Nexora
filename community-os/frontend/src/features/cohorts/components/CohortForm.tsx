
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Save, Plus } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"

import {
  cohortSchema,
  type CohortFormData,
} from "../schemas/cohort.schema"

import {
  cohortCategories,
} from "../data/cohort.mock"

import type { Cohort } from "../types/cohort.types"

import { useMentorStore } from "@/stores/mentor.store"
import { useCohortStore } from "@/stores/cohort.store"

import {
  getAssignableMentors,
  validateMentorAssignment,
} from "@/features/mentors/services/mentor-assignment.service"

interface CohortFormProps {
  open: boolean
  cohort?: Cohort
  onClose: () => void
  onSubmit: (data: CohortFormData) => void
}

const inputClass =
  "h-11 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-white outline-none focus:border-indigo-500"

const labelClass =
  "mb-2 block text-sm font-medium text-zinc-300"

const errorClass =
  "mt-1 text-xs text-red-400"

function CohortFormFields({
  cohort,
  onClose,
  onSubmit,
}: Omit<CohortFormProps, "open">) {
  const [submitError, setSubmitError] = useState("")

  const mentors = useMentorStore(
    (state) => state.mentors
  )

  const cohorts = useCohortStore(
    (state) => state.cohorts
  )

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CohortFormData>({
    resolver: zodResolver(cohortSchema),

    defaultValues: {
      name: cohort?.name ?? "",
      description: cohort?.description ?? "",
      category: cohort?.category ?? "",
      level: cohort?.level ?? "BEGINNER",
      status: cohort?.status ?? "UPCOMING",
      startDate: cohort?.startDate ?? "",
      endDate: cohort?.endDate ?? "",
      capacity: cohort?.capacity ?? 50,
      mentorIds: cohort?.mentorIds ?? [],
    },
  })

  const mentorIds = useWatch({
    control,
    name: "mentorIds",
  })

  const assignableMentors = getAssignableMentors(
    mentors,
    cohorts,
    cohort?.id
  )

  const assignableIds = new Set(
    assignableMentors.map((mentor) => mentor.id)
  )

  const availableMentors = mentors.filter(
    (mentor) =>
      assignableIds.has(mentor.id) ||
      mentorIds.includes(mentor.id) ||
      cohort?.mentorIds.includes(mentor.id)
  )

  const missingMentorIds = mentorIds.filter(
    (id) => !mentors.some((mentor) => mentor.id === id)
  )

  function toggleMentor(id: string) {
    const selected = mentorIds.includes(id)

    if (
      !selected &&
      !assignableIds.has(id) &&
      !cohort?.mentorIds.includes(id)
    ) {
      return
    }

    const updated = selected
      ? mentorIds.filter((item) => item !== id)
      : [...mentorIds, id]

    setValue("mentorIds", updated, {
      shouldValidate: true,
      shouldDirty: true,
    })

    setSubmitError("")
  }

  function submitForm(data: CohortFormData) {
    setSubmitError("")

    const result = validateMentorAssignment({
      cohorts: useCohortStore.getState().cohorts,
      mentors: useMentorStore.getState().mentors,
      cohortId: cohort?.id,
      previousMentorIds: cohort?.mentorIds ?? [],
      nextMentorIds: data.mentorIds,
    })

    if (!result.success) {
      setSubmitError(result.message)
      return
    }

    try {
      onSubmit(data)
      onClose()
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to save cohort"
      )
    }
  }

  return (
    <form
      onSubmit={handleSubmit(submitForm)}
      className="space-y-5"
      noValidate
    >

      {/* Cohort Name */}
      <div>
        <label
          htmlFor="cohort-name"
          className={labelClass}
        >
          Cohort Name
        </label>

        <input
          id="cohort-name"
          placeholder="e.g. DSA Mastery 2027"
          {...register("name")}
          className={inputClass}
        />

        {errors.name && (
          <p className={errorClass}>
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="cohort-description"
          className={labelClass}
        >
          Description
        </label>

        <textarea
          id="cohort-description"
          rows={4}
          placeholder="Describe the learning objectives..."
          {...register("description")}
          className="w-full resize-y rounded-lg border border-zinc-800 bg-zinc-900 p-3 text-sm text-white outline-none focus:border-indigo-500"
        />

        {errors.description && (
          <p className={errorClass}>
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Category and Level */}
      <div className="grid gap-4 sm:grid-cols-2">

        <div>
          <label
            htmlFor="cohort-category"
            className={labelClass}
          >
            Category
          </label>

          <select
            id="cohort-category"
            {...register("category")}
            className={inputClass}
          >
            <option value="">
              Select category
            </option>

            {cohortCategories.map((category) => (
              <option
                key={category}
                value={category}
              >
                {category}
              </option>
            ))}
          </select>

          {errors.category && (
            <p className={errorClass}>
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="cohort-level"
            className={labelClass}
          >
            Difficulty Level
          </label>

          <select
            id="cohort-level"
            {...register("level")}
            className={inputClass}
          >
            <option value="BEGINNER">
              Beginner
            </option>

            <option value="INTERMEDIATE">
              Intermediate
            </option>

            <option value="ADVANCED">
              Advanced
            </option>
          </select>

          {errors.level && (
            <p className={errorClass}>
              {errors.level.message}
            </p>
          )}
        </div>

      </div>

      {/* Dates */}
      <div className="grid gap-4 sm:grid-cols-2">

        <div>
          <label
            htmlFor="cohort-start"
            className={labelClass}
          >
            Start Date
          </label>

          <input
            id="cohort-start"
            type="date"
            {...register("startDate")}
            className={`${inputClass} scheme-dark`}
          />

          {errors.startDate && (
            <p className={errorClass}>
              {errors.startDate.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="cohort-end"
            className={labelClass}
          >
            End Date
          </label>

          <input
            id="cohort-end"
            type="date"
            {...register("endDate")}
            className={`${inputClass} scheme-dark`}
          />

          {errors.endDate && (
            <p className={errorClass}>
              {errors.endDate.message}
            </p>
          )}
        </div>

      </div>

      {/* Capacity and Status */}
      <div className="grid gap-4 sm:grid-cols-2">

        <div>
          <label
            htmlFor="cohort-capacity"
            className={labelClass}
          >
            Student Capacity
          </label>

          <input
            id="cohort-capacity"
            type="number"
            min={1}
            max={10000}
            {...register("capacity", {
              valueAsNumber: true,
            })}
            className={inputClass}
          />

          {errors.capacity && (
            <p className={errorClass}>
              {errors.capacity.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="cohort-status"
            className={labelClass}
          >
            Status
          </label>

          <select
            id="cohort-status"
            {...register("status")}
            className={inputClass}
          >
            <option value="UPCOMING">
              Upcoming
            </option>

            <option value="ACTIVE">
              Active
            </option>

            <option value="COMPLETED">
              Completed
            </option>

            <option value="ARCHIVED">
              Archived
            </option>
          </select>

          {errors.status && (
            <p className={errorClass}>
              {errors.status.message}
            </p>
          )}
        </div>

      </div>

      {/* Live Mentor Assignment */}
      <fieldset>
        <legend className={labelClass}>
          Assign Mentors
        </legend>

        <p className="mb-3 text-xs leading-relaxed text-zinc-500">
          Only active mentors with available cohort
          capacity can receive new assignments.
          Existing assignments are preserved.
        </p>

        {availableMentors.length === 0 &&
          missingMentorIds.length === 0 && (
            <div className="rounded-lg border border-dashed border-zinc-800 p-5 text-center">

              <p className="text-sm text-zinc-400">
                No eligible mentors available.
              </p>

              <p className="mt-2 text-xs text-zinc-500">
                Approve mentors or review their cohort capacity.
              </p>

            </div>
          )}

        <div className="grid gap-3 sm:grid-cols-2">

          {availableMentors.map((mentor) => {
            const selected =
              mentorIds.includes(mentor.id)

            const existingAssignment =
              cohort?.mentorIds.includes(mentor.id) ?? false

            const eligible =
              assignableIds.has(mentor.id)

            const disabled =
              !selected &&
              !eligible &&
              !existingAssignment

const assignedCohortCount = cohorts.filter(
  (item) =>
    item.mentorIds.includes(mentor.id)
).length

            return (
              <label
                key={mentor.id}
                className={`flex items-start gap-3 rounded-lg border p-3 transition ${
                  disabled
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer"
                } ${
                  selected
                    ? "border-indigo-500 bg-indigo-500/10"
                    : "border-zinc-800 bg-zinc-900"
                }`}
              >

                <input
                  type="checkbox"
                  checked={selected}
                  disabled={disabled}
                  onChange={() =>
                    toggleMentor(mentor.id)
                  }
                  className="mt-1 accent-indigo-500"
                />

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-medium text-white">
                    {mentor.fullName}
                  </p>

                  <p className="mt-1 text-xs text-zinc-400">
                    {mentor.specialization}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {mentor.company}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">

                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                        mentor.status === "ACTIVE"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {mentor.status}
                    </span>

                    <span className="text-[10px] text-zinc-500">
                      {assignedCohortCount}/{mentor.maxCohorts} assigned cohorts
                    </span>

                  </div>

                  {existingAssignment && (
                    <p className="mt-2 text-[10px] text-indigo-400">
                      Existing assignment
                    </p>
                  )}

                </div>
              </label>
            )
          })}

          {missingMentorIds.map((id) => (
            <label
              key={id}
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3"
            >
              <input
                type="checkbox"
                checked
                onChange={() => toggleMentor(id)}
                className="mt-1 accent-indigo-500"
              />

              <div>
                <p className="text-sm text-amber-400">
                  Unavailable mentor
                </p>

                <p className="mt-1 break-all text-xs text-zinc-500">
                  {id}
                </p>

                <p className="mt-1 text-xs text-zinc-400">
                  Uncheck to remove this assignment.
                </p>
              </div>
            </label>
          ))}

        </div>

        <p className="mt-3 text-xs text-indigo-400">
          {mentorIds.length} mentor(s) selected
        </p>

        {errors.mentorIds && (
          <p className={errorClass}>
            {errors.mentorIds.message}
          </p>
        )}
      </fieldset>

      {/* Submit Error */}
      {submitError && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
        >
          {submitError}
        </p>
      )}

      {/* Footer */}
      <div className="flex justify-end gap-3 border-t border-zinc-800 pt-5">

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {cohort ? (
            <Save size={17} />
          ) : (
            <Plus size={17} />
          )}

          {cohort
            ? "Save Changes"
            : "Create Cohort"}
        </button>

      </div>

    </form>
  )
}

export default function CohortForm({
  open,
  cohort,
  onClose,
  onSubmit,
}: CohortFormProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose()
      }}
    >

      <DialogContent className="max-h-[90vh] overflow-y-auto border-zinc-800 bg-zinc-950 text-white sm:max-w-[680px]">

        <DialogHeader>

          <DialogTitle className="text-xl font-bold">
            {cohort
              ? "Edit Cohort"
              : "Create New Cohort"}
          </DialogTitle>

          <DialogDescription className="text-zinc-400">
            {cohort
              ? "Update your cohort information."
              : "Create a new learning community and assign mentors."}
          </DialogDescription>

        </DialogHeader>

        {open && (
          <CohortFormFields
            key={cohort?.id ?? "new"}
            cohort={cohort}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}

      </DialogContent>
    </Dialog>
  )
}
