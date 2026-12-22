"use client"

import * as React from "react"
import { SortableList } from "@/components/ui/sortable-list"

type Part = { id: string; label: string; note: string; tokens: number; locked?: boolean }

const PARTS: Part[] = [
  { id: "rules", label: "Safety rules", note: "Always first", tokens: 420, locked: true },
  { id: "role", label: "Role and tone", note: "Friendly, brief, no jargon", tokens: 180 },
  { id: "policy", label: "Refund policy", note: "From Refund policy 2026.pdf", tokens: 1240 },
  { id: "memory", label: "What we know about the customer", note: "Plan, city, last three orders", tokens: 310 },
  { id: "examples", label: "Example replies", note: "Six good answers", tokens: 960 },
]

export default function SortableListPrompt() {
  const [parts, setParts] = React.useState(PARTS)
  return (
    <div className="flex w-full max-w-[400px] flex-col gap-2 rounded-lg bg-card p-3 shadow-ring">
      <div className="flex items-baseline justify-between gap-3 ps-2 pe-3 pt-1">
        <p className="text-title font-medium">Prompt order</p>
        <p className="text-caption text-muted-foreground tabular-nums">3,110 tokens</p>
      </div>
      <SortableList aria-label="Prompt order" items={parts} onReorder={setParts}>
        {(part) => (
          <div className="flex min-h-12 items-center gap-3 pe-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-ui font-medium">{part.label}</span>
              <span className="block truncate text-caption text-muted-foreground">{part.note}</span>
            </span>
            <span className="text-caption text-muted-foreground tabular-nums">{part.tokens.toLocaleString("en-US")}</span>
          </div>
        )}
      </SortableList>
    </div>
  )
}
