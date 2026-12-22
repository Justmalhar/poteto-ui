"use client"

import { ConfirmButton, type ConfirmStatus } from "@/components/ui/confirm-button"

const STATES: { status: ConfirmStatus; note: string }[] = [
  { status: "idle", note: "Ready" },
  { status: "running", note: "Running" },
  { status: "failed", note: "Failed, with retry" },
  { status: "done", note: "Done, with undo" },
]

export default function ConfirmButtonStates() {
  return (
    <ul className="flex w-full max-w-[320px] flex-col gap-3">
      {STATES.map(({ status, note }) => (
        <li key={status} className="flex h-9 items-center justify-between gap-4">
          <span className="text-ui text-muted-foreground">{note}</span>
          <ConfirmButton status={status} labels={{ running: "Deleting", failed: "Try again", done: "Deleted" }} onConfirm={() => {}} onUndo={() => {}}>
            Delete chat
          </ConfirmButton>
        </li>
      ))}
    </ul>
  )
}
