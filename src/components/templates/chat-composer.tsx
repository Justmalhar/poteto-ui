"use client"

import * as React from "react"
import { Attachments, type ComposerAttachment } from "@/components/ai/attachments"
import { ProviderIcon } from "@/components/ai/icons"
import { PotetoMark } from "@/components/templates/poteto-mark"
import { Composer } from "@/components/ai/composer"
import { ComposerPanel, ComposerPanelContext, ComposerPanelGroup } from "@/components/ai/composer-panel"
import { ModelPicker, type ModelOption } from "@/components/ai/model-picker"

const MODELS: ModelOption[] = [
  { id: "claude-opus", name: "Claude Opus 5.6", icon: <ProviderIcon provider="claude" />, description: "Complex reasoning and code" },
  { id: "gpt", name: "GPT", icon: <ProviderIcon provider="openai" />, description: "Writing and analysis" },
  { id: "gemini", name: "Gemini Pro", icon: <ProviderIcon provider="gemini" />, description: "Long documents and images" },
  { id: "poteto-large", name: "Poteto Large", icon: <PotetoMark className="text-signal" />, description: "Best for code and long answers" },
  { id: "poteto-fast", name: "Poteto Fast", icon: <PotetoMark className="text-signal" />, description: "Quick replies for everyday questions" },
  { id: "poteto-mini", name: "Poteto Mini", icon: <PotetoMark className="text-signal" />, description: "Lowest cost, short context" },
]

const modelName = (id: string) => MODELS.find((model) => model.id === id)?.name ?? MODELS[0].name

const MAX_FILES = 4
const MAX_MB = 20
const UPLOAD_TICK_MS = 90

let fileSeq = 0

/** Files waiting in the composer. Uploads are simulated locally; nothing leaves the page. */
function useComposerFiles(onReject: (title: string, description: string) => void) {
  const [items, setItems] = React.useState<ComposerAttachment[]>([])
  const uploading = items.some((item) => item.progress !== undefined)

  React.useEffect(() => {
    if (!uploading) return
    const timer = setInterval(() => {
      setItems((prev) =>
        prev.map((item, index) => {
          if (item.progress === undefined) return item
          const progress = item.progress + 0.07 + (index % 3) * 0.03
          return { ...item, progress: progress >= 1 ? undefined : progress }
        })
      )
    }, UPLOAD_TICK_MS)
    return () => clearInterval(timer)
  }, [uploading])

  const add = (files: File[]) => {
    const tooBig = files.filter((file) => file.size > MAX_MB * 1024 ** 2)
    const fits = files.filter((file) => file.size <= MAX_MB * 1024 ** 2)
    const room = Math.max(MAX_FILES - items.length, 0)
    if (tooBig.length) onReject(`${tooBig[0].name} is too large`, `Files can be up to ${MAX_MB} MB each.`)
    if (fits.length > room) onReject(`You can attach ${MAX_FILES} files`, "Remove one to add another.")
    const accepted = fits.slice(0, room).map<ComposerAttachment>((file) => ({
      id: `f${++fileSeq}`,
      name: file.name,
      size: file.size,
      src: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      progress: 0,
    }))
    if (accepted.length) setItems((prev) => [...prev, ...accepted])
    return accepted.length
  }

  const remove = (id: string) => {
    const src = items.find((item) => item.id === id)?.src
    if (src) URL.revokeObjectURL(src)
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  /** Hands the files to the message being sent and empties the composer. */
  const take = () => {
    const sent = items.map((item) => ({ ...item, progress: undefined }))
    setItems([])
    return sent
  }

  const clear = () => {
    for (const item of items) if (item.src) URL.revokeObjectURL(item.src)
    setItems([])
  }

  return { items, add, remove, take, clear }
}

type ComposerFiles = ReturnType<typeof useComposerFiles>

type ChatComposerProps = {
  stacked?: boolean
  model: string
  onModelChange: (id: string) => void
  usedK: number
  busy: boolean
  files: ComposerFiles
  onSubmit: (value: string, files: ComposerAttachment[]) => void
  onStop: () => void
  placeholder?: string
  autoFocus?: boolean
  value?: string
  onValueChange?: (value: string) => void
  onEditLast?: () => void
  /** Chips on the left of the status row under the composer. */
  panel?: React.ReactNode
  /** Chips on the right of the status row, before the context ring. */
  panelEnd?: React.ReactNode
  /** An empty slot along the composer's top edge; pass it to Toaster's container so toasts rise from just above the composer. */
  toastSlot?: React.Ref<HTMLDivElement>
}

function ChatComposer({
  stacked,
  model,
  onModelChange,
  usedK,
  busy,
  files,
  onSubmit,
  onStop,
  placeholder,
  autoFocus,
  value,
  onValueChange,
  onEditLast,
  panel,
  panelEnd,
  toastSlot,
}: ChatComposerProps) {
  return (
    <div className="relative flex w-full flex-col gap-1.5">
      {toastSlot && <div ref={toastSlot} className="absolute inset-x-0 bottom-full" />}
      <Composer
        stacked={stacked}
        status={busy ? "streaming" : "idle"}
        onSubmit={(value) => onSubmit(value, files.take())}
        onStop={onStop}
        onFiles={files.add}
        placeholder={placeholder}
        autoFocus={autoFocus}
        value={value}
        onValueChange={onValueChange}
        onEditLast={onEditLast}
        attachments={<Attachments items={files.items} onRemove={files.remove} className="px-1 pt-1" />}
        model={<ModelPicker models={MODELS} value={model} onValueChange={onModelChange} align="start" />}
      />
      <ComposerPanel className="px-2">
        <ComposerPanelGroup>{panel}</ComposerPanelGroup>
        <ComposerPanelGroup>
          {panelEnd}
          <ComposerPanelContext used={usedK} window={128} />
        </ComposerPanelGroup>
      </ComposerPanel>
    </div>
  )
}

export { ChatComposer, MODELS, modelName, useComposerFiles }
export type { ChatComposerProps, ComposerFiles }
