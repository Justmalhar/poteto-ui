"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MemoryChips, type Memory } from "@/components/ai/memory-chips"

const TURN: Memory[] = [
  { id: "t1", text: "Vegetarian, eats eggs" },
  { id: "t2", text: "Cooking for two on weeknights" },
  { id: "t3", text: "Allergic to peanuts" },
]

export default function MemoryChipsDuringTurn() {
  const [count, setCount] = React.useState(0)
  const [forgotten, setForgotten] = React.useState<string[]>([])
  const [run, setRun] = React.useState(0)
  React.useEffect(() => {
    const timer = window.setInterval(() => setCount((c) => Math.min(TURN.length, c + 1)), 900)
    return () => window.clearInterval(timer)
  }, [run])

  const memories = TURN.slice(0, count).filter((m) => !forgotten.includes(m.id))
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        Here are five quick dinners for two, all vegetarian and peanut free. I will keep these preferences for next time.
      </p>
      <MemoryChips
        memories={memories}
        undoWindow={4000}
        onForget={(id) => setForgotten((f) => [...f, id])}
        className="min-h-[60px]"
      />
      <Button variant="secondary" size="sm" className="self-start" onClick={() => {
          setCount(0)
          setForgotten([])
          setRun((r) => r + 1)
        }}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
