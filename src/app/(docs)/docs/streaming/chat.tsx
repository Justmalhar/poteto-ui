"use client"

import { useEffect, useRef, useState } from "react"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { StreamingText } from "@/components/ai/streaming-text"
import { Thread, ThreadItem } from "@/components/ai/thread"

type Turn = { prompt: string; answer: string }

export default function Chat() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [busy, setBusy] = useState(false)
  const request = useRef<AbortController | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  async function send(prompt: string) {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setTurns((items) => [...items, { prompt, answer: "" }])

    function append(text: string) {
      setTurns((items) => {
        const turn = items[items.length - 1]
        return [...items.slice(0, -1), { prompt, answer: turn.answer + text }]
      })
    }

    try {
      const response = await fetch("/api/example-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: /stop|cancel/i.test(prompt) ? "stop" : "stream" }),
        signal: controller.signal,
      })
      if (!response.ok || !response.body) throw new Error("No response")
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        append(value)
      }
    } catch {
      append(controller.signal.aborted ? "\nStopped." : "\nCould not load the reply. Try again.")
    } finally {
      request.current = null
      setBusy(false)
    }
  }

  return (
    <div className="h-[400px]">
      <Thread
        streaming={busy}
        footer={
          <Composer
            status={busy ? "streaming" : "idle"}
            onSubmit={send}
            onStop={() => request.current?.abort()}
            placeholder="How can I stop a reply?"
          />
        }
      >
        <ThreadItem>
          <Message role="assistant">Ask me how streaming works or how to stop a reply.</Message>
        </ThreadItem>
        {turns.map((turn, index) => (
          <ThreadItem key={index}>
            <Message role="user">{turn.prompt}</Message>
            <Message role="assistant">
              <StreamingText text={turn.answer} streaming={busy && index === turns.length - 1} />
            </Message>
          </ThreadItem>
        ))}
      </Thread>
    </div>
  )
}
