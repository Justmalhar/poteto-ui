"use client"

import * as React from "react"
import { Attachments, type ComposerAttachment } from "@/components/ai/attachments"
import { Composer } from "@/components/ai/composer"
import { ProviderIcon } from "@/components/ai/icons"
import { ModelPicker } from "@/components/ai/model-picker"

const MODELS = [
  { id: "opus", name: "Claude Opus 5.5", icon: <ProviderIcon provider="claude" /> },
  { id: "gpt", name: "GPT", icon: <ProviderIcon provider="openai" /> },
  { id: "gemini", name: "Gemini Pro", icon: <ProviderIcon provider="gemini" /> },
  { id: "deepseek", name: "DeepSeek", icon: <ProviderIcon provider="deepseek" /> },
]

export default function ComposerToolbar() {
  const [files, setFiles] = React.useState<ComposerAttachment[]>([])
  const [model, setModel] = React.useState(MODELS[0].id)
  const [sent, setSent] = React.useState("")
  const nextId = React.useRef(0)
  return (
    <div className="w-full max-w-[560px]">
      <Composer
        model={<ModelPicker models={MODELS} value={model} onValueChange={setModel} />}
        onFiles={(added) => {
          const items = added.map(({ name, size }) => ({ id: String(++nextId.current), name, size }))
          setFiles((current) => [...current, ...items])
        }}
        attachments={files.length ? <Attachments items={files} onRemove={(id) => setFiles(files.filter((file) => file.id !== id))} /> : null}
        onSubmit={(text) => {
          setSent(`${MODELS.find((item) => item.id === model)?.name} preview: ${text}`)
          setFiles([])
        }}
      />
      <p aria-live="polite" className="mt-2 truncate px-2 text-caption text-muted-foreground empty:hidden">{sent}</p>
    </div>
  )
}
