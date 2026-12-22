"use client"

import * as React from "react"
import { ResearchReport, type ReportSection } from "@/components/ai/research-report"
import { SECTIONS, SOURCES, TITLE } from "./heating"

const FAILED: ReportSection = { id: "options", title: "Options compared", status: "failed", error: "The quote from Aldous Heating could not be opened. It asks for a password." }

export default function ResearchReportNarrow() {
  const [options, setOptions] = React.useState<ReportSection>(FAILED)
  const [running, setRunning] = React.useState(false)
  const [building, , grant, risks] = SECTIONS.slice(1)
  return (
    <div className="flex h-[560px] w-full max-w-[360px] flex-col">
      <ResearchReport
        title={TITLE}
        phase={running ? "running" : "done"}
        sections={[options, { ...grant, status: "done" }, { ...risks, status: "done" }, { ...building, status: "done" }]}
        sources={SOURCES}
        onRetry={() => {
          setRunning(true)
          setOptions({ ...FAILED, status: "reading", detail: "Reading the quote again" })
          setTimeout(() => {
            setOptions({ ...SECTIONS[2], status: "done" })
            setRunning(false)
          }, 2200)
        }}
      />
    </div>
  )
}
