"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FindInThread } from "@/components/ai/find-in-thread"
import { Thread } from "@/components/ai/thread"
import { MARCH_CLOSE, TurnRow } from "@/catalog/find-in-thread/conversation"

export default function FindNothing() {
  const frame = React.useRef<HTMLDivElement>(null)
  const [asked, setAsked] = React.useState(false)
  return (
    <div ref={frame} className="relative h-[440px] w-full max-w-[320px] overflow-hidden rounded-xl bg-card shadow-ring">
      <Thread>
        {MARCH_CLOSE.slice(-8).map((turn) => (
          <TurnRow key={turn.id} turn={turn} />
        ))}
      </Thread>
      <FindInThread
        container={frame}
        defaultOpen
        defaultQuery="payroll"
        emptyAction={
          <Button variant="secondary" size="sm" className="w-full" onClick={() => setAsked(true)}>
            {asked ? "Searching 214 other chats" : "Search every chat"}
            {!asked && <ArrowRightIcon aria-hidden data-icon="inline-end" />}
          </Button>
        }
      />
    </div>
  )
}
