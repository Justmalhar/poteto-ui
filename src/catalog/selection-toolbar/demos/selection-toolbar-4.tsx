"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { QuoteChip, SelectionSource, SelectionToolbar, type Quote } from "@/components/ai/selection-toolbar"

const REPLY = "Start with the soil. Clay holds water, so mix in grit before you plant. Lavender wants six hours of sun and almost no feeding. Thyme fills the gaps between stones and takes light foot traffic. Water both twice a week in the first summer, then leave them to the rain."

export default function SelectionToolbarStreaming() {
  const [quotes, setQuotes] = React.useState<Quote[]>([])
  const [shown, setShown] = React.useState(120)
  const streaming = shown < REPLY.length
  React.useEffect(() => {
    if (!streaming) return
    const timer = setInterval(() => setShown((count) => count + 3), 90)
    return () => clearInterval(timer)
  }, [streaming])
  return (
    <SelectionToolbar className="flex w-full max-w-[300px] flex-col gap-4 rounded-xl bg-card p-3" onQuote={(next) => setQuotes((all) => [...all, ...next])}>
      <SelectionSource source="garden-1" aria-busy={streaming}>
        <Message role="assistant" animate={false}>
          {REPLY.slice(0, shown)}
        </Message>
      </SelectionSource>
      <Composer
        placeholder="Quote as it writes"
        status={streaming ? "streaming" : "idle"}
        queueing
        onStop={() => setShown(REPLY.length)}
        attachments={quotes.map((quote, index) => (
          <QuoteChip key={index} quote={quote} onRemove={() => setQuotes(quotes.filter((entry) => entry !== quote))} className="rounded-lg" />
        ))}
        onSubmit={() => setQuotes([])}
      />
    </SelectionToolbar>
  )
}
