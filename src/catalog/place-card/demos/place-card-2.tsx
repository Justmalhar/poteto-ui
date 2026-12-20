"use client"

import * as React from "react"
import { PlaceCard } from "@/components/generative/place-card"

export default function PlaceCardError() {
  const [state, setState] = React.useState<"error" | "loading">("error")
  React.useEffect(() => {
    if (state !== "loading") return
    const timer = window.setTimeout(() => setState("error"), 1400)
    return () => window.clearTimeout(timer)
  }, [state])

  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">I tried to look up ramen near Shibuya Station, but the places search failed.</p>
      <PlaceCard
        state={state}
        source="Places search"
        error="Places search returned 503. The provider is rate limiting this key."
        onRetry={() => setState("loading")}
      />
    </div>
  )
}
