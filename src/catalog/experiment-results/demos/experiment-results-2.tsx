"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ExperimentResults } from "@/components/dashboard/experiment-results"
import { experiment, guardrails } from "../sample"

// Answers per arm and the two shares, as the test goes on. The early lead shrinks, as early leads do.
const DAYS: [number, number, number][] = [
  [620, 0.58, 0.655],
  [1180, 0.585, 0.641],
  [1800, 0.59, 0.636],
  [2300, 0.592, 0.632],
  [3000, 0.592, 0.631],
  [4100, 0.593, 0.63],
]

export default function ExperimentResultsLive() {
  const [day, setDay] = React.useState(2)
  const [running, setRunning] = React.useState(false)
  React.useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => (day < DAYS.length - 1 ? setDay(day + 1) : setRunning(false)), 900)
    return () => clearTimeout(timer)
  }, [running, day])
  const [answers, before, after] = DAYS[day]
  return (
    <div className="w-full max-w-[760px]">
      <ExperimentResults
        title="Is the new model better at refunds?"
        description="Billing agent, half of all chats each"
        metric="Refunds handled right the first time"
        needed={2000}
        {...experiment({ id: "mini", name: "Mini", answers, rate: before }, [{ id: "standard", name: "Standard", answers, rate: after }])}
        guardrails={guardrails({ mini: 0.025, standard: 0.027 }, { mini: 0.9, standard: 0.9 })}
        action={
          <Button
            size="sm"
            variant="secondary"
            disabled={running}
            onClick={() => {
              setDay(0)
              setRunning(true)
            }}
          >
            {running ? "Collecting" : "Play the test"}
          </Button>
        }
      />
    </div>
  )
}
