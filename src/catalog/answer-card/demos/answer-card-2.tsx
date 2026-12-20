"use client"

import * as React from "react"
import { ArrowLeftRightIcon, CopyIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardDelta,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardState,
} from "@/components/generative/answer-card"
import { Skeleton } from "@/components/ui/skeleton"

const STATES: AnswerCardState[] = ["loading", "ready", "error", "stale"]

export default function AnswerCardStates() {
  const [state, setState] = React.useState<AnswerCardState>("loading")
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Card state">
        {STATES.map((s) => (
          <Button
            key={s}
            size="xs"
            variant={s === state ? "default" : "secondary"}
            aria-pressed={s === state}
            onClick={() => setState(s)}
            className="capitalize"
          >
            {s}
          </Button>
        ))}
      </div>
      <p className="text-prose font-normal text-foreground">Here is the euro rate you asked for.</p>
      <AnswerCard
        state={state}
        updated="Updated 2h ago"
        error="The exchange rate service timed out after 10 seconds."
        onRetry={() => setState("loading")}
      >
        <AnswerCardHeader icon={<ArrowLeftRightIcon />} title="1 EUR in USD" source="European Central Bank" />
        <AnswerCardBody
          skeleton={
            <div className="flex flex-col gap-2">
              <Skeleton className="h-8 w-28 rounded-xs" />
              <Skeleton className="h-[22px] w-40 rounded-full" />
            </div>
          }
        >
          <div className="flex flex-col gap-2">
            <span className="text-figure font-medium text-foreground tabular-nums">$1.0874</span>
            <div className="flex items-center gap-2">
              <AnswerCardDelta value={-0.31} pill />
              <span className="text-caption font-medium text-muted-foreground">vs yesterday</span>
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
        </AnswerCardFooter>
      </AnswerCard>
    </div>
  )
}
