"use client"

import * as React from "react"
import { Attachments, type ComposerAttachment } from "@/components/ai/attachments"
import { Button } from "@/components/ui/button"

const QUEUE: ComposerAttachment[] = [
  { id: "1", name: "interview-transcript-03.md", size: 64_000, progress: 0 },
  { id: "2", name: "usability-session.mp4", size: 48_200_000, progress: 0 },
  { id: "3", name: "survey-results.xlsx", size: 730_000, progress: 0 },
]
const RATES = [0.34, 0.12, 0.22]

export default function AttachmentsUploading() {
  const [items, setItems] = React.useState(QUEUE)
  const [run, setRun] = React.useState(0)

  React.useEffect(() => {
    const timer = setInterval(() => {
      setItems((prev) =>
        prev.map((item, i) => {
          if (item.progress === undefined) return item
          const next = item.progress + RATES[i]
          return { ...item, progress: next >= 1 ? undefined : next }
        })
      )
    }, 350)
    return () => clearInterval(timer)
  }, [run])

  return (
    <div className="flex w-full max-w-[560px] flex-col items-start gap-4 rounded-xl bg-card p-4">
      <Attachments key={run} items={items} onRemove={(id) => setItems((prev) => prev.filter((item) => item.id !== id))} />
      <Button variant="secondary" size="sm" onClick={() => {
          setItems(QUEUE)
          setRun((n) => n + 1)
        }}>
        Upload again
      </Button>
    </div>
  )
}
