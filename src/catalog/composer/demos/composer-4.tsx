"use client"

import * as React from "react"
import { Attachments, type ComposerAttachment } from "@/components/ai/attachments"
import { Composer } from "@/components/ai/composer"
import { ContextRing } from "@/components/ai/context-meter"

const START: ComposerAttachment[] = [
  { id: "a", name: "q3-revenue-forecast.xlsx", size: 1_842_000 },
  { id: "b", name: "board-notes.pdf", size: 412_000 },
]

export default function ComposerWithAttachments() {
  const [items, setItems] = React.useState(START)
  const nextId = React.useRef(0)
  const uploading = items.some((item) => item.progress !== undefined)

  React.useEffect(() => {
    if (!uploading) return
    const timer = setInterval(() => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.progress === undefined) return item
          const next = item.progress + 0.2
          return { ...item, progress: next >= 1 ? undefined : next }
        })
      )
    }, 300)
    return () => clearInterval(timer)
  }, [uploading])

  const add = (files: File[]) => {
    const queued = files.map((file) => ({
      id: String(nextId.current++),
      name: file.name,
      size: file.size,
      progress: 0,
    }))
    setItems((prev) => [...prev, ...queued])
  }

  return (
    <div className="w-full max-w-[560px]">
      <Composer
        placeholder="Drop files here or use the paperclip"
        onFiles={add}
        tools={<ContextRing used={124.6} />}
        attachments={<Attachments items={items} onRemove={(id) => setItems((prev) => prev.filter((item) => item.id !== id))} />}
      />
    </div>
  )
}
