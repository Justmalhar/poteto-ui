"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { QuestionFlow } from "@/components/ai/question-flow"

export default function QuestionFlowSteps() {
  const [run, setRun] = React.useState(0)
  const [answered, setAnswered] = React.useState(false)
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <QuestionFlow
        key={run}
        onComplete={() => setAnswered(true)}
        questions={[
          {
            id: "audience",
            title: "Who is the landing page for?",
            options: ["Developers", "Small business owners", "Enterprise buyers"],
            allowOther: true,
          },
          {
            id: "tone",
            title: "What tone should the copy take?",
            options: ["Plain and direct", "Warm and friendly", "Technical and precise"],
          },
          {
            id: "cta",
            title: "What should the main button do?",
            options: ["Start a free trial", "Book a demo", "Join the waitlist"],
            allowOther: true,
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
