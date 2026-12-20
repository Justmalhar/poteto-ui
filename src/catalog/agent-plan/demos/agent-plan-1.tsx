"use client"

import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AgentPlan, type AgentPlanStep } from "@/components/ai/agent-plan"
import { usePlayhead } from "@/components/ai/tool-call"

const PLAN = [
  { label: "Read the failing test output", ms: 1100 },
  { label: "Find where invoices are rounded", ms: 1600 },
  { label: "Reproduce the off by one cent bug", ms: 1300 },
  { label: "Round once, at the line item", ms: 1800 },
  { label: "Update the proration tests", ms: 1200 },
  { label: "Run the billing test suite", ms: 1500 },
  { label: "Write up the change", ms: 900 },
]
const STARTS = PLAN.map((_, i) => PLAN.slice(0, i).reduce((sum, step) => sum + step.ms, 0))
const TOTAL = STARTS[PLAN.length - 1] + PLAN[PLAN.length - 1].ms

export default function AgentPlanLive() {
  const { t, replay } = usePlayhead(TOTAL + 400)
  const steps: AgentPlanStep[] = PLAN.map(({ label, ms }, i) => {
    const local = t - STARTS[i]
    if (local >= ms) return { label, status: "done", elapsed: ms / 1000 }
    if (local >= 0) return { label, status: "running", elapsed: local / 1000 }
    return { label, status: "pending" }
  })
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-xl bg-card p-5">
      <AgentPlan title="Fix invoice rounding" steps={steps} />
      <Button variant="secondary" size="sm" className="self-start" onClick={replay}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
