"use client"

import * as React from "react"
import { ComputerUse, type ComputerFrame, type ComputerUseStatus } from "@/components/ai/computer-use"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { HALDEN_CHECK, HALDEN_FRAMES, HALDEN_SCREEN } from "@/catalog/computer-use/halden-rail"

const CASES: { id: string; label: string; status: ComputerUseStatus; frames: ComputerFrame[]; reason?: string }[] = [
  { id: "blocked", label: "Blocked", status: "blocked", frames: [...HALDEN_FRAMES.slice(0, 5), HALDEN_CHECK], reason: "Halden Rail asked for proof that a person is here. Take over to pass the check." },
  { id: "starting", label: "Starting", status: "connecting", frames: [] },
  { id: "back", label: "Handing back", status: "handing-back", frames: HALDEN_FRAMES.slice(0, 7) },
  { id: "ended", label: "Ended", status: "expired", frames: HALDEN_FRAMES.slice(0, 6), reason: "The browser closed after 10 minutes without a step. Seat 7A was not held." },
]

export default function ComputerUseStops() {
  const [id, setId] = React.useState("blocked")
  const [you, setYou] = React.useState(false)
  const shown = CASES.find((entry) => entry.id === id) ?? CASES[0]
  const show = (next: string) => {
    setYou(false)
    setId(next)
  }
  return (
    <div className="flex w-full max-w-[600px] flex-col items-center gap-4">
      <ToggleGroup aria-label="State" value={[shown.id]} onValueChange={([next]) => next && show(next)} className="bg-card">
        {CASES.map((entry) => (
          <ToggleGroupItem key={entry.id} value={entry.id} size="sm">{entry.label}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ComputerUse
        title="Book a morning train to Lisbon"
        agent="Nova"
        status={you ? "you" : shown.status}
        frames={shown.frames}
        screen={HALDEN_SCREEN}
        reason={shown.reason}
        onTakeOver={() => setYou(true)}
        onHandBack={() => show("back")}
        onSkip={() => show("back")}
        onRestart={() => show("starting")}
      />
    </div>
  )
}
