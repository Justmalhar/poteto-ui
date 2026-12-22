"use client"

import * as React from "react"
import { ActionPreview, type ActionPreviewState, type PreviewResult } from "@/components/ai/action-preview"

const preview = (people: number): PreviewResult => ({
  id: `invite-${people}`,
  impact: [
    { value: String(people), label: "people invited" },
    { value: "1", label: "event moved" },
  ],
  changes: [{ id: "time", label: "Calder design review", before: "Wed 3 PM", after: "Thu 2 PM" }],
})

export default function ActionPreviewStale() {
  const [state, setState] = React.useState<ActionPreviewState>({
    type: "stale",
    preview: preview(6),
    reason: "Noor added two guests at 2:41 PM.",
  })
  return (
    <ActionPreview
      className="max-w-[460px]"
      title="Move the Calder review to Thursday"
      target="Team calendar"
      approveLabel="Move and tell 8 people"
      state={state}
      onPreview={() => {
        setState({ type: "loading", preview: preview(6) })
        setTimeout(() => setState({ type: "ready", preview: preview(8) }), 900)
      }}
      onApprove={() => {
        setState({ type: "running", preview: preview(8) })
        setTimeout(() => setState({ type: "done", title: "Moved to Thursday, 2 PM", detail: "8 people were told." }), 1200)
      }}
      onDeny={() => setState({ type: "denied" })}
    />
  )
}
