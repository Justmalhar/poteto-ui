"use client"

import * as React from "react"
import { EmptyState } from "@/components/ai/empty-state"

export default function EmptyStateDefault() {
  const [sent, setSent] = React.useState<string | null>(null)
  return (
    <div className="flex w-full max-w-[640px] flex-col items-center gap-4 rounded-xl bg-background pt-10 pb-4">
      <EmptyState
        greeting="Good morning"
        description="What should we work on today?"
        suggestions={["Summarize my unread email", "Plan this week's sprint", "Explain a stack trace", "Draft a product update"]}
        onSubmit={setSent}
      />
      <p className="h-4 text-caption text-muted-foreground" aria-live="polite">
        {sent ? `Starting a chat with: ${sent}` : ""}
      </p>
    </div>
  )
}
