"use client"

import { ArrowLeftRightIcon, BellIcon, CopyIcon } from "lucide-react"
import { NumberTicker } from "@/components/ai/number-ticker"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardDelta,
  AnswerCardFooter,
  AnswerCardHeader,
} from "@/components/generative/answer-card"

export default function AnswerCardReady() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">At today&apos;s mid-market rate, your 1,000 dollars comes to about 156 thousand yen.</p>
      <AnswerCard>
        <AnswerCardHeader icon={<ArrowLeftRightIcon />} title="1,000 USD in JPY" source="Open Exchange Rates, 09:42 UTC" />
        <AnswerCardBody>
          <div className="flex flex-col gap-2">
            <NumberTicker
              value={156420}
              format={{ style: "currency", currency: "JPY" }}
              className="self-start text-figure font-medium text-foreground"
            />
            <div className="flex flex-wrap items-center gap-2 text-ui font-medium">
              <AnswerCardDelta value={0.84} pill />
              <span className="text-caption text-muted-foreground">vs yesterday, 1 USD = 156.42 JPY</span>
            </div>
          </div>
        </AnswerCardBody>
        <AnswerCardFooter>
          <AnswerCardAction variant="default">
            <ArrowLeftRightIcon data-icon="inline-start" aria-hidden />
            Swap
          </AnswerCardAction>
          <AnswerCardAction>
            <CopyIcon data-icon="inline-start" aria-hidden />
            Copy
          </AnswerCardAction>
          <AnswerCardAction>
            <BellIcon data-icon="inline-start" aria-hidden />
            Rate alert
          </AnswerCardAction>
        </AnswerCardFooter>
      </AnswerCard>
    </div>
  )
}
