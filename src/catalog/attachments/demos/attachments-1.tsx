"use client"

import * as React from "react"
import { Attachments, type ComposerAttachment } from "@/components/ai/attachments"
import { Button } from "@/components/ui/button"

const swatch = (a: string, b: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="56" height="56" fill="url(#g)"/></svg>`
  )}`

const FILES: ComposerAttachment[] = [
  { id: "1", name: "pricing-page-v4.png", src: swatch("#3d7bff", "#d77bf2") },
  { id: "2", name: "checkout-mobile.png", src: swatch("#ffbe1a", "#ff7a1a") },
  { id: "3", name: "research-synthesis.pdf", size: 2_480_000 },
  { id: "4", name: "churn-by-cohort.csv", size: 86_000 },
  { id: "5", name: "api-client.ts", size: 9_400 },
]

export default function AttachmentsMixed() {
  const [items, setItems] = React.useState(FILES)
  return (
    <div className="flex w-full max-w-[560px] flex-col items-start gap-4 rounded-xl bg-card p-4">
      <Attachments items={items} onRemove={(id) => setItems((prev) => prev.filter((item) => item.id !== id))} />
      {items.length < FILES.length && (
        <Button variant="secondary" size="sm" onClick={() => setItems(FILES)}>
          Restore files
        </Button>
      )}
    </div>
  )
}
