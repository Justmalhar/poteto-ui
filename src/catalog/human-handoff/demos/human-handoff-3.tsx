"use client"

import * as React from "react"
import { HumanHandoff, type HandoffState } from "@/components/ai/human-handoff"

export default function HumanHandoffClosed() {
  const [state, setState] = React.useState<HandoffState>({ type: "closed", back: "tomorrow at 9 AM" })
  const [summary, setSummary] = React.useState({ text: "The heating in flat 12 has been off since Tuesday.", corrected: true })
  return (
    <HumanHandoff
      className="max-w-[300px]"
      state={state}
      customer={{ name: "Kwame Boateng" }}
      reason="A repair needs a visit."
      summary={summary}
      onSummaryChange={(text) => setSummary({ text, corrected: true })}
      onEmail={(address) => setState({ type: "email", address, by: "10 AM tomorrow" })}
    />
  )
}
