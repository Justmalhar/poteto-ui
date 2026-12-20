"use client"

import * as React from "react"
import { MemoryChips, type Memory } from "@/components/ai/memory-chips"

const SAVED: Memory[] = [
  { id: "m1", text: "Prefers TypeScript over JavaScript" },
  { id: "m2", text: "Deploys on Vercel" },
  { id: "m3", text: "Uses bun, not npm" },
]

export default function MemoryChipsSaved() {
  const [memories, setMemories] = React.useState(SAVED)
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        Got it. I will write examples in TypeScript, use bun for scripts, and assume Vercel for deploys from now on.
      </p>
      <MemoryChips memories={memories} onForget={(id) => setMemories((m) => m.filter((x) => x.id !== id))} />
    </div>
  )
}
