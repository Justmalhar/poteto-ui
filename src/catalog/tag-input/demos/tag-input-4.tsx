"use client"

import * as React from "react"
import { Label } from "@/components/ui/label"
import { TagInput } from "@/components/ui/tag-input"

const REPLY = "Your order left Rotterdam on Tuesday.\nIt should reach you by Friday.\n\nCustomer: thanks, and the invoice?\nAgent: It is attached."

export default function TagInputStopPreview() {
  const [stops, setStops] = React.useState(["\n\n"])
  const cut = Math.min(REPLY.length, ...stops.map((stop) => REPLY.indexOf(stop)).filter((at) => at >= 0))
  return (
    <div className="flex w-full max-w-[420px] flex-col gap-4 rounded-lg bg-card p-5 shadow-ring">
      <div className="flex flex-col gap-2">
        <Label htmlFor="stop-preview">Stop the reply at</Label>
        <TagInput id="stop-preview" noun="stop sequence" literal max={4} placeholder="Try Friday" value={stops} onValueChange={setStops} />
      </div>
      <p className="rounded-md bg-wash-faint p-3 text-ui font-normal whitespace-pre-line">
        {REPLY.slice(0, cut)}
        <span className="text-muted-foreground line-through decoration-rule">{REPLY.slice(cut)}</span>
      </p>
      <p role="status" className="text-caption text-muted-foreground tabular-nums">
        {cut < REPLY.length ? `Ends after ${cut} of ${REPLY.length} characters` : "Nothing here stops the reply"}
      </p>
    </div>
  )
}
