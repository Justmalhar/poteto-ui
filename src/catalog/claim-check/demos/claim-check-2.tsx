"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ClaimCheck, type Claim } from "@/components/ai/claim-check"

const GUIDE = { url: "https://docs.fernmail.example/limits", title: "Sending limits" }

const CLAIMS: Claim[] = [
  {
    id: "limit",
    text: "The free plan sends up to 300 emails a day.",
    verdict: "supported",
    passages: [{ source: GUIDE, text: "Free workspaces can send 300 emails each day.", match: "300 emails each day" }],
  },
  {
    id: "reset",
    text: "The count resets at midnight UTC.",
    verdict: "supported",
    passages: [{ source: GUIDE, text: "Limits reset every day at 00:00 UTC.", match: "00:00 UTC" }],
  },
  {
    id: "queue",
    text: "Emails over the limit wait and go out the next day.",
    verdict: "supported",
    passages: [{ source: GUIDE, text: "Anything over the limit is queued and sent after the reset.", match: "queued and sent after the reset" }],
  },
]

export default function ClaimCheckLive() {
  const [checked, setChecked] = React.useState(0)
  React.useEffect(() => {
    if (checked >= CLAIMS.length) return
    const timer = setTimeout(() => setChecked(checked + 1), 1100)
    return () => clearTimeout(timer)
  }, [checked])
  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-3">
      <ClaimCheck answer={CLAIMS.map((claim, index) => (index < checked ? claim : { ...claim, verdict: "checking" }))} />
      <Button variant="outline" size="sm" disabled={checked < CLAIMS.length} onClick={() => setChecked(0)}>
        Check again
      </Button>
    </div>
  )
}
