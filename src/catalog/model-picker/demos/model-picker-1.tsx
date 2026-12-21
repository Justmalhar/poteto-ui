"use client"

import * as React from "react"
import { ProviderIcon } from "@/components/ai/icons"
import { ModelPicker } from "@/components/ai/model-picker"

const MODELS = [
  { id: "opus-5-5", name: "Claude Opus 5.5", icon: <ProviderIcon provider="claude" />, description: "Deepest reasoning for hard problems" },
  { id: "sonnet-5-5", name: "Claude Sonnet", icon: <ProviderIcon provider="claude" />, description: "Balanced speed and quality" },
  { id: "gpt", name: "GPT", icon: <ProviderIcon provider="openai" />, description: "Writing and analysis" },
  { id: "gemini", name: "Gemini Pro", icon: <ProviderIcon provider="gemini" />, description: "Long documents and images" },
]

export default function ModelPickerBasic() {
  const [model, setModel] = React.useState("opus-5-5")
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-card p-6">
      <ModelPicker models={MODELS} value={model} onValueChange={setModel} side="bottom" />
      <p className="text-caption text-muted-foreground">
        Replies will use <span className="text-foreground">{MODELS.find((m) => m.id === model)?.name}</span>
      </p>
    </div>
  )
}
