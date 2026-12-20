"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { TypingIndicator } from "@/components/ai/typing-indicator"

export default function TypingIndicatorThread() {
  const [replied, setReplied] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setReplied((r) => !r), replied ? 2600 : 2400)
    return () => clearTimeout(timer)
  }, [replied])
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user">Can you move our sync to 3pm?</Message>
      <div className="min-h-11">
        {replied ? (
          <Message role="assistant">Done. Everyone got the updated invite for 3pm today.</Message>
        ) : (
          <TypingIndicator />
        )}
      </div>
    </div>
  )
}
