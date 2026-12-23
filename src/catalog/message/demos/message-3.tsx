"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { MessageDelivery, type MessageDeliveryState } from "@/components/ai/message-delivery"

export default function MessageNotSent() {
  const [state, setState] = React.useState<MessageDeliveryState>("failed")

  React.useEffect(() => {
    if (state !== "sending") return
    const timer = setTimeout(() => setState("sent"), 1400)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user">Can you move my 3 pm with Ines to Thursday?</Message>
      <Message role="assistant">Thursday at 3 pm is free for both of you. Shall I send the new invite?</Message>
      <Message
        role="user"
        footer={<MessageDelivery state={state} reason="The connection dropped." onRetry={() => setState("sending")} />}
      >
        Yes, and add the budget sheet to it.
      </Message>
    </div>
  )
}
