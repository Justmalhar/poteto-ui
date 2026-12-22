"use client"

import * as React from "react"
import { CalendarIcon, MailIcon, TicketIcon } from "lucide-react"
import { RunReceipt, type EffectState, type RunEffect } from "@/components/ai/run-receipt"

const EFFECTS: RunEffect[] = [
  { id: "c1", app: "Calendar", label: "Moved the Calder review to Thursday, 2 PM", state: { type: "undoable" } },
  { id: "c2", app: "Calendar", label: "Declined the Friday stand-up", state: { type: "undoable" } },
  { id: "m1", app: "Mail", label: "Sent the new agenda to 4 people", state: { type: "permanent", reason: "Already delivered, so it cannot be undone" } },
  { id: "t1", app: "Tickets", label: "Closed 3 duplicate tickets", state: { type: "undoable", until: "5:40 PM" } },
]

const ICONS = { Calendar: <CalendarIcon />, Mail: <MailIcon />, Tickets: <TicketIcon /> }

const READS = [
  { app: "Calendar", label: "This week for 5 people" },
  { app: "Mail", label: "Thread: Calder review" },
  { app: "Tickets", label: "28 open tickets" },
]

export default function RunReceiptUndo() {
  const [effects, setEffects] = React.useState(EFFECTS)
  const set = (id: string, state: EffectState) => setEffects((all) => all.map((effect) => (effect.id === id ? { ...effect, state } : effect)))
  return (
    <RunReceipt
      className="max-w-[460px]"
      effects={effects}
      reads={READS}
      icons={ICONS}
      onUndo={(id) => {
        set(id, { type: "undoing" })
        setTimeout(() => set(id, { type: "undone" }), 900)
      }}
    />
  )
}
