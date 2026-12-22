"use client"

import * as React from "react"
import { ExperimentResults } from "@/components/dashboard/experiment-results"
import { experiment, guardrails } from "../sample"

const TEST = experiment(
  { id: "current", name: "Prompt 12", answers: 6120, rate: 0.614 },
  [
    { id: "short", name: "Prompt 13", answers: 6084, rate: 0.655 },
    { id: "examples", name: "Prompt 14", answers: 6097, rate: 0.623 },
  ],
  [
    ["English", 3890, 0.63, { short: 0.672, examples: 0.638 }],
    ["Spanish", 1240, 0.592, { short: 0.64, examples: 0.601 }],
    ["Paid plans", 1610, 0.655, { short: 0.688, examples: 0.67 }],
    ["Voice", 148, 0.52, { short: 0.49, examples: 0.55 }],
  ]
)

export default function ExperimentResultsWin() {
  const [decision, setDecision] = React.useState<string>()
  return (
    <div className="w-full max-w-[760px]">
      <ExperimentResults
        title="Does a shorter prompt solve more chats?"
        description="Support agent, 30 September to 14 October"
        metric="Chats solved without a person"
        needed={5000}
        {...TEST}
        guardrails={guardrails({ current: 0.041, short: 0.036, examples: 0.043 }, { current: 1.4, short: 1.2, examples: 1.5 })}
        decision={decision}
        onShip={() => setDecision("Prompt 13 goes to everyone from now on.")}
        onKeep={() => setDecision("The test ended. Prompt 12 stays.")}
      />
    </div>
  )
}
