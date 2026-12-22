"use client"

import * as React from "react"
import { SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FindInThread } from "@/components/ai/find-in-thread"
import { Thread } from "@/components/ai/thread"
import { ThreadMap } from "@/components/ai/thread-map"
import { MARCH_CLOSE, TurnRow } from "@/catalog/find-in-thread/conversation"

export default function FindRefunds() {
  const frame = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(true)
  const [matches, setMatches] = React.useState<Record<string, number>>({})
  return (
    <div ref={frame} className="flex h-[520px] w-full max-w-[720px] flex-col overflow-hidden rounded-xl bg-card shadow-ring">
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 pr-2 pl-5">
        <h3 className="truncate text-label font-medium">March close, Marlow and Pine</h3>
        <Button variant="ghost" size="icon" aria-label="Find in this conversation" aria-expanded={open} onClick={() => setOpen(!open)}>
          <SearchIcon aria-hidden />
        </Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="relative min-w-0 flex-1">
          <Thread>
            {MARCH_CLOSE.map((turn) => (
              <TurnRow key={turn.id} turn={turn} />
            ))}
          </Thread>
          <FindInThread container={frame} open={open} onOpenChange={setOpen} defaultQuery="refund" onMatchesChange={setMatches} />
        </div>
        <ThreadMap items={MARCH_CLOSE} container={frame} matches={matches} />
      </div>
    </div>
  )
}
