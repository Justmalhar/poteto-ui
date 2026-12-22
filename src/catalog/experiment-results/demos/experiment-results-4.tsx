"use client"

import * as React from "react"
import { ExperimentResults } from "@/components/dashboard/experiment-results"
import { experiment, guardrails } from "../sample"

const TEST = experiment(
  { id: "polite", name: "Formal tone", answers: 5210, rate: 0.688 },
  [{ id: "warm", name: "Friendly tone", answers: 5194, rate: 0.718 }],
  [
    ["English", 3320, 0.69, { warm: 0.744 }],
    ["French", 910, 0.68, { warm: 0.699 }],
    ["German", 960, 0.69, { warm: 0.641 }],
  ]
)

export default function ExperimentResultsGroup() {
  const [decision, setDecision] = React.useState<string>()
  return (
    <div className="w-full max-w-[760px]">
      <ExperimentResults
        title="Does a friendly tone help?"
        description="Support agent, 1 to 14 October"
        metric="Answers rated good"
        needed={5000}
        {...TEST}
        guardrails={guardrails({ polite: 0.038, warm: 0.039 }, { polite: 1.3, warm: 1.3 })}
        decision={decision}
        onShip={() => setDecision("The friendly tone goes to everyone.")}
        onKeep={() => setDecision("The test ended. The formal tone stays.")}
      />
    </div>
  )
}
