"use client"

import * as React from "react"
import { PlayIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Thread } from "@/components/ai/thread"
import { ThreadMap } from "@/components/ai/thread-map"
import { MARCH_CLOSE, TurnRow } from "@/catalog/thread-map/conversation"

const START = 6
const words = (text: string) => text.split(/(?<=\s)/)

export default function ThreadMapLive() {
  const frame = React.useRef<HTMLDivElement>(null)
  const [step, setStep] = React.useState({ turn: START, word: 0 })
  const next = MARCH_CLOSE[step.turn]

  React.useEffect(() => {
    if (!next) return
    const parts = words(next.text)
    const timer = setTimeout(
      () => setStep((s) => (next.role === "user" || s.word >= parts.length ? { turn: s.turn + 1, word: 0 } : { ...s, word: s.word + 3 })),
      next.role === "user" ? 700 : 70
    )
    return () => clearTimeout(timer)
  }, [next, step])

  const items = MARCH_CLOSE.slice(0, step.turn)
  if (next?.role === "assistant") items.push({ ...next, text: words(next.text).slice(0, step.word).join(""), mark: undefined, reasoning: undefined, streaming: true })

  return (
    <div className="flex w-full max-w-[640px] flex-col items-center gap-3">
      <div ref={frame} className="flex h-[460px] w-full overflow-hidden rounded-xl bg-card shadow-ring">
        <Thread streaming={!!next} className="min-w-0 flex-1">
          {items.map((turn) => (
            <TurnRow key={turn.id} turn={turn} />
          ))}
        </Thread>
        <ThreadMap items={items} container={frame} />
      </div>
      <Button variant="outline" size="sm" disabled={!!next} onClick={() => setStep({ turn: START, word: 0 })}>
        <PlayIcon aria-hidden data-icon="inline-start" />
        Play again
      </Button>
    </div>
  )
}
