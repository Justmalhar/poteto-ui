"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { QuestionFlow } from "@/components/ai/question-flow"

export default function QuestionFlowSingle() {
  const [run, setRun] = React.useState(0)
  const [answered, setAnswered] = React.useState(false)
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">Before I scaffold the API, one thing to settle.</p>
      <QuestionFlow
        key={run}
        onComplete={() => setAnswered(true)}
        questions={[
          {
            id: "database",
            title: "Which database should the app use?",
            description: "I will write the schema and connection code for it.",
            options: [
              { label: "Postgres", description: "Local, in Docker" },
              { label: "Supabase", description: "Hosted Postgres with auth" },
              { label: "SQLite", description: "One file, no server" },
            ],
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
