"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ActionPreview, type ActionPreviewState, type PreviewResult } from "@/components/ai/action-preview"

const PREVIEW: PreviewResult = {
  id: "segment-1",
  impact: [
    { value: "1,284", label: "contacts" },
    { value: "$0", label: "to spend" },
  ],
  changes: [
    { id: "1", label: "Marta Oliveira", before: "Trial", after: "Active" },
    { id: "2", label: "Jonas Weber", before: "Trial", after: "Active" },
    { id: "3", label: "Bartholomew Featherstonehaugh", before: "Lapsed", after: "Active" },
  ],
  total: 1284,
}

export default function ActionPreviewLive() {
  const [run, setRun] = React.useState(0)
  const [state, setState] = React.useState<ActionPreviewState>({ type: "loading" })
  React.useEffect(() => {
    const timer = setTimeout(() => setState({ type: "ready", preview: PREVIEW }), 1600)
    return () => clearTimeout(timer)
  }, [run])
  return (
    <div className="flex w-full max-w-[300px] flex-col items-center gap-3">
      <ActionPreview
        title="Mark paying contacts as active"
        target="Customer list"
        approveLabel={state.type === "loading" ? "Update" : "Update 1,284"}
        state={state}
        onPreview={() => setState({ type: "ready", preview: PREVIEW })}
        onApprove={() => {
          setState({ type: "running", preview: PREVIEW })
          setTimeout(() => setState({ type: "done", title: "1,284 contacts updated", detail: "You can undo this until 6 PM." }), 1800)
        }}
        onDeny={() => setState({ type: "denied" })}
      />
      {(state.type === "done" || state.type === "denied") && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setState({ type: "loading" })
            setRun(run + 1)
          }}
        >
          Play again
        </Button>
      )}
    </div>
  )
}
