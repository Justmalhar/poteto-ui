"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { QuoteChip, SelectionSource, SelectionToolbar, type Quote, type SelectionAnswer } from "@/components/ai/selection-toolbar"

const START: Quote[] = [{ source: "roof-1", start: 116, end: 178, text: "The 9 kW system pays back in 7.4 years at today's feed-in rate" }]

const ANSWER = "The feed-in rate is what the grid pays for power you do not use. At 6 cents it adds about 310 euros a year here. If it fell to 4 cents, payback would move from 7.4 to about 8.1 years."

export default function SelectionToolbarChat() {
  const [quotes, setQuotes] = React.useState(START)
  const [answer, setAnswer] = React.useState<SelectionAnswer>()
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  return (
    <SelectionToolbar
      className="flex w-full max-w-[560px] flex-col gap-5 rounded-xl bg-card p-4"
      onQuote={(next) => setQuotes((all) => [...all, ...next])}
      onAsk={() => {
        setAnswer({ status: "thinking" })
        timer.current = setTimeout(() => setAnswer({ status: "done", text: ANSWER }), 1400)
      }}
      answer={answer}
      onClose={() => clearTimeout(timer.current)}
    >
      <Message role="user" animate={false}>
        Is solar worth it for the bakery roof?
      </Message>
      <SelectionSource source="roof-1">
        <Message role="assistant" animate={false}>
          <p>Yes, if you plan to stay past 2034. Your ovens run from 3 to 11 in the morning, so only half the power is used on site. The 9 kW system pays back in 7.4 years at today&apos;s feed-in rate. A battery would lift your own use to 70 percent, but it adds 2 years to the payback.</p>
        </Message>
      </SelectionSource>
      <Composer
        placeholder="Select words above, or ask about the quote"
        attachments={
          quotes.length > 0 && (
            <div className="flex flex-col gap-1.5">
              {quotes.map((quote, index) => (
                <QuoteChip key={index} quote={quote} onRemove={() => setQuotes(quotes.filter((entry) => entry !== quote))} className="rounded-lg" />
              ))}
            </div>
          )
        }
        canSubmit={quotes.length > 0 || undefined}
        onSubmit={() => setQuotes([])}
      />
    </SelectionToolbar>
  )
}
