"use client"

import { Composer } from "@/components/ai/composer"
import { ModelPicker } from "@/components/ai/model-picker"

const MODELS = [
  { id: "opus", name: "Opus 5.5", description: "Deepest reasoning" },
  { id: "sonnet", name: "Sonnet 5.5", description: "Fast and capable" },
  { id: "haiku", name: "Haiku 5.5", description: "Quickest replies" },
]

export default function ComposerToolbar() {
  return (
    <div className="w-full max-w-[560px]">
      <Composer
        placeholder="Ask Poteto anything"
        onFiles={() => {}}
        onMic={() => {}}
        model={<ModelPicker models={MODELS} defaultValue="sonnet" />}
      />
    </div>
  )
}
