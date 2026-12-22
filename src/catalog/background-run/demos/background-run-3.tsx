"use client"

import * as React from "react"
import { FileTextIcon } from "lucide-react"
import { BackgroundRun, type BackgroundRunState } from "@/components/ai/background-run"
import { RunRow } from "@/components/ai/run-card"
import { Button } from "@/components/ui/button"

const SCRIPT: BackgroundRunState[] = [
  { type: "queued", ahead: 1 },
  { type: "running", step: "Collecting 312 reviews", done: 0, total: 3, elapsed: "1 min", remaining: [6, 12] },
  { type: "running", step: "Grouping them by complaint", done: 1, total: 3, elapsed: "4 min", remaining: [3, 6] },
  { type: "needs-you", question: "Should 41 reviews in Spanish count too?", done: 1, total: 3 },
  { type: "running", step: "Writing the summary", done: 2, total: 3, elapsed: "8 min", remaining: [1, 2] },
  { type: "finished", summary: "Late delivery is behind 4 in 10 complaints.", at: "3:18 PM", took: "10 min" },
]

export default function BackgroundRunLive() {
  const [step, setStep] = React.useState(0)
  const [collected, setCollected] = React.useState(false)
  const state = SCRIPT[step]
  const paused = state.type === "needs-you" || state.type === "finished"

  React.useEffect(() => {
    if (paused) return
    const timer = setTimeout(() => setStep((current) => current + 1), 2400)
    return () => clearTimeout(timer)
  }, [step, paused])

  return (
    <div className="flex min-h-[250px] w-full max-w-[440px] flex-col gap-3">
      <BackgroundRun
        title="What customers complain about"
        state={state.type === "finished" ? { ...state, collected } : state}
        onAnswer={() => setStep(4)}
        onCollect={() => setCollected(true)}
      >
        <RunRow icon={<FileTextIcon aria-hidden className="size-4 text-ink-3" />} title="complaints-november.md" meta="3 pages" />
      </BackgroundRun>
      {collected && (
        <Button
          variant="outline"
          size="sm"
          className="self-center"
          onClick={() => {
            setCollected(false)
            setStep(0)
          }}
        >
          Replay
        </Button>
      )}
    </div>
  )
}
