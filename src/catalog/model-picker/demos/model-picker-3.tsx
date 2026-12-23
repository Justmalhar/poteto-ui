"use client"

import * as React from "react"
import { ModelPicker, type ModelOption } from "@/components/ai/model-picker"

export default function ModelPickerUnavailable() {
  const [unlocked, setUnlocked] = React.useState(false)
  const models: ModelOption[] = [
    { id: "core", name: "Alder Core", description: "Good at most things", priceLabel: "1 cent a reply" },
    { id: "swift", name: "Alder Swift", description: "Short answers, right away", priceLabel: "Free" },
    {
      id: "deep",
      name: "Alder Deep",
      description: "Takes its time on hard problems",
      priceLabel: "6 cents a reply",
      unavailable: unlocked ? undefined : { kind: "locked", reason: "Part of the Team plan", action: { label: "Upgrade", onSelect: () => setUnlocked(true) } },
    },
    { id: "vision", name: "Alder Vision", unavailable: { kind: "down", reason: "Not answering since 9:40. We are on it." } },
  ]
  return (
    <div className="rounded-xl bg-card p-6">
      <ModelPicker models={models} defaultValue="core" side="bottom" />
    </div>
  )
}
