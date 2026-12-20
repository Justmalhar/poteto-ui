"use client"

import { CompactBreakdown } from "@/components/dashboard/compact-breakdown"

const items = [
  { id: "history", label: "Conversation history", value: 48_200 },
  { id: "files", label: "Attached files", value: 31_900 },
  { id: "tools", label: "Tool results", value: 22_400 },
  { id: "system", label: "System prompt", value: 6_100 },
  { id: "memory", label: "Memory", value: 3_800 },
]

export default function CompactBreakdownContext() {
  return (
    <div className="w-full max-w-[360px]">
      <CompactBreakdown title="Context window" description="Tokens in the last request" format="compact" items={items} mono />
    </div>
  )
}
