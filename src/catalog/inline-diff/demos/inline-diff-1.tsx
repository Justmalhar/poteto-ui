"use client"

import * as React from "react"
import { InlineDiff } from "@/components/ai/inline-diff"

const ORIGINAL = "Our new onboarding flow is very fast and it lets teams start using the product in a few days instead of weeks."
const REVISED = "The new onboarding flow lets teams ship their first workflow in under an hour instead of weeks."

export default function InlineDiffReview() {
  const [text, setText] = React.useState(ORIGINAL)
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <InlineDiff original={ORIGINAL} revised={REVISED} onChange={setText} />
      <div className="rounded-lg bg-card p-4">
        <p className="text-caption font-medium text-muted-foreground">Resulting text</p>
        <p className="mt-1 text-ui font-normal text-foreground">{text}</p>
      </div>
    </div>
  )
}
