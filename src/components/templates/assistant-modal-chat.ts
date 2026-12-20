"use client"

import * as React from "react"
import { advanceWords } from "@/components/templates/stream-words"

type TurnStatus = "streaming" | "done" | "stopped"

type ChatTurn<P = unknown> = {
  id: string
  role: "user" | "assistant"
  text: string
  shown: number
  status: TurnStatus
  payload?: P
}

type Reply<P> = { text: string; payload?: P }

const THINK_MS = 750
const TICK_MS = 45

let seq = 0
const nextId = (prefix: string) => `${prefix}${++seq}`

/** A done turn for sample data: ids are passed in so the first render is deterministic. */
function doneTurn<P>(id: string, role: ChatTurn["role"], text: string, payload?: P): ChatTurn<P> {
  return { id, role, text, shown: text.length, status: "done", payload }
}

/** A local chat loop: a short think, then the reply streams a few words per tick. Stop and load work at any point. */
function useStreamedChat<P = unknown>(respond: (prompt: string, context?: string) => Reply<P>, initial: ChatTurn<P>[] = []) {
  const [turns, setTurns] = React.useState(initial)
  const [thinking, setThinking] = React.useState(false)
  const pending = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const streaming = turns.some((turn) => turn.status === "streaming")
  const busy = thinking || streaming

  React.useEffect(() => {
    if (!streaming) return
    const timer = setInterval(() => {
      setTurns((prev) =>
        prev.map((turn) => {
          if (turn.status !== "streaming") return turn
          const shown = advanceWords(turn.text, turn.shown, 3)
          return { ...turn, shown, status: shown >= turn.text.length ? "done" : "streaming" }
        })
      )
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [streaming])

  React.useEffect(() => () => clearTimeout(pending.current), [])

  /** With interrupt, a reply in progress stops and the new prompt goes out straight away. */
  const send = (text: string, context?: string, interrupt = false) => {
    const prompt = text.trim()
    if (!prompt || (busy && !interrupt)) return
    clearTimeout(pending.current)
    setTurns((prev) => [
      ...prev.map((turn) => (turn.status === "streaming" ? { ...turn, status: "stopped" as const } : turn)),
      { id: nextId("u"), role: "user", text: prompt, shown: prompt.length, status: "done" },
    ])
    setThinking(true)
    pending.current = setTimeout(() => {
      const reply = respond(prompt, context)
      setThinking(false)
      setTurns((prev) => [...prev, { id: nextId("a"), role: "assistant", text: reply.text, shown: 0, status: "streaming", payload: reply.payload }])
    }, THINK_MS)
  }

  const stop = () => {
    clearTimeout(pending.current)
    setThinking(false)
    setTurns((prev) => prev.map((turn) => (turn.status === "streaming" ? { ...turn, status: "stopped" } : turn)))
  }

  const load = (next: ChatTurn<P>[]) => {
    clearTimeout(pending.current)
    setThinking(false)
    setTurns(next)
  }

  const update = (id: string, fn: (turn: ChatTurn<P>) => ChatTurn<P>) =>
    setTurns((prev) => prev.map((turn) => (turn.id === id ? fn(turn) : turn)))

  return { turns, thinking, busy, send, stop, load, update }
}

export { useStreamedChat, doneTurn }
export type { ChatTurn, Reply, TurnStatus }
