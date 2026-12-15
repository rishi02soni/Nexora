
import { useState } from "react"
import { Archive, Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"

import type { Cohort } from "../types/cohort.types"

interface DeleteCohortDialogProps {
  open: boolean
  cohort: Cohort | null
  action: "DELETE" | "ARCHIVE"
  onClose: () => void
  onConfirm: () => void
}

function ConfirmationContent({
  cohort,
  action,
  onClose,
  onConfirm,
}: Omit<DeleteCohortDialogProps, "open">) {
  const [error, setError] = useState("")

  const isDelete = action === "DELETE"

  const blocked =
    isDelete && (cohort?.enrolledStudents ?? 0) > 0

  function handleConfirm() {
    if (blocked) return

    try {
      setError("")
      onConfirm()
      onClose()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Operation failed"
      )
    }
  }

  return (
    <>
      <AlertDialogHeader>

        <div
          className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${
            isDelete
              ? "bg-red-500/10 text-red-400"
              : "bg-amber-500/10 text-amber-400"
          }`}
        >
          {isDelete ? (
            <Trash2 size={23} />
          ) : (
            <Archive size={23} />
          )}
        </div>

        <AlertDialogTitle className="text-xl text-white">
          {isDelete ? "Delete Cohort?" : "Archive Cohort?"}
        </AlertDialogTitle>

        <AlertDialogDescription className="text-zinc-400">
          {isDelete
            ? `Are you sure you want to permanently delete "${cohort?.name}"? This action cannot be undone.`
            : `Are you sure you want to archive "${cohort?.name}"? Its existing data will be preserved.`}
        </AlertDialogDescription>

      </AlertDialogHeader>

      {blocked && (
        <p
          role="alert"
          className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-400"
        >
          This cohort has enrolled students. Archive it
          instead of deleting it.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      <AlertDialogFooter>

        <AlertDialogCancel className="border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800">
          Cancel
        </AlertDialogCancel>

        <button
          type="button"
          disabled={blocked || !cohort}
          onClick={handleConfirm}
          className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${
            isDelete
              ? "bg-red-600 hover:bg-red-500"
              : "bg-amber-600 hover:bg-amber-500"
          }`}
        >
          {isDelete ? "Delete Cohort" : "Archive Cohort"}
        </button>

      </AlertDialogFooter>
    </>
  )
}

export default function DeleteCohortDialog({
  open,
  cohort,
  action,
  onClose,
  onConfirm,
}: DeleteCohortDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose()
      }}
    >
      <AlertDialogContent className="border-zinc-800 bg-zinc-950 text-white">

        {open && (
          <ConfirmationContent
            key={`${cohort?.id}-${action}`}
            cohort={cohort}
            action={action}
            onClose={onClose}
            onConfirm={onConfirm}
          />
        )}

      </AlertDialogContent>
    </AlertDialog>
  )
}
