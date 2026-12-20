"use client"

import { Message } from "@/components/ai/message"
import { ChartAnswer, type ChartAnswerData } from "@/components/generative/chart-answer"

const data: ChartAnswerData = {
  kind: "bar",
  title: "Revenue by region",
  source: "Finance close, Q3 and Q4 2026",
  insight: "Every region grew quarter over quarter; APAC grew the most at 38%.",
  categoryKey: "region",
  categoryLabel: "Region",
  format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  series: [
    { key: "q3", label: "Q3" },
    { key: "q4", label: "Q4" },
  ],
  rows: [
    { region: "North America", q3: 4_120_000, q4: 4_780_000 },
    { region: "EMEA", q3: 2_640_000, q4: 3_010_000 },
    { region: "APAC", q3: 1_450_000, q4: 2_000_000 },
    { region: "LATAM", q3: 610_000, q4: 702_000 },
  ],
  summary: "Bar chart of revenue by region for Q3 and Q4. North America 4.12M to 4.78M, EMEA 2.64M to 3.01M, APAC 1.45M to 2.0M, LATAM 0.61M to 0.70M.",
  figure: { value: 10_492_000, label: "Q4 total", delta: 19.6 },
}

export default function ChartAnswerBar() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Compare Q3 and Q4 revenue by region</Message>
      <p className="text-prose font-normal text-foreground">Q4 closed about 20% above Q3. Hover a quarter in the legend to isolate it.</p>
      <ChartAnswer data={data} />
    </div>
  )
}
