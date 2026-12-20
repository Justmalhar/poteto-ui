"use client"

import * as React from "react"
import { AutonomyDial, type AutonomyLevel } from "@/components/ai/autonomy-dial"

const SUMMARY: Record<AutonomyLevel, string> = {
  ask: "Every step waits for you",
  "auto-edit": "Edits run alone, commands wait",
  "full-auto": "Runs alone until done",
}

export default function AutonomyDialControlled() {
  const [level, setLevel] = React.useState<AutonomyLevel>("ask")
  return (
    <div className="flex w-full max-w-[480px] flex-col gap-3">
      <AutonomyDial value={level} onValueChange={setLevel} />
      <p className="px-1 text-caption font-medium text-muted-foreground">Status bar: {SUMMARY[level]}</p>
    </div>
  )
}
