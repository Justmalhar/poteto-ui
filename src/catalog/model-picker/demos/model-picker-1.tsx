"use client"

import * as React from "react"
import { ModelPicker } from "@/components/ai/model-picker"

const MODELS = [
  { id: "opus-5-5", name: "Opus 5.5", description: "Deepest reasoning for hard problems" },
  { id: "sonnet-5-5", name: "Sonnet 5.5", description: "Balanced speed and quality" },
  { id: "haiku-5-5", name: "Haiku 5.5", description: "Fastest, for quick answers" },
  { id: "fable-5-2", name: "Fable 5.2", description: "Long-form writing and story" },
]

export default function ModelPickerBasic() {
  const [model, setModel] = React.useState("sonnet-5-5")
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-card p-6">
      <ModelPicker models={MODELS} value={model} onValueChange={setModel} side="bottom" />
      <p className="text-caption text-muted-foreground">
        Replies will use <span className="text-foreground">{MODELS.find((m) => m.id === model)?.name}</span>
      </p>
    </div>
  )
}
