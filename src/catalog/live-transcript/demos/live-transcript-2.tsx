"use client"

import * as React from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { LiveTranscript, type CallState, type TranscriptEntry } from "@/components/ai/live-transcript"

const BASE: TranscriptEntry[] = [
  { id: "a", speaker: "you", text: "Can you read me the last three readings from the cold store?" },
  { id: "b", kind: "tool", label: "Reading sensor 14", status: "done", detail: "Three values, one minute apart" },
  { id: "c", speaker: "assistant", text: "Minus 18.2, minus 18.0 and minus 17.1. The last one is above your limit." },
]
const LOST: TranscriptEntry[] = [...BASE, { id: "d", speaker: "you", text: "Then please call the night", cutOff: true }]

const STATES: Record<string, { label: string; call: CallState; muted?: boolean; entries: TranscriptEntry[] }> = {
  reconnecting: { label: "Lost line", call: "reconnecting", entries: LOST },
  slow: { label: "Slow", call: "slow", entries: BASE },
  muted: { label: "Muted", call: "live", muted: true, entries: BASE },
  ended: { label: "Ended", call: "ended", entries: LOST },
}

export default function TranscriptTrouble() {
  const [key, setKey] = React.useState("reconnecting")
  const { call, muted = false, entries } = STATES[key]
  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-4">
      <ToggleGroup aria-label="Call state" value={[key]} onValueChange={([next]) => next && setKey(next)} className="bg-card">
        {Object.entries(STATES).map(([id, { label }]) => (
          <ToggleGroupItem key={id} value={id}>{label}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="h-[340px] w-full overflow-hidden rounded-xl bg-card shadow-ring">
        <LiveTranscript
          name="Depot assistant"
          entries={entries}
          voice="listening"
          call={call}
          muted={muted}
          delay={1.9}
          seconds={134}
          onMutedChange={(next) => setKey(next ? "muted" : "slow")}
          onEnd={() => setKey("ended")}
        />
      </div>
    </div>
  )
}
