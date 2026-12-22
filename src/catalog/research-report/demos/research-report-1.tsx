"use client"

import * as React from "react"
import { ResearchReport, type ReportPhase, type ReportSection } from "@/components/ai/research-report"
import { SECTIONS, SOURCES, TITLE } from "./heating"

const REWRITTEN = "Yes, if the school gets the grant. Heat pumps then cost about £41,000 less than gas over 15 years. [2][4] Apply before 30 January. [6]"

export default function ResearchReportHeating() {
  const [phase, setPhase] = React.useState<ReportPhase>("done")
  const [sections, setSections] = React.useState<ReportSection[]>(SECTIONS.map((section) => ({ ...section, status: "done" })))
  const timer = React.useRef<ReturnType<typeof setInterval>>(undefined)
  React.useEffect(() => () => clearInterval(timer.current), [])
  return (
    <div className="flex h-[600px] w-full max-w-[820px] flex-col">
      <ResearchReport
        title={TITLE}
        phase={phase}
        sections={sections}
        sources={SOURCES}
        onStop={() => {
          clearInterval(timer.current)
          setPhase("done")
          setSections((all) => all.map((section) => ({ ...section, status: "done" })))
        }}
        onRewrite={(id) => {
          const full = id === "answer" ? REWRITTEN : SECTIONS.find((section) => section.id === id)!.text
          const words = full.split(/(?<=\s)/)
          let shown = 0
          setPhase("running")
          setSections((all) => all.map((section) => (section.id === id ? { ...section, status: "writing", text: "" } : section)))
          timer.current = setInterval(() => {
            shown += 2
            const over = shown >= words.length
            setSections((all) => all.map((section) => (section.id === id ? { ...section, status: over ? "done" : "writing", text: words.slice(0, shown).join("") } : section)))
            if (!over) return
            clearInterval(timer.current)
            setPhase("done")
          }, 80)
        }}
      />
    </div>
  )
}
