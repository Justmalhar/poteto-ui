"use client"

import * as React from "react"
import { ExperimentResults } from "@/components/dashboard/experiment-results"
import { experiment, guardrails } from "../sample"

export default function ExperimentResultsTie() {
  const [decision, setDecision] = React.useState<string>()
  return (
    <div className="w-full max-w-[360px]">
      <ExperimentResults
        title="Do two extra examples help?"
        description="Triage agent, 14 days"
        metric="Tickets sent to the right team"
        needed={8000}
        {...experiment({ id: "two", name: "Two examples", answers: 8240, rate: 0.911 }, [{ id: "four", name: "Four examples", answers: 8195, rate: 0.913 }])}
        guardrails={guardrails({ two: 0.04, four: 0.043 }, { two: 0.6, four: 0.6 })}
        decision={decision}
        onKeep={() => setDecision("The test ended. Two examples stay.")}
      />
    </div>
  )
}
