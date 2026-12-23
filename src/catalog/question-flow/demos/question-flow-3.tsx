"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { QuestionFlow } from "@/components/ai/question-flow"

export default function QuestionFlowSeveral() {
  const [run, setRun] = React.useState(0)
  const [answered, setAnswered] = React.useState(false)
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">I can set up the weekly report now. Two things to settle first.</p>
      <QuestionFlow
        key={run}
        onComplete={() => setAnswered(true)}
        questions={[
          {
            id: "numbers",
            title: "Which numbers should it include?",
            multiple: true,
            options: ["New customers", "Refunds", "Reply time", { label: "Stock", description: "Only items that run low" }],
            allowOther: true,
          },
          {
            id: "day",
            title: "When should it arrive?",
            options: ["Monday at 8:00", "Friday at 16:00"],
            defaultAnswer: "Monday at 8:00",
          },
        ]}
      />
      {answered && (
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() => {
            setAnswered(false)
            setRun((r) => r + 1)
          }}
        >
          <RotateCcwIcon data-icon="inline-start" aria-hidden />
          Start over
        </Button>
      )}
    </div>
  )
}
