"use client"

import { SparklesIcon } from "lucide-react"
import { Message } from "@/components/ai/message"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"

const REPLY =
  "Start with the cache key. Your handler builds it from the full URL, so every tracking parameter creates a new entry. Strip utm_source and friends before hashing and the hit rate should climb back above 90 percent."

export default function MessageConversation() {
  const { text, streaming } = useSimulatedStream(REPLY, { loop: true, startDelay: 900 })
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user">Why did our CDN hit rate drop to 40 percent after Tuesday's deploy?</Message>
      <Message role="assistant" avatar={<SparklesIcon />}>
        <StreamingText text={text} streaming={streaming} />
      </Message>
    </div>
  )
}
