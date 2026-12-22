"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { LabelSwap } from "@/components/ui/label-swap"

const LABELS = { off: "Follow", on: "Following this thread" }

export default function LabelSwapFit() {
  const [on, setOn] = React.useState(false)
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-5">
      {(["longest", "active"] as const).map((fit) => (
        <div key={fit} className="flex flex-col items-start gap-2">
          <span className="text-caption text-muted-foreground">{fit === "longest" ? "Room for the longest label" : "Width settles to the label"}</span>
          <Button variant="secondary" onClick={() => setOn(!on)}>
            <LabelSwap fit={fit} value={on ? "on" : "off"} labels={LABELS} />
          </Button>
        </div>
      ))}
    </div>
  )
}
