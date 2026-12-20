"use client"

import * as React from "react"
import { Suggestions } from "@/components/ai/suggestions"

const ITEMS = [
  "Explain this error message",
  "Write a SQL query for monthly churn",
  "Draft a reply to the customer",
  "Turn these notes into a plan",
]

export default function SuggestionsBasic() {
  const [picked, setPicked] = React.useState<string | null>(null)
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-4 rounded-xl bg-card p-5">
      <Suggestions items={ITEMS} onSelect={setPicked} />
      <p className="text-caption text-muted-foreground" aria-live="polite">
        {picked ? `Sent: ${picked}` : "Pick a suggestion to send it."}
      </p>
    </div>
  )
}
