"use client"

import * as React from "react"
import { MemoryManager, type ManagedMemory, type MemoryComparison } from "@/components/ai/memory-manager"

const MEMORIES: ManagedMemory[] = [
  { id: "seat-1", text: "Prefers an aisle seat", state: "saved", scope: "everywhere", origin: "You said this on 4 March", conflictsWith: "seat-2" },
  { id: "seat-2", text: "Prefers a window seat", state: "saved", scope: "everywhere", origin: "From Trip to Porto, 12 December" },
  { id: "home", text: "Moved to Utrecht in November", state: "proposed", scope: "everywhere", origin: "You mentioned it today" },
  {
    id: "food",
    text: "Allergic to peanuts",
    state: "saved",
    scope: "everywhere",
    origin: "You said this in Dinner for six, 2 October.",
    uses: [
      { id: "u1", label: "Restaurants near the hotel in Porto", when: "12 Dec" },
      { id: "u2", label: "A snack list for the train", when: "3 Dec" },
    ],
  },
  { id: "budget", text: "Hotel budget is $140 a night", state: "saved", scope: "project", origin: "You set this when you planned Porto.", expires: "1 March" },
  { id: "tone", text: "Wants short answers", state: "paused", scope: "everywhere", origin: "You asked for this on 20 May." },
]

const COMPARISON: MemoryComparison = {
  question: "What should I pack to eat on the train?",
  answers: {
    with: "Rice crackers, dried mango and a cheese roll. All of them are free of peanuts.",
    without: "Trail mix, a peanut bar and an apple keep well for hours.",
  },
}

export default function MemoryManagerReview() {
  const [memories, setMemories] = React.useState(MEMORIES)
  const [enabled, setEnabled] = React.useState(true)
  const [comparison, setComparison] = React.useState<MemoryComparison>()
  return (
    <MemoryManager
      className="max-w-[500px]"
      memories={memories}
      enabled={enabled}
      onEnabledChange={setEnabled}
      project="Trip to Porto"
      defaultOpenId="food"
      onChange={(id, change) => setMemories((all) => all.map((memory) => (memory.id === id ? { ...memory, ...change } : memory)))}
      onResolve={(keep, drop) =>
        setMemories((all) =>
          all.map((memory) =>
            drop.includes(memory.id) ? { ...memory, state: "forgotten", conflictsWith: undefined } : keep.includes(memory.id) ? { ...memory, conflictsWith: undefined } : memory
          )
        )
      }
      comparison={comparison}
      onCompare={() => {
        setComparison({ question: COMPARISON.question })
        setTimeout(() => setComparison(COMPARISON), 1400)
      }}
    />
  )
}
