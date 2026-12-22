"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ExpandableText } from "@/components/ui/expandable-text"

const WORDS =
  "The outage began at 09:12 when a certificate expired on the payments gateway. Checkout failed for 23 minutes in two regions. The renewal job had been paused during the March migration and nobody turned it back on. The alert fired, but it went to a channel that was archived in April. Tomas renewed the certificate by hand at 09:35 and orders recovered within a minute. Two changes follow. The renewal job now runs daily and reports to the on-call channel, and the gateway refuses to start with a certificate that has less than 14 days left.".split(" ")

export default function ExpandableTextStreaming() {
  const [count, setCount] = React.useState(12)
  const done = count >= WORDS.length
  React.useEffect(() => {
    if (done) return
    const timer = setTimeout(() => setCount((n) => n + 1), 60)
    return () => clearTimeout(timer)
  }, [count, done])

  return (
    <div className="flex h-[340px] w-full max-w-[420px] flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-title font-medium">Incident summary</span>
        <Button size="sm" variant="secondary" disabled={!done} onClick={() => setCount(12)}>Write again</Button>
      </div>
      <ExpandableText lines={3} className="text-prose">
        <p aria-busy={!done}>{WORDS.slice(0, count).join(" ")}</p>
      </ExpandableText>
    </div>
  )
}
