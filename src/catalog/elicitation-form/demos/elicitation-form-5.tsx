"use client"

import * as React from "react"
import { ElicitationForm, type ElicitationStatus } from "@/components/ai/elicitation-form"

const REQUEST = { message: "Which branch should the release use?", requestedSchema: { type: "object" as const, properties: { branch: { type: "string" as const, title: "Branch", default: "release/4.2" } }, required: ["branch"] } }

export default function ElicitationFormOutcomes() {
  const [reopened, setReopened] = React.useState<string[]>([])
  const settled: ElicitationStatus[] = ["accepted", "declined", "cancelled", "expired"]
  return (
    <div className="flex w-full max-w-[480px] flex-col gap-2">
      {settled.map((status) => (
        <ElicitationForm
          key={status}
          server={{ name: "Harbor CI" }}
          tool="Cut a release"
          request={REQUEST}
          status={reopened.includes(status) ? "pending" : status}
          onRespond={() => setReopened((prev) => prev.filter((entry) => entry !== status))}
          onReopen={() => setReopened((prev) => [...prev, status])}
        />
      ))}
    </div>
  )
}
