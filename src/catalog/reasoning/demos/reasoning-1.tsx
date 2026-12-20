"use client"

import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Reasoning } from "@/components/ai/reasoning"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"

const THOUGHTS =
  "The user wants the cheapest way to run a nightly job. A cron on their existing server costs nothing extra, but they said the server sleeps at night. A scheduled serverless function wakes on its own and the free tier covers one run a day. That is the better fit."
const ANSWER = "Use a scheduled serverless function. One run a night fits inside the free tier, and it does not depend on your server being awake."

export default function ReasoningLive() {
  const thinking = useSimulatedStream(THOUGHTS, { interval: 120, wordsPerTick: 1 })
  const answer = useSimulatedStream(thinking.done ? ANSWER : "", { startDelay: 300 })
  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <Reasoning streaming={!thinking.done}>
        {thinking.text}
      </Reasoning>
      <StreamingText text={answer.text} streaming={answer.streaming} className="min-h-12" />
      <Button
        variant="secondary"
        size="sm"
        className="mt-2 self-start"
        onClick={() => {
          thinking.replay()
          answer.replay()
        }}
      >
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
