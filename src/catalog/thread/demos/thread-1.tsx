"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { Thread, ThreadItem } from "@/components/ai/thread"

type Turn =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; text: string; status: "streaming" | "complete" | "stopped" }

const HISTORY: Turn[] = [
  { id: "u1", role: "user", text: "Why does my React list re-render every row when only one item changes?" },
  {
    id: "a1",
    role: "assistant",
    status: "complete",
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
  return (
    <>
      {turn.text && <p className="text-prose text-foreground">{turn.text}</p>}
      {turn.status === "stopped" && <p className="text-caption text-muted-foreground">Reply stopped</p>}
    </>
  )
}

export default function ThreadStreaming() {
  const [turns, setTurns] = React.useState<Turn[]>(HISTORY)
  const nextId = React.useRef(0)
  const initialReply = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const timer = React.useRef<ReturnType<typeof setInterval>>(undefined)
  const streaming = turns.some((turn) => turn.role === "assistant" && turn.status === "streaming")

  const stream = React.useCallback(() => {
    const id = `reply-${nextId.current++}`
    const words = REPLY.split(" ")
    let index = 0
    clearTimeout(initialReply.current)
    clearInterval(timer.current)
    setTurns((prev) => [...prev, { id, role: "assistant", text: "", status: "streaming" }])
    timer.current = setInterval(() => {
      index += 1
      const complete = index >= words.length
      const text = words.slice(0, index).join(" ")
      setTurns((prev) => prev.map((turn) => turn.role === "assistant" && turn.id === id && turn.status === "streaming"
        ? { ...turn, text, status: complete ? "complete" : "streaming" }
        : turn))
      if (complete) clearInterval(timer.current)
    }, 70)
  }, [])

  React.useEffect(() => {
    initialReply.current = setTimeout(stream, 600)
    return () => {
      clearTimeout(initialReply.current)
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
              setTurns((prev) => prev.map((turn) => turn.role === "assistant" && turn.status === "streaming"
                ? { ...turn, status: "stopped" }
                : turn))
            }}
            onSubmit={(text) => {
              const id = `prompt-${nextId.current++}`
              setTurns((prev) => [...prev, { id, role: "user", text }])
              stream()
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
