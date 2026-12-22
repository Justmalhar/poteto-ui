"use client"

import * as React from "react"
import { Thread } from "@/components/ai/thread"
import { ThreadMap } from "@/components/ai/thread-map"
import { MARCH_CLOSE, TurnRow } from "@/catalog/thread-map/conversation"

export default function ThreadMapCompact() {
  const frame = React.useRef<HTMLDivElement>(null)
  return (
    <div ref={frame} className="flex h-[480px] w-full max-w-[320px] overflow-hidden rounded-xl bg-card shadow-ring">
      <Thread defaultScrollPosition="start" className="min-w-0 flex-1" contentClassName="pr-1">
        {MARCH_CLOSE.slice(0, 14).map((turn) => (
          <TurnRow key={turn.id} turn={turn} />
        ))}
      </Thread>
      <ThreadMap items={MARCH_CLOSE.slice(0, 14)} container={frame} />
    </div>
  )
}
