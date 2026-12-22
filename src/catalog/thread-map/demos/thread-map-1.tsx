"use client"

import * as React from "react"
import { Thread } from "@/components/ai/thread"
import { ThreadMap } from "@/components/ai/thread-map"
import { MARCH_CLOSE, TurnRow } from "@/catalog/thread-map/conversation"

export default function ThreadMapMarks() {
  const frame = React.useRef<HTMLDivElement>(null)
  return (
    <div ref={frame} className="flex h-[520px] w-full max-w-[720px] overflow-hidden rounded-xl bg-card shadow-ring">
      <Thread className="min-w-0 flex-1">
        {MARCH_CLOSE.map((turn) => (
          <TurnRow key={turn.id} turn={turn} />
        ))}
      </Thread>
      <ThreadMap items={MARCH_CLOSE} container={frame} defaultPreviewId="m10" />
    </div>
  )
}
