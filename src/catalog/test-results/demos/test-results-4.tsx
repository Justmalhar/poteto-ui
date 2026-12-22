"use client"

import * as React from "react"
import { TestResults } from "@/components/ai/test-results"
import { DISCOUNT, REST } from "./suite"

export default function TestResultsNarrow() {
  const [state, setState] = React.useState<"error" | "running" | "done">("error")
  return (
    <TestResults
      className="max-w-[320px]"
      tests={state === "running" ? [{ ...DISCOUNT, status: "running" }, ...REST.map((test) => ({ ...test, status: "waiting" as const, touched: undefined }))] : [DISCOUNT, ...REST]}
      status={state === "running" ? "running" : "done"}
      error={state === "error" ? "src/cart/total.ts has a syntax error on line 17." : undefined}
      onRerun={() => {
        setState("running")
        setTimeout(() => setState("done"), 1800)
      }}
    />
  )
}
