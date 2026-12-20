"use client"

import * as React from "react"
import { AgentThinking } from "@/components/ai/agent-thinking"

const STEPS = ["Thinking", "Searching the codebase", "Reading auth/session.ts", "Writing the fix"]

export default function AgentThinkingSteps() {
  const [step, setStep] = React.useState(0)
  const [run, setRun] = React.useState(0)
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (step < STEPS.length - 1) setStep(step + 1)
      else {
        setStep(0)
        setRun((r) => r + 1)
      }
    }, 2200)
    return () => clearTimeout(timer)
  }, [step])
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl bg-card p-5">
      <AgentThinking key={run} label={STEPS[step]} />
      <AgentThinking variant="pulse" tone="muted" shimmer={false} showTimer={false} label="Waiting for approval" />
    </div>
  )
}
