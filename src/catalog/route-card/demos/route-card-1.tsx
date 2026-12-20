"use client"

import { Share2Icon } from "lucide-react"
import { Message } from "@/components/ai/message"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { RouteCard } from "@/components/generative/route-card"
import { officeToFerry } from "@/components/generative/route-card-data"

export default function RouteCardDrive() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">How long to drive to the Ferry Building from the office?</Message>
      <p className="text-prose font-normal text-foreground">About 14 minutes with light traffic. Folsom is quicker than Market right now.</p>
      <RouteCard
        data={officeToFerry}
        defaultMode="drive"
        actions={
          <AnswerCardAction>
            <Share2Icon data-icon="inline-start" aria-hidden />
            Share ETA
          </AnswerCardAction>
        }
      />
    </div>
  )
}
