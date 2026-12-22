"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { GhostText } from "@/components/ai/ghost-text"

const START = "Draft a reply that"

export default function GhostTextNarrow() {
  const [draft, setDraft] = React.useState(START)
  return (
    <GhostText value={draft} suggestion={{ for: START, text: " thanks them for waiting, gives the new delivery date and offers free returns" }} className="max-w-[300px]">
      <Composer value={draft} onValueChange={setDraft} />
    </GhostText>
  )
}
