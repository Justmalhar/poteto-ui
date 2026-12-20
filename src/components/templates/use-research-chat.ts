"use client"

import * as React from "react"
import { pickScript, type Block, type FocusMode, type ResearchScript } from "@/components/templates/research-chat-data"
import { advanceWords } from "@/components/templates/stream-words"

type SectionStatus = "running" | "done" | "stopped"
type Section = {
  id: string
  question: string
  mode: FocusMode
  script: ResearchScript
  take: number
  /** Milliseconds into the run; phases are read off it. */
  t: number
  shown: number
  status: SectionStatus
}

const TICK_MS = 50
const QUERY_START = 400
const QUERY_MS = 650
const READ_MS = 1100

function timeline(section: Section) {
  const searchEnd = QUERY_START + section.script.queries.length * QUERY_MS
  const readEnd = searchEnd + READ_MS
  return { searchEnd, readEnd }
}

/** Lays every part of a take end to end so one character count can drive the whole answer. */
function layout(blocks: Block[]) {
  let cursor = 0
  const placed = blocks.map((block) => {
    const parts = block.parts.map((part) => {
      const start = cursor
      cursor += part.text.length
      return { ...part, start, end: cursor }
    })
    cursor += 2
    return { kind: block.kind, parts, start: parts[0].start, end: cursor - 2 }
  })
  const full = blocks.map((block) => block.parts.map((part) => part.text).join("")).join("\n\n")
  return { blocks: placed, full }
}

const takeOf = (section: Section) => section.script.takes[section.take % section.script.takes.length]

let seq = 0

function tick(section: Section): Section {
  if (section.status !== "running") return section
  const t = section.t + TICK_MS
  if (t < timeline(section).readEnd) return { ...section, t }
  const { full } = layout(takeOf(section))
  const shown = advanceWords(full, section.shown, 2)
  return { ...section, t, shown, status: shown >= full.length ? "done" : "running" }
}

function useResearchChat() {
  const [sections, setSections] = React.useState<Section[]>([])
  const running = sections.some((section) => section.status === "running")

  React.useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setSections((prev) => prev.map(tick)), TICK_MS)
    return () => clearInterval(timer)
  }, [running])

  const ask = (text: string, mode: FocusMode) => {
    const question = text.trim()
    if (!question || running) return
    setSections((prev) => [
      ...prev,
      { id: `s${++seq}`, question, mode, script: pickScript(question), take: 0, t: 0, shown: 0, status: "running" },
    ])
  }

  const stop = () => setSections((prev) => prev.map((s) => (s.status === "running" ? { ...s, status: "stopped" } : s)))

  /** Streams the next take straight into the writing phase, since the sources are already read. */
  const rewrite = (id: string) =>
    !running &&
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, take: s.take + 1, shown: 0, t: timeline(s).readEnd, status: "running" } : s))
    )

  const reset = () => setSections([])

  return { sections, running, ask, stop, rewrite, reset }
}

export { useResearchChat, timeline, layout, takeOf, QUERY_START, QUERY_MS }
export type { Section }
