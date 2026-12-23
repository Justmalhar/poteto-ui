"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { AgentPlan, type AgentPlanStep } from "@/components/ai/agent-plan"

export default function AgentPlanChanges() {
  const [allowed, setAllowed] = React.useState(false)
  const [finished, setFinished] = React.useState(false)

  React.useEffect(() => {
    if (!allowed) return
    const timer = setTimeout(() => setFinished(true), 1800)
    return () => clearTimeout(timer)
  }, [allowed])

  const publish: AgentPlanStep = finished
    ? { label: "Publish to the staging site", status: "done", elapsed: 9.2 }
    : allowed
      ? { label: "Publish to the staging site", status: "running", elapsed: 1.4 }
      : {
          label: "Publish to the staging site",
          status: "blocked",
          reason: "The agent has no right to deploy here.",
          action: (
            <Button size="xs" onClick={() => setAllowed(true)}>
              Allow once
            </Button>
          ),
        }

  return (
    <div className="w-full max-w-md rounded-xl bg-card p-5">
      <AgentPlan
        title="Refresh the pricing page"
        steps={[
          { label: "Read the new price list", status: "done", elapsed: 3.1 },
          { label: "Convert prices to euros", status: "skipped", reason: "The list already has euro prices." },
          { label: "Update the plan cards", status: "done", elapsed: 22.8 },
          { label: "Fix the yearly toggle", status: "done", elapsed: 14.6, added: true, reason: "It still showed last year's discount." },
          publish,
          { label: "Ask Priya to review", status: finished ? "done" : "pending", elapsed: 0.8 },
        ]}
      />
    </div>
  )
}
