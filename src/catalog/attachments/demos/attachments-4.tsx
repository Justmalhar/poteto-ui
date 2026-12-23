"use client"

import * as React from "react"
import { Attachments, type ComposerAttachment } from "@/components/ai/attachments"

const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect width="56" height="56" fill="#9fc6e8"/><path d="M0 40 18 22l14 14 8-8 16 16v12H0z" fill="#4f7a5b"/><circle cx="42" cy="14" r="5" fill="#fff3c4"/></svg>'
)}`

const START: ComposerAttachment[] = [
  { id: "1", name: "site-visit-notes.docx", size: 92_000 },
  { id: "2", name: "roof-north-side.jpg", src: PHOTO, error: true, reason: "connection" },
  { id: "3", name: "drone-survey-full.mov", error: true, reason: "too-large", reasonText: "Over the 25 MB limit" },
  { id: "4", name: "floor-plan.dwg", error: true, reason: "wrong-type" },
]

export default function AttachmentsReasons() {
  const [items, setItems] = React.useState(START)
  const uploading = items.some((item) => item.progress !== undefined)

  React.useEffect(() => {
    if (!uploading) return
    const timer = setInterval(() => {
      setItems((now) =>
        now.map((item) => {
          if (item.progress === undefined) return item
          const next = item.progress + 0.2
          return { ...item, progress: next >= 1 ? undefined : next }
        })
      )
    }, 300)
    return () => clearInterval(timer)
  }, [uploading])

  return (
    <div className="w-full max-w-[560px] rounded-xl bg-card p-4">
      <Attachments
        items={items}
        onRetry={(id) => setItems((now) => now.map((item) => (item.id === id ? { ...item, error: false, reason: undefined, progress: 0 } : item)))}
        onRemove={(id) => setItems((now) => now.filter((item) => item.id !== id))}
      />
    </div>
  )
}
