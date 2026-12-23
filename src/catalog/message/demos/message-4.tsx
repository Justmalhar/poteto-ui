"use client"

import { ExpandableText } from "@/components/ui/expandable-text"
import { Message } from "@/components/ai/message"

const PROMPT = `Write the release note for version 4.2. Our readers are store managers, not engineers, so keep it plain.

What changed:
1. Stock counts now update within a minute of a sale. It used to take up to an hour.
2. You can print shelf labels in batches of 200.
3. The returns screen remembers the last reason you picked.

Known problem: label printing is slow on the older till printers. A fix comes in 4.3.

Start with the stock counts, because that is what people asked for. Do not mention the database move. End with where to get help, and keep the whole note under 120 words.`

export default function MessageLongPrompt() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user">
        <ExpandableText lines={5}>{PROMPT}</ExpandableText>
      </Message>
      <Message role="assistant">
        Your stock counts are now up to date within a minute of every sale, so what you see on the screen is what is on the shelf.
      </Message>
    </div>
  )
}
