"use client"

import * as React from "react"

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

function advance(full: string, from: number, words: number) {
  const match = full.slice(from).match(new RegExp(`^(\\s*\\S+){1,${words}}`))
  return match ? from + match[0].length : full.length
}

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
          const shown = advance(turn.text, turn.shown, 3)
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

/** Tracks whether an element is narrower than a breakpoint, so layout follows the template's own width. */
function useNarrow(ref: React.RefObject<HTMLElement | null>, breakpoint: number) {
  const [narrow, setNarrow] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setNarrow(el.getBoundingClientRect().width < breakpoint)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, breakpoint])
  return narrow
}

export { useStreamedChat, useNarrow, doneTurn }
export type { ChatTurn, Reply, TurnStatus }
