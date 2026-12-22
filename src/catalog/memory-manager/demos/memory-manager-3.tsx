"use client"

import * as React from "react"
import { MemoryManager, type ManagedMemory } from "@/components/ai/memory-manager"

export default function MemoryManagerNarrow() {
  const [enabled, setEnabled] = React.useState(false)
  const [memories, setMemories] = React.useState<ManagedMemory[]>([
    { id: "a", text: "Learning Portuguese, level A2", state: "saved", scope: "everywhere" },
    { id: "b", text: "Has a daughter named Ines", state: "forgotten", scope: "everywhere" },
    { id: "c", text: "Studies on weekday mornings", state: "proposed", scope: "everywhere", origin: "From your last five chats" },
  ])
  return (
    <MemoryManager
      className="max-w-[300px]"
      memories={memories}
      enabled={enabled}
      onEnabledChange={setEnabled}
      onChange={(id, change) => setMemories((all) => all.map((memory) => (memory.id === id ? { ...memory, ...change } : memory)))}
    />
  )
}
