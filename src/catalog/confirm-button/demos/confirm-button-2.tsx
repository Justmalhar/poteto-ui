"use client"

import * as React from "react"
import { ConfirmButton, type ConfirmStatus } from "@/components/ui/confirm-button"

export default function ConfirmButtonFailure() {
  const [status, setStatus] = React.useState<ConfirmStatus>("failed")
  const [tries, setTries] = React.useState(1)
  React.useEffect(() => {
    if (status !== "running") return
    const timer = setTimeout(() => setStatus("done"), 1200)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className="flex w-full max-w-[360px] flex-col items-start gap-3 rounded-lg bg-card p-4 shadow-ring">
      <div>
        <p className="text-label font-medium">Roll back to version 13</p>
        <p className="text-ui text-muted-foreground">
          {status === "failed" ? "The deploy server did not answer. Version 14 is still live." : status === "done" ? "Version 13 is live." : `Attempt ${tries}`}
        </p>
      </div>
      <ConfirmButton
        variant="secondary"
        status={status}
        labels={{ confirm: "Roll back now", running: "Rolling back", failed: "Try again", done: "Rolled back" }}
        onConfirm={() => {
          setTries((n) => n + 1)
          setStatus("running")
        }}
        onUndo={() => setStatus("idle")}
      >
        Roll back
      </ConfirmButton>
    </div>
  )
}
