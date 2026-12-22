"use client"

import { Message } from "@/components/ai/message"
import { QuoteChip, SelectionSource } from "@/components/ai/selection-toolbar"

export default function SelectionToolbarSent() {
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-5 rounded-xl bg-card p-4">
      <SelectionSource source="lease-1">
        <Message role="assistant" animate={false}>
          <p>Three clauses need a second look.</p>
          <ol className="mt-2 list-decimal space-y-1 ps-5">
            <li>Rent rises 4 percent a year, whatever inflation does.</li>
            <li>You pay for repairs to the shared boiler.</li>
            <li>Notice is 12 months, and 6 is common here.</li>
          </ol>
        </Message>
      </SelectionSource>
      <div className="flex flex-col items-end gap-1.5">
        <QuoteChip quote={{ source: "lease-1", start: 86, end: 127, text: "You pay for repairs to the shared boiler." }} className="w-auto max-w-[85%]" />
        <Message role="user" animate={false}>
          What would be a fair version of this one?
        </Message>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <QuoteChip quote={{ source: "lease-0", start: 0, end: 0, text: "The deposit is three months of rent, held by the agent.", missing: true }} className="w-auto max-w-[85%]" />
        <Message role="user" animate={false}>
          And is this legal?
        </Message>
      </div>
    </div>
  )
}
