
import { useState } from "react"

import {
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  Save,
  AlertCircle,
  CheckCircle2,
  Globe,
  RotateCcw,
} from "lucide-react"

import type {
  Mentor,
  DayOfWeek,
  MentorAvailabilitySlot,
} from "@/features/mentors/types/mentor.types"

import {
  mentorSchema,
} from "@/features/mentors/schemas/mentor.schema"

import {
  getWeeklyAvailabilityHours,
  formatMentorLabel,
} from "@/features/mentors/services/mentor.service"

import type {
  MentorResult,
} from "@/stores/mentor.store"

interface MentorAvailabilityProps {
  mentor: Mentor

  canManage?: boolean

  onSave: (
    availability: MentorAvailabilitySlot[]
  ) => MentorResult
}

const DAYS: DayOfWeek[] = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
]

const timeInputClass =
  "h-10 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-white outline-none focus:border-indigo-500 disabled:opacity-50 [color-scheme:dark]"

function AvailabilityContent({
  mentor,
  canManage = false,
  onSave,
}: MentorAvailabilityProps) {
  const [slots, setSlots] = useState<
    MentorAvailabilitySlot[]
  >(() => structuredClone(mentor.availability))

  const [error, setError] = useState("")

  const [notification, setNotification] =
    useState("")

  const hasChanges =
    JSON.stringify(slots) !==
    JSON.stringify(mentor.availability)

  const enabledSlots = slots.filter(
    (slot) => slot.enabled
  )

  const availableDays = new Set(
    enabledSlots.map((slot) => slot.day)
  ).size

  const weeklyHours = getWeeklyAvailabilityHours({
    ...mentor,
    availability: slots,
  })

  function clearMessages() {
    setError("")
    setNotification("")
  }

  // Add a new availability slot
  function addSlot(day: DayOfWeek) {
    if (!canManage) return

    clearMessages()

    if (slots.length >= 50) {
      setError("Maximum 50 availability slots allowed.")
      return
    }

    const newSlot: MentorAvailabilitySlot = {
      id: crypto.randomUUID(),
      day,
      startTime: "18:00",
      endTime: "19:00",
      enabled: true,
    }

    setSlots((previous) => [
      ...previous,
      newSlot,
    ])
  }

  // Update an existing slot
  function updateSlot(
    id: string,
    changes: Partial<
      Pick<
        MentorAvailabilitySlot,
        "startTime" | "endTime" | "enabled"
      >
    >
  ) {
    if (!canManage) return

    clearMessages()

    setSlots((previous) =>
      previous.map((slot) =>
        slot.id === id
          ? {
              ...slot,
              ...changes,
            }
          : slot
      )
    )
  }

  // Remove an availability slot
  function removeSlot(id: string) {
    if (!canManage) return

    clearMessages()

    setSlots((previous) =>
      previous.filter(
        (slot) => slot.id !== id
      )
    )
  }

  // Restore saved availability
  function handleReset() {
    if (!canManage) return

    setSlots(
      structuredClone(mentor.availability)
    )

    clearMessages()
  }

  // Validate and save availability
  function handleSave() {
    if (!canManage || !hasChanges) return

    clearMessages()

    const result = mentorSchema.safeParse({
      ...mentor,
      availability: slots,
    })

    if (!result.success) {
      setError(
        result.error.issues[0]?.message ??
          "Invalid availability configuration."
      )

      return
    }

    const response = onSave(
      result.data.availability
    )

    if (!response.success) {
      setError(response.message)
      return
    }

    setNotification(
      "Weekly availability saved successfully."
    )
  }

  return (
    <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">

        <div className="flex items-start gap-3">

          <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
            <CalendarDays size={23} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Weekly Availability
            </h2>

            <p className="mt-1 text-xs text-zinc-500">
              Configure recurring mentoring time slots.
            </p>
          </div>

        </div>

        <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-400">

          <Globe size={15} />

          {mentor.timezone}

        </div>

      </div>

      {/* Availability Statistics */}
      <div className="grid gap-3 sm:grid-cols-3">

        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">

          <p className="text-xs text-zinc-500">
            Weekly Hours
          </p>

          <p className="mt-2 text-2xl font-bold text-indigo-400">
            {weeklyHours}
            <span className="ml-1 text-xs text-zinc-500">
              hrs
            </span>
          </p>

        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">

          <p className="text-xs text-zinc-500">
            Available Days
          </p>

          <p className="mt-2 text-2xl font-bold text-emerald-400">
            {availableDays}
            <span className="text-sm text-zinc-500">
              /7
            </span>
          </p>

        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">

          <p className="text-xs text-zinc-500">
            Active Time Slots
          </p>

          <p className="mt-2 text-2xl font-bold text-white">
            {enabledSlots.length}
          </p>

        </div>

      </div>

      {/* Error Notification */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <AlertCircle
            size={19}
            className="shrink-0"
          />

          {error}
        </div>
      )}

      {/* Success Notification */}
      {notification && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          <CheckCircle2
            size={19}
            className="shrink-0"
          />

          {notification}
        </div>
      )}

      {/* Weekly Schedule */}
      <div className="space-y-3">

        {DAYS.map((day) => {
          const daySlots = slots.filter(
            (slot) => slot.day === day
          )

          const isAvailable = daySlots.some(
            (slot) => slot.enabled
          )

          return (
            <div
              key={day}
              className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4"
            >

              {/* Day Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-3">

                  <span
                    className={`size-2.5 rounded-full ${
                      isAvailable
                        ? "bg-emerald-400"
                        : "bg-zinc-700"
                    }`}
                  />

                  <div>

                    <h3 className="text-sm font-medium text-white">
                      {formatMentorLabel(day)}
                    </h3>

                    <p className="mt-1 text-xs text-zinc-500">
                      {isAvailable
                        ? "Available"
                        : "Unavailable"}
                    </p>

                  </div>

                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => addSlot(day)}
                    className="flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-indigo-500/5 px-3 py-2 text-xs font-medium text-indigo-400 transition hover:bg-indigo-500/15"
                  >
                    <Plus size={15} />
                    Add Slot
                  </button>
                )}

              </div>

              {/* Empty Day */}
              {daySlots.length === 0 && (
                <p className="mt-4 text-xs text-zinc-600">
                  No availability configured.
                </p>
              )}

              {/* Time Slots */}
              {daySlots.length > 0 && (
                <div className="mt-4 space-y-3">

                  {daySlots.map((slot) => (
                    <div
                      key={slot.id}
                      className={`flex flex-wrap items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 ${
                        !slot.enabled
                          ? "opacity-50"
                          : ""
                      }`}
                    >

                      <Clock
                        size={17}
                        className="shrink-0 text-zinc-500"
                      />

                      {/* Start Time */}
                      <label className="space-y-1">

                        <span className="block text-[10px] text-zinc-500">
                          Start Time
                        </span>

                        <input
                          type="time"
                          aria-label={`${day} start time`}
                          value={slot.startTime}
                          disabled={!canManage}
                          onChange={(event) =>
                            updateSlot(slot.id, {
                              startTime:
                                event.target.value,
                            })
                          }
                          className={timeInputClass}
                        />

                      </label>

                      <span className="mt-4 text-xs text-zinc-600">
                        to
                      </span>

                      {/* End Time */}
                      <label className="space-y-1">

                        <span className="block text-[10px] text-zinc-500">
                          End Time
                        </span>

                        <input
                          type="time"
                          aria-label={`${day} end time`}
                          value={slot.endTime}
                          disabled={!canManage}
                          onChange={(event) =>
                            updateSlot(slot.id, {
                              endTime:
                                event.target.value,
                            })
                          }
                          className={timeInputClass}
                        />

                      </label>

                      <div className="ml-auto flex items-center gap-3">

                        {/* Enable/Disable */}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={slot.enabled}
                          aria-label={`Enable ${day} time slot`}
                          disabled={!canManage}
                          onClick={() =>
                            updateSlot(slot.id, {
                              enabled: !slot.enabled,
                            })
                          }
                          className={`relative h-6 w-11 rounded-full transition disabled:cursor-not-allowed ${
                            slot.enabled
                              ? "bg-indigo-600"
                              : "bg-zinc-700"
                          }`}
                        >
                          <span
                            className={`absolute top-1 size-4 rounded-full bg-white transition-all ${
                              slot.enabled
                                ? "left-6"
                                : "left-1"
                            }`}
                          />
                        </button>

                        {/* Delete Slot */}
                        {canManage && (
                          <button
                            type="button"
                            title="Remove time slot"
                            aria-label={`Remove ${day} time slot`}
                            onClick={() =>
                              removeSlot(slot.id)
                            }
                            className="rounded-lg p-2 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 size={17} />
                          </button>
                        )}

                      </div>

                    </div>
                  ))}

                </div>
              )}

            </div>
          )
        })}

      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-5">

        <p className="text-xs leading-relaxed text-zinc-500">
          {!canManage
            ? "Availability is currently read-only."
            : hasChanges
              ? "You have unsaved changes."
              : "All availability changes are saved."}
        </p>

        {canManage && (
          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              disabled={!hasChanges}
              onClick={handleReset}
              className="flex items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-zinc-800 disabled:opacity-40"
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              type="button"
              disabled={!hasChanges}
              onClick={handleSave}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Save size={16} />
              Save Availability
            </button>

          </div>
        )}

      </div>

    </section>
  )
}

export default function MentorAvailability(
  props: MentorAvailabilityProps
) {
  return (
    <AvailabilityContent
      key={props.mentor.id}
      {...props}
    />
  )
}
