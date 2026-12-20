"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { ErrorState } from "@/components/ai/error-state"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"

const REPLY = "Your March invoice is $214.60. It went up $18 because two seats were added on March 9."

export default function ErrorStateRetry() {
  const [phase, setPhase] = React.useState<"failed" | "retrying" | "ok">("failed")
  const { text, streaming, done } = useSimulatedStream(phase === "ok" ? REPLY : "", { startDelay: 100 })

  React.useEffect(() => {
    if (phase === "retrying") {
      const timer = setTimeout(() => setPhase("ok"), 1200)
      return () => clearTimeout(timer)
    }
    if (phase === "ok" && done && text) {
      const timer = setTimeout(() => setPhase("failed"), 3000)
      return () => clearTimeout(timer)
    }
  }, [phase, done, text])

  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user" animate={false}>Why is my invoice higher this month?</Message>
      {phase === "ok" ? (
        <Message role="assistant">
          <StreamingText text={text} streaming={streaming} />
        </Message>
      ) : (
        <ErrorState
          reason="The connection dropped before a reply arrived."
          retrying={phase === "retrying"}
          onRetry={() => setPhase("retrying")}
        />
      )}
    </div>
  )
}
