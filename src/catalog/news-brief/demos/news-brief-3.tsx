"use client"

import { Message } from "@/components/ai/message"
import { NewsBrief, type NewsBriefData } from "@/components/generative/news-brief"

const market: NewsBriefData = {
  title: "Markets at the close",
  source: "US markets, Dec 18 close",
  figures: [
    { label: "S&P 500", value: 6412.3, change: 0.84, format: { minimumFractionDigits: 2 } },
    { label: "Nasdaq", value: 21208.9, change: 1.37, format: { minimumFractionDigits: 2 } },
    { label: "10Y yield", value: 4.12, change: -0.06, changeUnit: "points", format: { minimumFractionDigits: 2, maximumFractionDigits: 2 } },
  ],
  headlines: [
    {
      outlet: "Harbor Ledger",
      time: "16:10 ET",
      tag: "NVDA",
      title: "Chipmakers lead after a strong data center outlook",
      summary: "The sector index rose 3.1%, its best day since October.",
      sources: [{ url: "https://harborledger.example/chips-rally", title: "Chip stocks rally into the close" }],
    },
    {
      outlet: "Ticker Street",
      time: "15:45 ET",
      tag: "Rates",
      title: "Yields slip as inflation expectations cool",
      summary: "Traders now price two cuts by June, up from one last week.",
      sources: [{ url: "https://tickerstreet.example/yields", title: "Treasury yields fall" }],
    },
    {
      outlet: "The Meridian Post",
      time: "14:30 ET",
      tag: "Energy",
      title: "Oil falls 2% on higher inventories",
      summary: "Energy was the only sector to finish lower.",
      sources: [{ url: "https://meridianpost.example/oil-inventories", title: "Crude slides after stockpile build" }],
    },
  ],
  changes: [
    { kind: "new", text: "Nasdaq closed at a record for the first time this month" },
    { kind: "updated", text: "Rate cut odds for March rose from 41% to 58%" },
  ],
  followUps: ["How did my watchlist do?", "Why did yields fall?", "Compare NVDA and AMD today"],
}

export default function NewsBriefMarket() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">How did the market close today?</Message>
      <p className="text-prose font-normal text-foreground">Up across the board, led by chipmakers. The Nasdaq set a new record.</p>
      <NewsBrief data={market} />
    </div>
  )
}
