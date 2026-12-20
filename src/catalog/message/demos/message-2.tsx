"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Message } from "@/components/ai/message"

export default function MessageLanding() {
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <div key={run} className="flex flex-col gap-6">
        <Message role="user">
          {"Rewrite this so it sounds less like a legal notice:\n\n\"Users are hereby advised that sessions expire after 30 minutes of inactivity.\""}
        </Message>
        <Message role="assistant">
          Your session ends after 30 minutes without activity, so save your work if you step away.
        </Message>
      </div>
      <Button variant="secondary" size="sm" className="self-center" onClick={() => setRun((r) => r + 1)}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
