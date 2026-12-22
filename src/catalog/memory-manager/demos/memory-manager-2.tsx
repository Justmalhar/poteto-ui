"use client"

import * as React from "react"
import { MemoryManager, type ManagedMemory } from "@/components/ai/memory-manager"

const MEMORIES: ManagedMemory[] = [
  { id: "1", text: "Writes TypeScript, and avoids classes", state: "saved", scope: "everywhere" },
  { id: "2", text: "Works from Lisbon, on UTC", state: "saved", scope: "everywhere" },
  { id: "3", text: "Reviews pull requests before 10 AM", state: "saved", scope: "everywhere" },
  { id: "4", text: "Staging runs at staging.fernmail.example", state: "saved", scope: "project" },
  { id: "5", text: "Database changes need a second reviewer", state: "saved", scope: "project" },
  { id: "6", text: "No releases until the audit is over", state: "expired", scope: "project", expires: "18 December" },
  { id: "7", text: "Tests live next to the file they cover", state: "saved", scope: "project" },
  { id: "8", text: "Try the fix on a copy of the data first", state: "saved", scope: "chat" },
  { id: "9", text: "Uses British spelling in docs", state: "paused", scope: "everywhere" },
]

export default function MemoryManagerList() {
  const [memories, setMemories] = React.useState(MEMORIES)
  const [enabled, setEnabled] = React.useState(true)
  return (
    <MemoryManager
      className="max-w-[460px]"
      memories={memories}
      enabled={enabled}
      onEnabledChange={setEnabled}
      project="Fernmail"
      onChange={(id, change) => setMemories((all) => all.map((memory) => (memory.id === id ? { ...memory, ...change } : memory)))}
    />
  )
}
