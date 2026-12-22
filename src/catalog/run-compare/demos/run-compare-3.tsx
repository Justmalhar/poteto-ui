"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RunCompare, type CompareRun } from "@/components/dashboard/run-compare"
import { RUN_13, RUN_14 } from "@/catalog/run-compare/runs"

export default function RunCompareLive() {
  const [seconds, setSeconds] = React.useState(3)
  const total = RUN_14.steps.reduce((sum, step) => sum + step.duration, 0)

  // A scripted run. Your event stream sends the steps instead.
  React.useEffect(() => {
    if (seconds >= total) return
    const id = setTimeout(() => setSeconds(seconds + 0.5), 500)
    return () => clearTimeout(id)
  }, [seconds, total])

  const b = React.useMemo<CompareRun>(() => {
    if (seconds >= total) return RUN_14
    const steps = RUN_14.steps.flatMap((step, i) => {
      const into = seconds - RUN_14.steps.slice(0, i).reduce((sum, done) => sum + done.duration, 0)
      if (into <= 0) return []
      return into < step.duration ? [{ ...step, duration: into, output: undefined, tokens: undefined, cost: undefined, status: "running" as const }] : [step]
    })
    return { ...RUN_14, status: "running", outcome: `Working on ${steps.at(-1)?.name}.`, steps }
  }, [seconds, total])

  return (
    <div className="flex w-full max-w-[960px] flex-col items-center gap-3">
      <RunCompare title="Move the invoice export to API v2" description="Run 14 against the last good run" a={RUN_13} b={b} />
      <Button variant="outline" size="sm" onClick={() => setSeconds(3)}>
        <RotateCcwIcon aria-hidden data-icon="inline-start" />
        Run it again
      </Button>
    </div>
  )
}
