"use client"

import * as React from "react"
import { DatabaseIcon, HashIcon, ShoppingBagIcon } from "lucide-react"
import { RunReceipt, type EffectState, type RunEffect } from "@/components/ai/run-receipt"

const EFFECTS: RunEffect[] = [
  { id: "s1", app: "Shop", label: "Lowered the price of 12 lamps by 15 percent", state: { type: "undo-failed", reason: "Two lamps sold at the new price." } },
  { id: "s2", app: "Shop", label: "Hid 3 lamps that are out of stock", state: { type: "undone" } },
  { id: "d1", app: "Stock database", label: "Updated 12 rows", state: { type: "expired", at: "4:10 PM" } },
  { id: "h1", app: "Team chat", label: "Post the changes in the shop channel", state: { type: "not-done", reason: "The agent is not a member of that channel." } },
]

const ICONS = { Shop: <ShoppingBagIcon />, "Stock database": <DatabaseIcon />, "Team chat": <HashIcon /> }

export default function RunReceiptPartial() {
  const [effects, setEffects] = React.useState(EFFECTS)
  const set = (id: string, state: EffectState) => setEffects((all) => all.map((effect) => (effect.id === id ? { ...effect, state } : effect)))
  return (
    <RunReceipt
      className="max-w-[460px]"
      effects={effects}
      icons={ICONS}
      onUndo={(id) => {
        set(id, { type: "undoing" })
        setTimeout(() => set(id, { type: "undone" }), 900)
      }}
      onRetry={(id) => set(id, { type: "undoable", until: "6:15 PM" })}
    />
  )
}
