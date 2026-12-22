"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { LabelSwap } from "@/components/ui/label-swap"

const LABELS = { pause: "Pause", resume: "Resume" }

export default function LabelSwapInterrupted() {
  const [paused, setPaused] = React.useState(false)
  return (
    <div className="flex flex-col items-center gap-3">
      <Button size="lg" variant="outline" onClick={() => setPaused(!paused)}>
        <LabelSwap value={paused ? "resume" : "pause"} labels={LABELS} />
      </Button>
      <p className="text-center text-caption text-muted-foreground">Press it quickly. The fade turns around midway.</p>
    </div>
  )
}
