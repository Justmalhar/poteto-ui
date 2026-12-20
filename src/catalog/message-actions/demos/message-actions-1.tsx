"use client"

import { Message } from "@/components/ai/message"
import { MessageActions } from "@/components/ai/message-actions"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"

const REPLY =
  "Use a partial index on orders where status is pending. It stays small because rows leave it as soon as they ship, and the dashboard query only ever reads pending orders."

export default function MessageActionsHover() {
  const { text, streaming, done, replay } = useSimulatedStream(REPLY, { startDelay: 200 })
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user">How do I speed up the pending orders dashboard?</Message>
      <Message
        role="assistant"
        footer={done && <MessageActions content={REPLY} onRegenerate={replay} className="-ml-1.5" />}
      >
        <StreamingText text={text} streaming={streaming} />
      </Message>
    </div>
  )
}
