"use client"

import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"

const REPLY = "Short answer: yes. Long answer: only if the retry is idempotent, so add a request key first."

export default function StreamingTextPace() {
  const slow = useSimulatedStream(REPLY, { wordsPerTick: 1, interval: 160 })
  const fast = useSimulatedStream(REPLY, { wordsPerTick: 5, interval: 90 })
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <div className="flex flex-col gap-1">
        <span className="text-caption font-medium text-muted-foreground">Small chunks, slow model</span>
        <StreamingText text={slow.text} streaming={slow.streaming} className="min-h-12" />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-caption font-medium text-muted-foreground">Large chunks, fast model</span>
        <StreamingText text={fast.text} streaming={fast.streaming} className="min-h-12" />
      </div>
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => {
          slow.replay()
          fast.replay()
        }}
      >
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
