"use client"

import * as React from "react"
import { FALLBACK_REPLY, pickTool, type ToolScript } from "@/components/templates/generative-chat-data"

type Phase = "calling" | "writing" | "done" | "cancelled" | "stopped"
type GenUserTurn = { id: string; role: "user"; text: string }
type GenAssistantTurn = { id: string; role: "assistant"; tool?: ToolScript; phase: Phase; shown: number; added: boolean }
type GenTurn = GenUserTurn | GenAssistantTurn

const TOOL_MS = 1600
const THINK_MS = 600
const TICK_MS = 45

let seq = 0
const nextId = (prefix: string) => `${prefix}${++seq}`

const replyOf = (turn: GenAssistantTurn) => turn.tool?.reply ?? FALLBACK_REPLY

function advance(full: string, from: number, words: number) {
  const match = full.slice(from).match(new RegExp(`^(\\s*\\S+){1,${words}}`))
  return match ? from + match[0].length : full.length
}

function useGenerativeChat() {
  const [turns, setTurns] = React.useState<GenTurn[]>([])
  const pending = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const active = turns.some((turn) => turn.role === "assistant" && (turn.phase === "calling" || turn.phase === "writing"))
  const writing = turns.some((turn) => turn.role === "assistant" && turn.phase === "writing")

  React.useEffect(() => {
    if (!writing) return
    const timer = setInterval(() => {
      setTurns((prev) =>
        prev.map((turn) => {
          if (turn.role !== "assistant" || turn.phase !== "writing") return turn
          const full = replyOf(turn)
          const shown = advance(full, turn.shown, 2)
          return { ...turn, shown, phase: shown >= full.length ? "done" : "writing" }
        })
      )
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [writing])

  React.useEffect(() => () => clearTimeout(pending.current), [])

  const update = (id: string, patch: Partial<GenAssistantTurn>) =>
    setTurns((prev) => prev.map((turn) => (turn.id === id && turn.role === "assistant" ? { ...turn, ...patch } : turn)))

  /** Runs the tool for a turn: the card shows its skeleton until the result lands, then the reply streams. */
  const run = (id: string, tool?: ToolScript) => {
    clearTimeout(pending.current)
    pending.current = setTimeout(() => update(id, { phase: "writing" }), tool ? TOOL_MS : THINK_MS)
  }

  const send = (text: string) => {
    const prompt = text.trim()
    if (!prompt || active) return
    const tool = pickTool(prompt)
    const id = nextId("a")
    setTurns((prev) => [
      ...prev,
      { id: nextId("u"), role: "user", text: prompt },
      { id, role: "assistant", tool, phase: "calling", shown: 0, added: false },
    ])
    run(id, tool)
  }

  const stop = () => {
    clearTimeout(pending.current)
    setTurns((prev) =>
      prev.map((turn) => {
        if (turn.role !== "assistant") return turn
        if (turn.phase === "calling") return { ...turn, phase: "cancelled" }
        if (turn.phase === "writing") return { ...turn, phase: "stopped" }
        return turn
      })
    )
  }

  const regenerate = (id: string) => {
    if (active) return
    const turn = turns.find((t) => t.id === id)
    if (turn?.role !== "assistant") return
    update(id, { phase: "calling", shown: 0, added: false })
    run(id, turn.tool)
  }

  const reset = () => {
    clearTimeout(pending.current)
    setTurns([])
  }

  return { turns, busy: active, send, stop, regenerate, reset, add: (id: string) => update(id, { added: true }) }
}

export { useGenerativeChat, replyOf }
export type { GenTurn, GenAssistantTurn, Phase }
