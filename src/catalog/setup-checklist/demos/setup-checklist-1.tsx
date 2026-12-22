"use client"

import * as React from "react"
import { SetupChecklist } from "@/components/dashboard/setup-checklist"
import { STEPS } from "../sample"

export default function SetupChecklistProgress() {
  const [steps, setSteps] = React.useState(STEPS)
  const set = (id: string, change: Partial<(typeof STEPS)[number]>) => setSteps((all) => all.map((step) => (step.id === id ? { ...step, ...change } : step)))
  return (
    <div className="w-full max-w-[560px]">
      <SetupChecklist
        steps={steps}
        onAction={(id) => {
          if (id === "slack") return
          set(id, { status: "checking", proof: undefined })
          setTimeout(() => set(id, { status: "done", proof: { know: "214 pages read", try: "Answered with 2 sources", team: "Invite accepted" }[id] }), 1800)
        }}
        onRemind={(id) => set(id, { detail: "Dana was reminded just now. You can carry on without it." })}
        onSkip={(id) => set(id, { status: "skipped" })}
      />
    </div>
  )
}
