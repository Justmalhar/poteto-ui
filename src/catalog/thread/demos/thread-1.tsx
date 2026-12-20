"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { Thread, ThreadItem } from "@/components/ai/thread"

type Turn = { id: string; role: "user" | "assistant"; text: string }

const HISTORY: Turn[] = [
  { id: "u1", role: "user", text: "Why does my React list re-render every row when only one item changes?" },
  {
    id: "a1",
    role: "assistant",
    text: "Usually because each row receives a new prop on every render, most often an inline callback or an object literal. React compares props by reference, so a fresh function looks like a change even when it does the same thing.",
  },
  { id: "u2", role: "user", text: "How do I fix it without wrapping everything in useCallback?" },
]

const REPLY =
  "Start by moving the handler down into the row so the parent passes only stable data like an id. Then wrap the row in memo, which now has nothing changing between renders. If a row still needs a callback from the parent, pass one stable dispatch function and let the row call it with its own id. Measure with the React Profiler before and after: the flame chart should show a single highlighted row when one item updates. In most lists that alone removes nearly all of the wasted work, and you only reach for useCallback at the one or two places the profiler still points to."

function Bubble({ turn }: { turn: Turn }) {
  if (turn.role === "user") {
    return <div className="ml-auto max-w-[80%] rounded-lg bg-wash px-4 py-2.5 text-prose">{turn.text}</div>
  }
  return <p className="text-prose text-foreground">{turn.text}</p>
}

export default function ThreadStreaming() {
  const [turns, setTurns] = React.useState<Turn[]>(HISTORY)
  const [streaming, setStreaming] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setInterval>>(undefined)

  const stream = React.useCallback((reply: string) => {
    const id = `a${Date.now()}`
    const words = reply.split(" ")
    let index = 0
    setStreaming(true)
    setTurns((prev) => [...prev, { id, role: "assistant", text: "" }])
    clearInterval(timer.current)
    timer.current = setInterval(() => {
      index += 1
      setTurns((prev) => prev.map((turn) => (turn.id === id ? { ...turn, text: words.slice(0, index).join(" ") } : turn)))
      if (index >= words.length) {
        clearInterval(timer.current)
        setStreaming(false)
      }
    }, 70)
  }, [])

  React.useEffect(() => {
    const start = setTimeout(() => stream(REPLY), 600)
    return () => {
      clearTimeout(start)
      clearInterval(timer.current)
    }
  }, [stream])

  return (
    <div className="h-[460px] w-full max-w-[560px] overflow-hidden rounded-xl bg-card shadow-ring">
      <Thread
        streaming={streaming}
        footer={
          <Composer
            status={streaming ? "streaming" : "idle"}
            onStop={() => {
              clearInterval(timer.current)
              setStreaming(false)
            }}
            onSubmit={(text) => {
              setTurns((prev) => [...prev, { id: `u${Date.now()}`, role: "user", text }])
              stream(REPLY)
            }}
            placeholder="Ask a follow-up"
          />
        }
      >
        {turns.map((turn) => (
          <ThreadItem key={turn.id} messageId={turn.id}>
            <Bubble turn={turn} />
          </ThreadItem>
        ))}
      </Thread>
    </div>
  )
}
