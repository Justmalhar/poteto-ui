"use client"

import * as React from "react"
import { ResearchReport, type ReportPhase, type ReportSection } from "@/components/ai/research-report"
import { SECTIONS, SOURCES, TITLE } from "./heating"

const PAGES: Record<string, number> = { building: 5, options: 5, grant: 6, risks: 6, answer: 6 }
// The short answer comes first on the page, but the agent can only write it last.
const ORDER = ["building", "options", "grant", "risks", "answer"]

const blank = (id: string, title: string): ReportSection => ({ id, title, status: "waiting" })
const estimateOf = (count: number) => (count ? `About ${count * 2} minutes, up to $${(count * 0.3).toFixed(2)}` : "Add at least one section")

export default function ResearchReportRun() {
  const [phase, setPhase] = React.useState<ReportPhase>("outline")
  const [sections, setSections] = React.useState<ReportSection[]>(SECTIONS.map(({ id, title }) => blank(id, title)))
  const [pages, setPages] = React.useState(0)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const patch = (id: string, part: Partial<ReportSection>) => setSections((all) => all.map((section) => (section.id === id ? { ...section, ...part } : section)))

  // Stands in for your agent. It works through the outline and streams each section.
  const start = () => {
    const known = ORDER.filter((id) => sections.some((section) => section.id === id))
    const queue = [...sections.filter((section) => !known.includes(section.id)).map((section) => section.id), ...known]
    setPhase("running")
    const next = () => {
      const id = queue.shift()
      if (!id) return setPhase("done")
      const written = SECTIONS.find((section) => section.id === id)
      patch(id, { status: "reading", detail: `Reading ${PAGES[id] ?? 3} pages` })
      timer.current = setTimeout(() => {
        if (!written) {
          patch(id, { status: "failed", error: "Nothing useful turned up. Try a narrower title." })
          return next()
        }
        setPages((count) => Math.max(count, PAGES[id]))
        const words = written.text.split(/(?<=\s)/)
        const write = (shown: number) => {
          const over = shown >= words.length
          patch(id, { status: over ? "done" : "writing", text: words.slice(0, shown).join(""), thin: over ? written.thin : undefined })
          timer.current = setTimeout(() => (over ? next() : write(shown + 3)), 70)
        }
        write(3)
      }, 1100)
    }
    next()
  }

  return (
    <div className="flex h-[560px] w-full max-w-[820px] flex-col justify-center">
      <ResearchReport
        title={TITLE}
        phase={phase}
        sections={sections}
        sources={SOURCES.slice(0, pages)}
        estimate={estimateOf(sections.length)}
        onOutlineChange={(outline) => setSections(outline.map(({ id, title }) => blank(id, title)))}
        onStart={start}
        onStop={() => {
          clearTimeout(timer.current)
          setPhase("stopped")
        }}
        className={phase === "outline" ? "mx-auto max-w-[520px]" : "h-full"}
      />
    </div>
  )
}
