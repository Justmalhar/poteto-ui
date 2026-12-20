"use client"

import { StockCompareCard, type StockCompareQuote } from "@/components/generative/stock-card"

const quotes: StockCompareQuote[] = [
  {
    symbol: "MSFT",
    name: "Microsoft Corporation",
    price: 487.1,
    change: 5.62,
    changePercent: 1.17,
    series: [481.5, 482.2, 481.9, 483.6, 484.1, 485.3, 484.8, 486.2, 486.9, 487.1],
  },
  {
    symbol: "GOOGL",
    name: "Alphabet Inc. Class A",
    price: 301.84,
    change: 0.54,
    changePercent: 0.18,
    series: [301.3, 302.4, 301.1, 300.6, 301.9, 302.8, 302.2, 301.5, 301.6, 301.84],
  },
  {
    symbol: "AMZN",
    name: "Amazon.com, Inc.",
    price: 221.27,
    change: -2.94,
    changePercent: -1.31,
    series: [224.2, 223.8, 223.1, 222.6, 223.0, 222.1, 221.5, 221.9, 221.0, 221.27],
  },
]

export default function StockCardCompare() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">Microsoft led the three today while Amazon slipped about 1.3%.</p>
      <StockCompareCard data={quotes} source="NASDAQ, percent change since open" />
    </div>
  )
}
