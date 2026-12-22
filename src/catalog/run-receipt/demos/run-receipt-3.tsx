"use client"

import { RunReceipt, type RunRead } from "@/components/ai/run-receipt"

const READS: RunRead[] = [
  { app: "Drive", label: "Lease, 14 Harbour Street" },
  { app: "Drive", label: "Inspection report, October" },
  { app: "Mail", label: "Letters from the landlord, 2025 to 2026" },
]

export default function RunReceiptNarrow() {
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-3">
      <RunReceipt effects={[]} reads={READS} onUndo={() => {}} />
      <RunReceipt
        effects={[{ id: "n1", app: "Notes", label: "Added a summary to the Harbour Street note", state: { type: "undoable" } }]}
        reads={READS}
        onUndo={() => {}}
      />
    </div>
  )
}
