"use client"

import * as React from "react"
import { LabelSwap } from "@/components/ui/label-swap"
import { Switch } from "@/components/ui/switch"

const LABELS = { local: "Runs on this Mac", cloud: "Runs in the cloud, even when the lid is closed" }

export default function LabelSwapText() {
  const [cloud, setCloud] = React.useState(false)
  return (
    <label className="flex w-full max-w-[380px] items-center justify-between gap-4 rounded-lg bg-card p-4 shadow-ring">
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-label font-medium">Cloud agent</span>
        <LabelSwap
          value={cloud ? "cloud" : "local"}
          labels={LABELS}
          className="justify-items-start text-ui whitespace-normal text-muted-foreground *:w-auto *:self-start"
        />
      </span>
      <Switch checked={cloud} onCheckedChange={setCloud} />
    </label>
  )
}
