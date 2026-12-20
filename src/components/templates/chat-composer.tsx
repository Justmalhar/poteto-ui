"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { ContextRing } from "@/components/ai/context-meter"
import { ModelPicker, type ModelOption } from "@/components/ai/model-picker"

const MODELS: ModelOption[] = [
  { id: "poteto-large", name: "Poteto Large", description: "Best for code and long answers" },
  { id: "poteto-fast", name: "Poteto Fast", description: "Quick replies for everyday questions" },
  { id: "poteto-mini", name: "Poteto Mini", description: "Lowest cost, short context" },
]

const modelName = (id: string) => MODELS.find((model) => model.id === id)?.name ?? MODELS[0].name

type ChatComposerProps = {
  model: string
  onModelChange: (id: string) => void
  usedK: number
  busy: boolean
  onSubmit: (value: string) => void
  onStop: () => void
  placeholder?: string
  autoFocus?: boolean
}

function ChatComposer({ model, onModelChange, usedK, busy, onSubmit, onStop, placeholder, autoFocus }: ChatComposerProps) {
  return (
    <Composer
      status={busy ? "streaming" : "idle"}
      onSubmit={onSubmit}
      onStop={onStop}
      placeholder={placeholder}
      autoFocus={autoFocus}
      tools={<ContextRing used={usedK} window={128} />}
      model={<ModelPicker models={MODELS} value={model} onValueChange={onModelChange} align="end" />}
    />
  )
}

export { ChatComposer, MODELS, modelName }
export type { ChatComposerProps }
