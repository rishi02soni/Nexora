
import { useState } from "react"

import {
  UserCheck,
  ShieldAlert,
  Trash2,
  AlertTriangle,
  X,
} from "lucide-react"

import type {
  Student,
  StudentAction,
} from "../types/student.types"

import type { StudentResult } from "@/stores/student.store"

interface StudentActionDialogProps {
  open: boolean
  student: Student | null
  action: StudentAction
  onClose: () => void
  onConfirm: () => StudentResult
}

const actionConfig = {
  APPROVE: {
    title: "Approve Student",
    description:
      "Mark this pending student account as active.",
    button: "Approve Student",
    icon: UserCheck,
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
    buttonClass:
      "bg-emerald-600 hover:bg-emerald-500",
  },

  SUSPEND: {
    title: "Suspend Student",
    description:
      "Mark this student account as suspended.",
    button: "Suspend Student",
    icon: ShieldAlert,
    color: "text-amber-400",
    background: "bg-amber-500/10",
    buttonClass:
      "bg-amber-600 hover:bg-amber-500",
  },

  ACTIVATE: {
    title: "Activate Student",
    description:
      "Restore this student's active account status.",
    button: "Activate Student",
    icon: UserCheck,
    color: "text-indigo-400",
    background: "bg-indigo-500/10",
    buttonClass:
      "bg-indigo-600 hover:bg-indigo-500",
  },

  DELETE: {
    title: "Delete Student",
    description:
      "This will permanently remove the student record from the current development data.",
    button: "Delete Student",
    icon: Trash2,
    color: "text-red-400",
    background: "bg-red-500/10",
    buttonClass:
      "bg-red-600 hover:bg-red-500",
  },
}

export default function StudentActionDialog({
  open,
  student,
  ...props
}: StudentActionDialogProps) {
  if (!open || !student) return null

  return (
    <DialogContent
      key={`${student.id}-${props.action}`}
      student={student}
      {...props}
    />
  )
}

function DialogContent({
  student,
  action,
  onClose,
  onConfirm,
}: {
  student: Student
  action: StudentAction
  onClose: () => void
  onConfirm: () => StudentResult
}) {
  const [error, setError] = useState("")

  const config = actionConfig[action]
  const ActionIcon = config.icon

  const cannotDelete =
    action === "DELETE" &&
    student.cohortIds.length > 0

  function handleConfirm() {
    if (cannotDelete) return

    setError("")

    const result = onConfirm()

    if (!result.success) {
      setError(result.message)
      return
    }

    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="student-action-title"
        aria-describedby="student-action-description"
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
      >

        {/* Header */}
        <div className="flex items-start justify-between">

          <div
            className={`rounded-xl p-4 ${config.background}`}
          >
            <ActionIcon
              size={28}
              className={config.color}
            />
          </div>

          <button
            type="button"
            aria-label="Close confirmation"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X size={20} />
          </button>

        </div>

        {/* Description */}
        <h2
          id="student-action-title"
          className="mt-5 text-xl font-bold text-white"
        >
          {config.title}
        </h2>

        <p
          id="student-action-description"
          className="mt-2 text-sm leading-relaxed text-zinc-400"
        >
          {config.description}
        </p>

        {/* Student Information */}
        <div className="mt-5 rounded-lg border border-zinc-800 bg-zinc-950 p-4">

          <p className="font-semibold text-white">
            {student.fullName}
          </p>

          <p className="mt-1 break-all text-sm text-zinc-400">
            {student.email}
          </p>

          <p className="mt-2 text-xs text-zinc-500">
            Current status: {student.status}
          </p>

        </div>

        {/* Delete Warning */}
        {action === "DELETE" && (
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-relaxed text-amber-400">

            <AlertTriangle
              size={18}
              className="shrink-0"
            />

            <span>
              {cannotDelete
                ? "Remove this student from all enrolled cohorts before deleting the account."
                : "This action cannot be undone."}
            </span>

          </div>
        )}

        {/* Error */}
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
          >
            {error}
          </p>
        )}

        {/* Buttons */}
        <div className="mt-6 flex justify-end gap-3">

          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={cannotDelete}
            onClick={handleConfirm}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${config.buttonClass}`}
          >
            {config.button}
          </button>

        </div>

      </section>

    </div>
  )
}
