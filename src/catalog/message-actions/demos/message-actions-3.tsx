"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { MessageActions, type Feedback } from "@/components/ai/message-actions"
import { MessageFeedback } from "@/components/ai/message-feedback"

const REPLY = "You can return the headphones until 30 June. Keep the box, because the shop asks for it."

export default function MessageActionsFeedback() {
  const [vote, setVote] = React.useState<Feedback>("dislike")
  const [open, setOpen] = React.useState(true)
  const [status, setStatus] = React.useState<"idle" | "sending" | "sent">("idle")

  React.useEffect(() => {
    if (status !== "sending") return
    const timer = setTimeout(() => setStatus("sent"), 900)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user">How long do I have to return these headphones?</Message>
      <Message
        role="assistant"
        footer={
          <div className="w-full min-w-0">
            <MessageActions
              content={REPLY}
              reveal="always"
              defaultFeedback={vote}
              onRegenerate={() => {}}
              onFeedback={(next) => {
                setVote(next)
                setOpen(next === "dislike")
                setStatus("idle")
              }}
              className="-ml-1.5"
            />
            <MessageFeedback open={open} onOpenChange={setOpen} status={status} onSend={() => setStatus("sending")} />
          </div>
        }
      >
        {REPLY}
      </Message>
    </div>
  )
}
