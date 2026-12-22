"use client"

import * as React from "react"
import { TestResults, type TestResult } from "@/components/ai/test-results"
import { DISCOUNT, REST } from "./suite"

const FINAL: TestResult[] = [...REST.filter((test) => !test.touched).slice(3), DISCOUNT, ...REST.filter((test) => !test.touched).slice(0, 3)]
const START: TestResult[] = FINAL.map((test) => ({ ...test, status: "waiting", duration: undefined }))

export default function TestResultsLive() {
  const [step, setStep] = React.useState(-1)
  const [stopped, setStopped] = React.useState(false)
  const over = step >= FINAL.length
  React.useEffect(() => {
    if (stopped || over) return
    const timer = setTimeout(() => setStep(step + 1), step < 0 ? 600 : 900)
    return () => clearTimeout(timer)
  }, [step, stopped, over])
  const tests = START.map((test, index): TestResult => (index < step ? FINAL[index] : index === step && !stopped ? { ...test, status: "running" } : test))
  return (
    <div className="flex min-h-[520px] w-full max-w-[520px] flex-col">
      <TestResults
        tests={tests}
        status={stopped ? "stopped" : over ? "done" : "running"}
        duration={over ? "7 s" : undefined}
        onStop={() => setStopped(true)}
        onRerun={() => {
          setStopped(false)
          setStep(0)
        }}
      />
    </div>
  )
}
