"use client"

import { BellIcon, PlusIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { StockCard, type StockQuote } from "@/components/generative/stock-card"

const nvda: StockQuote = {
  symbol: "NVDA",
  name: "NVIDIA Corporation",
  exchange: "NASDAQ",
  asOf: "Close Dec 18",
  price: 182.46,
  change: 4.31,
  changePercent: 2.42,
  series: [178.1, 178.9, 177.6, 179.4, 180.2, 179.8, 181.1, 180.6, 181.9, 182.8, 182.1, 182.46],
  stats: { open: 178.4, high: 183.12, low: 177.21, volume: 214_830_000, marketCap: 4_450_000_000_000, pe: 51.3 },
}

export default function StockCardReady() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">NVIDIA closed up 2.4% on the day, finishing near the top of its range.</p>
      <StockCard
        data={nvda}
        actions={
          <>
            <AnswerCardAction variant="default">
              <PlusIcon data-icon="inline-start" aria-hidden />
              Watchlist
            </AnswerCardAction>
            <AnswerCardAction>
              <BellIcon data-icon="inline-start" aria-hidden />
              Price alert
            </AnswerCardAction>
          </>
        }
      />
    </div>
  )
}
