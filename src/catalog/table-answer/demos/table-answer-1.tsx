"use client"

import { DownloadIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { TableAnswer, type TableAnswerData } from "@/components/generative/table-answer"

const data: TableAnswerData = {
  title: "Model pricing per million tokens",
  source: "Provider price pages, Dec 2026",
  columns: [
    { key: "model", label: "Model" },
    { key: "input", label: "Input", type: "number", format: { style: "currency", currency: "USD" } },
    { key: "output", label: "Output", type: "number", format: { style: "currency", currency: "USD" } },
    { key: "context", label: "Context", type: "number", format: { notation: "compact" } },
    { key: "latency", label: "p50 ms", type: "number" },
  ],
  rows: [
    { model: "Opus 5.5", input: 15, output: 75, context: 1_000_000, latency: 820 },
    { model: "Sonnet 5.5", input: 3, output: 15, context: 1_000_000, latency: 410 },
    { model: "Haiku 5.5", input: 0.8, output: 4, context: 200_000, latency: 190 },
    { model: "Fable 5.2", input: 20, output: 100, context: 1_000_000, latency: 1240 },
    { model: "Embed v4", input: 0.1, output: null, context: 32_000, latency: 45 },
  ],
}

export default function TableAnswerReady() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">Here are the five models side by side; press a column header to sort.</p>
      <TableAnswer
        data={data}
        actions={
          <AnswerCardAction>
            <DownloadIcon data-icon="inline-start" aria-hidden />
            Download
          </AnswerCardAction>
        }
      />
    </div>
  )
}
