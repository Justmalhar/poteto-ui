"use client"

import { Message } from "@/components/ai/message"
import { ChartAnswer, type ChartAnswerData } from "@/components/generative/chart-answer"

const data: ChartAnswerData = {
  kind: "donut",
  title: "Token spend by feature",
  source: "Usage logs, December 2026",
  insight: "Chat still takes almost half of the spend, but the coding agent now costs more than search and files combined.",
  categoryKey: "feature",
  categoryLabel: "Feature",
  format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  series: [{ key: "spend", label: "Spend" }],
  rows: [
    { feature: "Chat", spend: 4820 },
    { feature: "Coding agent", spend: 2960 },
    { feature: "Search", spend: 1240 },
    { feature: "Files", spend: 830 },
    { feature: "Memory", spend: 410 },
  ],
  summary: "Donut chart of token spend by feature, 10,260 dollars in total. Chat 47%, Coding agent 29%, Search 12%, Files 8%, Memory 4%.",
}

export default function ChartAnswerDonut() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Where is our token spend going this month?</Message>
      <p className="text-prose font-normal text-foreground">You have spent $10,260 so far in December. Here is how it splits across features.</p>
      <ChartAnswer data={data} />
    </div>
  )
}
