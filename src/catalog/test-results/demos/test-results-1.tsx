"use client"

import * as React from "react"
import { TestResults, type TestResult } from "@/components/ai/test-results"
import { DISCOUNT, REST, ROUNDING } from "./suite"

export default function TestResultsBroken() {
  const [tests, setTests] = React.useState<TestResult[]>([DISCOUNT, ROUNDING, ...REST])
  const [running, setRunning] = React.useState(false)
  // A second run finds the same failures. A fix by the agent clears the two it caused.
  const run = (ids: string[], fixed: boolean) => {
    setRunning(true)
    setTests((all) => all.map((test) => (ids.includes(test.id) ? { ...test, status: "running" } : test)))
    setTimeout(() => {
      setTests((all) => all.map((test) => (ids.includes(test.id) ? { ...test, status: fixed ? "passed" : "failed", error: fixed ? undefined : test.error } : test)))
      setRunning(false)
    }, 1800)
  }
  return (
    <TestResults
      className="max-w-[600px]"
      tests={tests}
      morePassed={402}
      status={running ? "running" : "done"}
      duration={running ? undefined : "48 s"}
      onRerun={(ids) => run(ids, false)}
      onFix={(ids) => run(ids, true)}
    />
  )
}
