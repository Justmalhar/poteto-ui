"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { HumanHandoff, type HandoffState, type HandoffSummary } from "@/components/ai/human-handoff"

const NOOR = { name: "Noor Haddad", role: "Orders team" }
const WAITING: HandoffState = { type: "waiting", position: 2, wait: "4 min" }
const SUMMARY: HandoffSummary = { text: "Order 10511 arrived with a cracked lamp. Dana wants a new one before Friday, not a refund." }

export default function HumanHandoffBothSides() {
  const [state, setState] = React.useState<HandoffState>(WAITING)
  const [summary, setSummary] = React.useState(SUMMARY)
  React.useEffect(() => {
    if (state.type !== "joining") return
    const timer = setTimeout(() => setState({ type: "active", person: NOOR }), 1600)
    return () => clearTimeout(timer)
  }, [state])
  const shared = { state, summary, customer: { name: "Dana Whitfield" }, reason: "A replacement this fast needs a person to approve it." }
  const over = state.type === "returned" || state.type === "email" || state.type === "offered"
  return (
    <div className="@container flex w-full max-w-[840px] flex-col items-center gap-4">
      <div className="grid w-full items-start gap-x-4 gap-y-6 @2xl:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="px-4 text-caption text-muted-foreground">What Dana sees</p>
          <HumanHandoff
            {...shared}
            email="dana@whitfield.example"
            onSummaryChange={(text) => setSummary({ text, corrected: true })}
            onRequest={() => setState(WAITING)}
            onCancel={() => setState({ type: "offered" })}
            onEmail={(address) => setState({ type: "email", address, by: "6 PM today" })}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <p className="px-4 text-caption text-muted-foreground">What the team sees</p>
          <HumanHandoff
            {...shared}
            side="staff"
            tried={["Checked stock: 6 lamps in Leeds", "Offered a refund of $58.15"]}
            onTake={() => setState({ type: "joining", person: NOOR })}
            onReturn={(note) => setState({ type: "returned", person: NOOR, note })}
          />
        </div>
      </div>
      {over && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setState(WAITING)
            setSummary(SUMMARY)
          }}
        >
          Start again
        </Button>
      )}
    </div>
  )
}
