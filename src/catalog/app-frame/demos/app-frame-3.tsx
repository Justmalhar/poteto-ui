"use client"

import * as React from "react"
import { AppFrame } from "@/components/generative/app-frame"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CRASHES, LEAVES } from "@/catalog/app-frame/apps"

const CASES = [
  { id: "loading", label: "Loading", html: undefined },
  { id: "crash", label: "Crashed", html: CRASHES },
  { id: "left", label: "Tried to leave", html: LEAVES },
]

export default function AppFrameProblems() {
  const [id, setId] = React.useState("left")
  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-4">
      <ToggleGroup aria-label="State" value={[id]} onValueChange={([next]) => next && setId(next)} className="bg-card">
        {CASES.map((entry) => <ToggleGroupItem key={entry.id} value={entry.id} size="sm">{entry.label}</ToggleGroupItem>)}
      </ToggleGroup>
      <AppFrame key={id} title="Seat map" server={{ name: "Halden Rail" }} html={CASES.find((entry) => entry.id === id)?.html} height={160} />
    </div>
  )
}
