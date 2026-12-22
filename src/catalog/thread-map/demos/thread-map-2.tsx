"use client"

import * as React from "react"
import { Thread, ThreadItem } from "@/components/ai/thread"
import { Message } from "@/components/ai/message"
import { Spinner } from "@/components/ui/spinner"
import { ThreadMap, type ThreadMapItem } from "@/components/ai/thread-map"

const ROUTES = ["Porto to Lyon", "Gdansk to Oslo", "Turin to Basel", "Ghent to Leeds", "Split to Graz"]
const ASKS = ["Where is the truck for", "Why is there a delay on", "What did we quote for", "Who drives", "Can we add two pallets to"]
const REPLIES = [
  "It left the depot at 06:40 and is on time. The next check in is at the border.",
  "The driver reached the legal limit and has to rest until 14:00. Arrival moves to 21:30.",
  "The quote was $1,840, valid until Friday, with tolls included.",
  "Ines Duarte has this route until the end of the month.",
  "Yes, there are three free places. The new weight is 11.2 tons, still under the limit.",
]
const MARKED: Record<number, Pick<ThreadMapItem, "mark" | "markLabel">> = {
  147: { mark: "file", markLabel: "customs-basel.pdf" },
  311: { mark: "error", markLabel: "Tracking service did not answer" },
  505: { mark: "approval", markLabel: "Book a second driver" },
  689: { mark: "file", markLabel: "week-41-routes.csv" },
  873: { mark: "error", markLabel: "Quote could not be saved" },
}

const ALL: ThreadMapItem[] = Array.from({ length: 1000 }, (_, i) => {
  const turn = Math.floor(i / 2)
  const route = ROUTES[(turn * 3) % ROUTES.length]
  const kind = (turn * 7 + Math.floor(turn / 5)) % ASKS.length
  return i % 2 === 0
    ? { id: `t${i}`, role: "user", text: `${ASKS[kind]} ${route}, load ${4100 + turn}?` }
    : { id: `t${i}`, role: "assistant", text: REPLIES[kind], ...MARKED[i] }
})

const PAGE = 40

export default function ThreadMapThousand() {
  const frame = React.useRef<HTMLDivElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const [from, setFrom] = React.useState(ALL.length - PAGE)
  const [loading, setLoading] = React.useState(false)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const load = (id: string) => {
    clearTimeout(timer.current)
    setLoading(true)
    timer.current = setTimeout(() => {
      const at = ALL.findIndex((item) => item.id === id)
      setFrom(Math.min(ALL.length - PAGE, Math.max(0, at - PAGE / 2)))
      setLoading(false)
    }, 500)
  }
  const items = ALL.map((item, i) => ({ ...item, loaded: i >= from && i < from + PAGE }))

  return (
    <div ref={frame} className="relative flex h-[520px] w-full max-w-[720px] overflow-hidden rounded-xl bg-card shadow-ring">
      <Thread key={from} className="min-w-0 flex-1" autoScroll={false}>
        {items.filter((item) => item.loaded).map((item) => (
          <ThreadItem key={item.id} messageId={item.id}>
            <Message role={item.role} animate={false}>{item.text}</Message>
          </ThreadItem>
        ))}
      </Thread>
      <ThreadMap items={items} container={frame} onRequest={load} />
      {loading && (
        <div role="status" className="absolute top-4 left-1/2 flex h-8 -translate-x-1/2 items-center gap-2 rounded-full glass px-3 text-ui shadow-float">
          <Spinner aria-hidden className="size-3.5" />
          Loading messages
        </div>
      )}
    </div>
  )
}
