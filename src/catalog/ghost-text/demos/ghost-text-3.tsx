"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { GhostText } from "@/components/ai/ghost-text"
import { Message } from "@/components/ai/message"

const NEXT = "Move the tasting to Thursday and tell Ingrid"

export default function GhostTextNextPrompt() {
  const [draft, setDraft] = React.useState("")
  const [turns, setTurns] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-5 rounded-xl bg-card p-4">
      <Message role="user" animate={false}>
        Is anything on my calendar at risk this week?
      </Message>
      <Message role="assistant" animate={false}>
        One thing. The menu tasting on Wednesday overlaps with the fire inspection. Thursday at 14:00 is free for everyone but Ingrid, who can join from 14:30.
      </Message>
      {turns.map((turn, index) => (
        <Message key={index} role="user">
          {turn}
        </Message>
      ))}
      <GhostText value={draft} suggestion={turns.length ? null : { for: "", text: NEXT }}>
        <Composer value={draft} onValueChange={setDraft} onSubmit={(text) => setTurns((all) => [...all, text])} placeholder="Reply" />
      </GhostText>
    </div>
  )
}
