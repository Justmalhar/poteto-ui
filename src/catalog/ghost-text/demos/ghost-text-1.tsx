"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { GhostText } from "@/components/ai/ghost-text"
import { ProviderIcon } from "@/components/ai/icons"
import { ModelPicker } from "@/components/ai/model-picker"

const MODELS = [{ id: "opus", name: "Claude Opus 5.6", icon: <ProviderIcon provider="claude" /> }]
const START = "Compare churn in the Nordics with last quarter"

export default function GhostTextComposer() {
  const [draft, setDraft] = React.useState(START)
  return (
    <GhostText value={draft} suggestion={{ for: START, text: ", split by plan, and say which change is too small to matter" }} className="max-w-[560px]">
      <Composer value={draft} onValueChange={setDraft} model={<ModelPicker models={MODELS} />} />
    </GhostText>
  )
}
