"use client"

import * as React from "react"
import { ExperimentResults } from "@/components/dashboard/experiment-results"
import { experiment, guardrails } from "../sample"

export default function ExperimentResultsGuardrail() {
  const [decision, setDecision] = React.useState<string>()
  return (
    <div className="w-full max-w-[760px]">
      <ExperimentResults
        title="Should every chat think longer?"
        description="Research agent, 6 to 13 October"
        metric="Answers rated good"
        needed={3000}
        {...experiment({ id: "short", name: "Short thinking", answers: 3410, rate: 0.742 }, [{ id: "long", name: "Long thinking", answers: 3388, rate: 0.793 }])}
        guardrails={guardrails({ short: 0.064, long: 0.109 }, { short: 1.8, long: 1.9 })}
        decision={decision}
        onShip={() => setDecision("Long thinking goes to everyone, over the cost limit.")}
        onKeep={() => setDecision("The test ended. Short thinking stays.")}
      />
    </div>
  )
}
