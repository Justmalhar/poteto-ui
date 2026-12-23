"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { MessageDelivery } from "@/components/ai/message-delivery"

export default function ComposerReconnecting() {
  const [offline, setOffline] = React.useState(true)
  const [held, setHeld] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-5 rounded-xl bg-card p-4">
      <div className="flex flex-col gap-5 px-1">
        <Message role="assistant">The venue holds 80 people and is free on 14 and 21 May. Which date should I book?</Message>
        {held.map((text, i) => (
          <Message key={i} role="user" footer={i === held.length - 1 && <MessageDelivery state={offline ? "waiting" : "sent"} />}>
            {text}
          </Message>
        ))}
      </div>
      <Composer
        defaultValue="Book the 21st, and ask if we can set up the night before"
        status={offline ? "reconnecting" : "idle"}
        notice={offline ? "Reconnecting. What you send goes out when you are back." : null}
        onFiles={() => {}}
        onSubmit={(text) => setHeld((now) => [...now, text])}
      />
      <Button variant="outline" size="sm" className="self-center" onClick={() => setOffline(!offline)}>
        {offline ? "Bring the connection back" : "Drop the connection"}
      </Button>
    </div>
  )
}
