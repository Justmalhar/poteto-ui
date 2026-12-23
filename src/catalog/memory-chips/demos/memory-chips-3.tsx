"use client"

import * as React from "react"
import { MemoryChips, type Memory } from "@/components/ai/memory-chips"

const START: Memory[] = [
  { id: "p1", text: "Allergic to shellfish", proposed: true },
  { id: "s1", text: "Usually books for four" },
  { id: "s2", text: "Likes to eat before 7 pm" },
]

export default function MemoryChipsProposed() {
  const [memories, setMemories] = React.useState(START)
  const change = (id: string, next: Partial<Memory>) => setMemories((now) => now.map((item) => (item.id === id ? { ...item, ...next } : item)))
  const drop = (id: string) => setMemories((now) => now.filter((item) => item.id !== id))
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        Booked: a table for four at Osteria Lina, Friday at 6:30 pm. I told them about the shellfish allergy.
      </p>
      <MemoryChips
        memories={memories}
        onEdit={(id, text) => change(id, { text })}
        onAccept={(id) => change(id, { proposed: false })}
        onDecline={drop}
        onForget={drop}
      />
    </div>
  )
}
