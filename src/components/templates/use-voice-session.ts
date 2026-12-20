"use client"

import * as React from "react"
import { EXCHANGES, replyFor } from "@/components/templates/voice-assistant-data"

type VoicePhase = "idle" | "listening" | "thinking" | "speaking" | "ended"
type Line = { id: string; role: "user" | "assistant"; words: string[]; shown: number }

const LISTEN_MS = 230
const SPEAK_MS = 120
const THINK_MS = 900

const toWords = (text: string) => text.split(/\s+/).filter(Boolean)
const lineText = (line: Line) => line.words.slice(0, line.shown).join(" ")

let lineSeq = 0
const line = (role: Line["role"], text: string, shown = 0): Line => ({ id: `l${++lineSeq}`, role, words: toWords(text), shown })

// A scripted voice call: hold to talk streams the next user line word by word, release thinks, then the reply streams.
function useVoiceSession() {
  const [phase, setPhase] = React.useState<VoicePhase>("idle")
  const [lines, setLines] = React.useState<Line[]>([])
  const [seconds, setSeconds] = React.useState(0)
  const phaseRef = React.useRef<VoicePhase>("idle")
  const turn = React.useRef(0)
  const thinkTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const go = (next: VoicePhase) => {
    phaseRef.current = next
    setPhase(next)
  }

  React.useEffect(() => {
    if (phase === "ended") return
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [phase])

  const last = lines[lines.length - 1]
  // A reply that has said every word is over; the call reads as idle without another state update.
  const spoken = phase === "speaking" && !!last && last.shown >= last.words.length

  React.useEffect(() => {
    if (phase !== "listening" && (phase !== "speaking" || spoken)) return
    const timer = setInterval(() => {
      setLines((prev) => {
        const last = prev[prev.length - 1]
        if (!last || last.shown >= last.words.length) return prev
        return [...prev.slice(0, -1), { ...last, shown: last.shown + 1 }]
      })
    }, phase === "listening" ? LISTEN_MS : SPEAK_MS)
    return () => clearInterval(timer)
  }, [phase, spoken])

  React.useEffect(() => () => clearTimeout(thinkTimer.current), [])

  // Cuts an unfinished reply at the word it reached, the way a voice stops when interrupted.
  const settle = (prev: Line[]) => prev.map((l) => (l.shown < l.words.length ? { ...l, words: l.words.slice(0, Math.max(1, l.shown)), shown: Math.max(1, l.shown) } : l))

  const reply = (text: string) => {
    go("thinking")
    clearTimeout(thinkTimer.current)
    thinkTimer.current = setTimeout(() => {
      setLines((prev) => [...prev, line("assistant", text)])
      go("speaking")
    }, THINK_MS)
  }

  const listen = () => {
    if (phaseRef.current !== "idle" && phaseRef.current !== "speaking") return
    const exchange = EXCHANGES[turn.current % EXCHANGES.length]
    setLines((prev) => [...settle(prev), line("user", exchange.user)])
    go("listening")
  }

  const release = () => {
    if (phaseRef.current !== "listening") return
    const exchange = EXCHANGES[turn.current % EXCHANGES.length]
    turn.current += 1
    setLines((prev) => prev.map((l, i) => (i === prev.length - 1 ? { ...l, shown: l.words.length } : l)))
    reply(exchange.reply)
  }

  const cancel = () => {
    if (phaseRef.current !== "listening") return
    setLines((prev) => prev.slice(0, -1))
    go("idle")
  }

  const send = (text: string) => {
    const prompt = text.trim()
    if (!prompt || phaseRef.current === "listening" || phaseRef.current === "thinking") return
    setLines((prev) => [...settle(prev), line("user", prompt, toWords(prompt).length)])
    reply(replyFor(prompt))
  }

  const stop = () => {
    clearTimeout(thinkTimer.current)
    setLines(settle)
    go("idle")
  }

  const end = () => {
    clearTimeout(thinkTimer.current)
    setLines(settle)
    go("ended")
  }

  const restart = () => {
    setLines([])
    setSeconds(0)
    turn.current = 0
    go("idle")
  }

  return { phase: spoken ? ("idle" as const) : phase, lines, seconds, listen, release, cancel, send, stop, end, restart }
}

export { useVoiceSession, lineText }
export type { Line, VoicePhase }
