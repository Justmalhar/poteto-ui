"use client"

import { DownloadIcon } from "lucide-react"
import { Message } from "@/components/ai/message"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { ChartAnswer, type ChartAnswerData } from "@/components/generative/chart-answer"

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
// Seeded curve so the demo renders the same figures on every visit.
const rows = months.map((month, i) => ({
  month,
  active: Math.round(18400 + i * 2950 + Math.sin(i * 1.7) * 900),
  paid: Math.round(2100 + i * 520 + Math.cos(i * 1.3) * 160),
}))

const data: ChartAnswerData = {
  kind: "line",
  title: "Weekly active users",
  source: "Product analytics, Jul to Dec 2026",
  insight: "Active users nearly doubled since July, and paid seats grew faster in the last two months.",
  categoryKey: "month",
  categoryLabel: "Month",
  series: [
    { key: "active", label: "Active users" },
    { key: "paid", label: "Paid seats" },
  ],
  rows,
  summary: `Line chart. Active users rose from ${rows[0].active} in July to ${rows[5].active} in December; paid seats rose from ${rows[0].paid} to ${rows[5].paid}.`,
  figure: { value: rows[5].active, label: "in December", delta: +(((rows[5].active / rows[0].active) - 1) * 100).toFixed(1) },
}

export default function ChartAnswerLine() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">How has usage trended over the last six months?</Message>
      <p className="text-prose font-normal text-foreground">Steady growth every month. Here is the trend; switch to the table for exact counts.</p>
      <ChartAnswer
        data={data}
        actions={
          <AnswerCardAction>
            <DownloadIcon data-icon="inline-start" aria-hidden />
            Export CSV
          </AnswerCardAction>
        }
      />
    </div>
  )
}
