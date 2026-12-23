"use client"

import { ModelPicker } from "@/components/ai/model-picker"

const MODELS = [
  { id: "opus-5-6", name: "Opus 5.6", description: "Thinks longest before answering" },
  { id: "sonnet-5-5", name: "Sonnet 5.5", description: "Thinks when it helps" },
  { id: "haiku-5-5", name: "Haiku 5.5", description: "Answers right away" },
]

export default function ModelPickerEffort() {
  return (
    <div className="rounded-xl bg-card p-6">
      <ModelPicker models={MODELS} defaultValue="opus-5-6" defaultEffort="medium" side="bottom" />
    </div>
  )
}
