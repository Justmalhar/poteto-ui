"use client"

import * as React from "react"
import { ModelRouter, type RouterSplit } from "@/components/ai/model-router"

const MODELS = [
  { id: "reasoning", name: "Reasoning", price: 24, quality: 97 },
  { id: "general", name: "General", price: 6, quality: 89 },
  { id: "fast", name: "Fast", price: 1.2, quality: 76 },
  { id: "local", name: "Local", price: 0, quality: 62 },
]

const PRESETS = [
  { id: "cost", label: "Cost", split: { reasoning: 0, general: 15, fast: 45, local: 40 } },
  { id: "balanced", label: "Balanced", split: { reasoning: 10, general: 45, fast: 35, local: 10 } },
  { id: "quality", label: "Quality", split: { reasoning: 55, general: 40, fast: 5, local: 0 } },
]

export default function ModelRouterFourModels() {
  const [split, setSplit] = React.useState<RouterSplit>(PRESETS[0].split)
  return (
    <div className="flex w-full max-w-[640px] flex-col gap-3">
      <ModelRouter models={MODELS} presets={PRESETS} split={split} onSplitChange={setSplit} />
      <p className="px-1 font-mono text-caption text-muted-foreground">
        {Object.entries(split)
          .map(([id, share]) => `${id} ${share}`)
          .join(", ")}
      </p>
    </div>
  )
}
