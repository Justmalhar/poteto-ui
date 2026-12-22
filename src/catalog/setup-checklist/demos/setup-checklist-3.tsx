"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { SetupChecklist, type SetupStep } from "@/components/dashboard/setup-checklist"
import { STEPS } from "../sample"

const LAST: SetupStep[] = STEPS.map((step) => (step.id === "know" ? { ...step, status: "done", proof: "214 pages read" } : step.id === "slack" ? { ...step, status: "done", proof: "Posting to #support" } : step))

export default function SetupChecklistFinish() {
  const [steps, setSteps] = React.useState(LAST)
  const [here, setHere] = React.useState(true)
  const set = (id: string, change: Partial<SetupStep>) => setSteps((all) => all.map((step) => (step.id === id ? { ...step, ...change } : step)))
  if (!here) {
    return (
      <Button
        variant="secondary"
        className="bg-card"
        onClick={() => {
          setSteps(LAST)
          setHere(true)
        }}
      >
        Bring setup back
      </Button>
    )
  }
  return (
    <div className="w-full max-w-[560px]">
      <SetupChecklist
        steps={steps}
        finishedDetail="It answered “How do I change my plan?” with 2 sources from your help center."
        onAction={(id) => {
          set(id, { status: "checking", proof: id === "try" ? "Waiting for an answer with a source" : undefined })
          setTimeout(() => set(id, { status: "done", proof: id === "try" ? "Answered with 2 sources" : "Invite accepted" }), 1800)
        }}
        onSkip={(id) => set(id, { status: "skipped" })}
        onLeave={() => setHere(false)}
      />
    </div>
  )
}
