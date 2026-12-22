"use client"

import * as React from "react"
import { CheckIcon, GlobeIcon, Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LabelSwap } from "@/components/ui/label-swap"

const LABELS = {
  draft: <><GlobeIcon aria-hidden /> Publish agent</>,
  publishing: <><Loader2Icon aria-hidden className="motion-safe:animate-spin" /> Publishing</>,
  live: <><CheckIcon aria-hidden /> Live</>,
}

export default function LabelSwapPublish() {
  const [state, setState] = React.useState<keyof typeof LABELS>("draft")
  React.useEffect(() => {
    if (state !== "publishing") return
    const timer = setTimeout(() => setState("live"), 1600)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <div className="flex w-full max-w-[400px] items-center gap-3 rounded-lg bg-card p-4 shadow-ring">
      <div className="min-w-0 flex-1">
        <p className="truncate text-label font-medium">Returns desk</p>
        <p className="truncate text-ui text-muted-foreground">Version 14, 3 changes</p>
      </div>
      <Button onClick={() => setState((s) => (s === "live" ? "draft" : "publishing"))}>
        <LabelSwap value={state} labels={LABELS} />
      </Button>
    </div>
  )
}
