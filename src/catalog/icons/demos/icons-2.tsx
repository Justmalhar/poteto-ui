"use client"

import { ProviderIcon } from "@/components/ai/icons"
import { ModelPicker } from "@/components/ai/model-picker"

export default function ProviderPicker() {
  return (
    <ModelPicker
      models={[
        { id: "opus", name: "Claude Opus", icon: <ProviderIcon provider="claude" /> },
        { id: "gpt", name: "GPT", icon: <ProviderIcon provider="openai" /> },
        { id: "gemini", name: "Gemini Pro", icon: <ProviderIcon provider="gemini" /> },
      ]}
    />
  )
}
