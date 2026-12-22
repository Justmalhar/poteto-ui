"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { HumanHandoff, type HandoffState, type HandoffSummary } from "@/components/ai/human-handoff"

const TOM = { name: "Tom Aldous", role: "Billing team" }

function next(state: HandoffState): HandoffState | null {
  if (state.type === "waiting") return state.position > 1 ? { ...state, position: state.position - 1 } : { type: "joining", person: TOM }
  if (state.type === "joining") return { type: "active", person: TOM }
  if (state.type === "active") return { type: "returned", person: TOM }
  return null
}

export default function HumanHandoffCustomer() {
  const [state, setState] = React.useState<HandoffState>({ type: "offered" })
  const [summary, setSummary] = React.useState<HandoffSummary>({ text: "Charged twice for November on the card ending 4410. The bank asks for a letter from us." })
  React.useEffect(() => {
    const after = next(state)
    if (!after) return
    const timer = setTimeout(() => setState(after), 2400)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-3">
      <HumanHandoff
        state={state}
        customer={{ name: "Priya Raman" }}
        reason="Only the billing team can write to your bank."
        summary={summary}
        onSummaryChange={(text) => setSummary({ text, corrected: true })}
        onRequest={() => setState({ type: "waiting", position: 3, wait: "2 min" })}
        onCancel={() => setState({ type: "offered" })}
        onEmail={(address) => setState({ type: "email", address })}
      />
      {(state.type === "returned" || state.type === "email") && (
        <Button variant="outline" size="sm" onClick={() => setState({ type: "offered" })}>
          Play again
        </Button>
      )}
    </div>
  )
}
