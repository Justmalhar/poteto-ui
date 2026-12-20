"use client"

import { BellIcon, PlusIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { StockCard } from "@/components/generative/stock-card"

export default function StockCardLoading() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">Pulling the latest quote for Tesla now.</p>
      <StockCard
        state="loading"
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
