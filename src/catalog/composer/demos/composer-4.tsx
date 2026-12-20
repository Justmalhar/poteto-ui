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
  const timers = React.useRef<ReturnType<typeof setInterval>[]>([])

  React.useEffect(() => () => timers.current.forEach(clearInterval), [])

  const add = (files: File[]) => {
    for (const file of files) {
      const id = `${file.name}-${Date.now()}`
      setItems((prev) => [...prev, { id, name: file.name, size: file.size, progress: 0 }])
      const timer = setInterval(() => {
        setItems((prev) =>
          prev.map((item) => {
            if (item.id !== id || item.progress === undefined) return item
            const next = item.progress + 0.2
            if (next >= 1) clearInterval(timer)
            return { ...item, progress: next >= 1 ? undefined : next }
          })
        )
      }, 300)
      timers.current.push(timer)
    }
  }

  return (
    <div className="w-full max-w-[560px]">
      <Composer
        placeholder="Drop files here or press plus"
        onFiles={add}
        tools={<ContextRing used={124.6} />}
        attachments={<Attachments items={items} onRemove={(id) => setItems((prev) => prev.filter((item) => item.id !== id))} />}
      />
    </div>
  )
}
