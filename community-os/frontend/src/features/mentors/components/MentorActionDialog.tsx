
import { useState } from "react"

import {
  X,
  UserCheck,
  ShieldAlert,
  RotateCcw,
  Trash2,
  AlertCircle,
} from "lucide-react"

import type {
  Mentor,
  MentorAction,
} from "@/features/mentors/types/mentor.types"

import type {
  MentorResult,
} from "@/stores/mentor.store"

interface MentorActionDialogProps {
  open: boolean
  mentor: Mentor | null
  action: MentorAction
  onClose: () => void
  onConfirm: () => MentorResult
}

const actionConfig = {
  APPROVE: {
    title: "Approve Mentor",
    description:
      "Approve this mentor and mark the account as active.",
    button: "Approve Mentor",
    icon: UserCheck,
    iconStyle: "bg-emerald-500/10 text-emerald-400",
    buttonStyle: "bg-emerald-600 hover:bg-emerald-500",
  },

  SUSPEND: {
    title: "Suspend Mentor",
    description:
      "Mark this mentor account as suspended. Existing records will be preserved.",
    button: "Suspend Mentor",
    icon: ShieldAlert,
    iconStyle: "bg-amber-500/10 text-amber-400",
    buttonStyle: "bg-amber-600 hover:bg-amber-500",
  },

  ACTIVATE: {
    title: "Reactivate Mentor",
    description:
      "Restore this mentor account to active status.",
    button: "Reactivate Mentor",
    icon: RotateCcw,
    iconStyle: "bg-indigo-500/10 text-indigo-400",
    buttonStyle: "bg-indigo-600 hover:bg-indigo-500",
  },

  DELETE: {
    title: "Delete Mentor",
    description:
      "Permanently remove this mentor record from development storage. This action cannot be undone.",
    button: "Delete Mentor",
    icon: Trash2,
    iconStyle: "bg-red-500/10 text-red-400",
    buttonStyle: "bg-red-600 hover:bg-red-500",
  },
}

interface DialogContentProps {
  mentor: Mentor
  action: MentorAction
  onClose: () => void
  onConfirm: () => MentorResult
}

function DialogContent({
  mentor,
  action,
  onClose,
  onConfirm,
}: DialogContentProps) {
  const [error, setError] = useState("")
  const [confirmation, setConfirmation] = useState("")

  const config = actionConfig[action]
  const ActionIcon = config.icon

  const isDelete = action === "DELETE"

  const canConfirm =
    !isDelete || confirmation === "DELETE"

  function handleConfirm() {
    if (!canConfirm) return

    setError("")

    const result = onConfirm()

    if (!result.success) {
      setError(result.message)
      return
    }

    onClose()
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="mentor-action-title"
        aria-describedby="mentor-action-description"
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl"
      >

        {/* Header */}
        <div className="flex items-start justify-between">

          <div className={`rounded-xl p-4 ${config.iconStyle}`}>
            <ActionIcon size={28} />
          </div>

          <button
            type="button"
            aria-label="Close confirmation dialog"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X size={20} />
          </button>

        </div>

        <h2
          id="mentor-action-title"
          className="mt-5 text-xl font-semibold text-white"
        >
          {config.title}
        </h2>

        <p
          id="mentor-action-description"
          className="mt-3 text-sm leading-relaxed text-zinc-400"
        >
          {config.description}
        </p>

        {/* Mentor Information */}
        <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">

          <p className="font-medium text-white">
            {mentor.fullName}
          </p>

          <p className="mt-1 text-sm text-zinc-400">
            {mentor.email}
          </p>

          <p className="mt-2 text-xs text-zinc-500">
            {mentor.designation} · {mentor.company}
          </p>

          <p className="mt-3 text-xs text-indigo-400">
            Current status: {mentor.status}
          </p>

        </div>

        {/* Delete Protection */}
        {isDelete && (
          <div className="mt-5 space-y-3">

            <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs leading-relaxed text-red-400">

              <AlertCircle size={17} className="shrink-0" />

              Mentors with assigned cohorts or upcoming
              sessions cannot be deleted.

            </div>

            <label className="block space-y-2 text-sm text-zinc-400">

              Type DELETE to confirm.

              <input
                value={confirmation}
                onChange={(event) =>
                  setConfirmation(event.target.value)
                }
                placeholder="DELETE"
                autoComplete="off"
                className="h-11 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-white outline-none focus:border-red-500"
              />

            </label>

          </div>
        )}

        {/* Development Notice */}
        <p className="mt-4 text-xs leading-relaxed text-zinc-500">
          This action updates local development data only.
          Real account access enforcement requires backend integration.
        </p>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
          >
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-800 px-4 py-3 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!canConfirm}
            onClick={handleConfirm}
            className={`rounded-lg px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${config.buttonStyle}`}
          >
            {config.button}
          </button>

        </div>

      </section>
    </div>
  )
}

export default function MentorActionDialog({
  open,
  mentor,
  action,
  onClose,
  onConfirm,
}: MentorActionDialogProps) {
  if (!open || !mentor) return null

  return (
    <DialogContent
      key={`${mentor.id}-${action}`}
      mentor={mentor}
      action={action}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  )
}
