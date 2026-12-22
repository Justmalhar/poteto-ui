"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { QualityCostMap } from "@/components/dashboard/quality-cost-map"
import { MODELS } from "@/components/dashboard/quality-cost-map-data"

const STEPS = 14

export default function QualityCostMapLive() {
  const [step, setStep] = React.useState(0)
  const running = step > 0 && step < STEPS

  React.useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setStep((s) => s + 1), 420)
    return () => clearTimeout(timer)
  }, [running, step])

  // Early scores swing. They settle as more answers are graded.
  const samples = 12 + Math.round((step / STEPS) * 148)
  const tuned = { name: "Tuned mini", cost: 1.6, requests: 600, samples, quality: 0.862 + 0.05 * Math.cos(step * 1.3) * (1 - step / STEPS) }

  return (
    <div className="w-full max-w-[720px]">
      <QualityCostMap
        title="Tuned mini, being graded"
        description={`${samples} of 160 answers graded`}
        data={[...MODELS.filter((m) => m.name !== "Tuned mini"), tuned]}
        defaultPinned={["Mini", "Tuned mini"]}
        action={
          <Button size="sm" variant="secondary" disabled={running} onClick={() => setStep(1)}>
            {step === STEPS ? "Grade again" : running ? "Grading" : "Start grading"}
          </Button>
        }
      />
    </div>
  )
}
