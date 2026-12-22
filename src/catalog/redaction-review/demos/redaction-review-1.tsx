"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { RedactionReview, findSensitive } from "@/components/ai/redaction-review"

const START = "Why does this call fail for ingrid.solberg@fjordline.example? I use sk-live-7Hq2Lm9Xw4Tz8Rb1Vc6N and the card 4242 4242 4242 4242."

export default function RedactionReviewComposer() {
  const [draft, setDraft] = React.useState(START)
  const [sent, setSent] = React.useState("The payment endpoint started to answer 402 this morning.")
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-5 rounded-xl bg-card p-4">
      <Message role="user" animate={false}>
        {sent}
      </Message>
      <RedactionReview value={draft} findings={findSensitive(draft)} onOverride={() => {}} overrideNote="Your workspace admins can read this.">
        <Composer value={draft} onValueChange={setDraft} onSubmit={setSent} placeholder="Paste a key or an email to see it caught" />
      </RedactionReview>
    </div>
  )
}
