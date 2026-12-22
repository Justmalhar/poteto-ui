"use client"

import * as React from "react"
import { LiveTranscript, type TranscriptEntry } from "@/components/ai/live-transcript"
import { BOOKING } from "@/catalog/live-transcript/booking"

export default function TranscriptBooking() {
  const [entries, setEntries] = React.useState<TranscriptEntry[]>(BOOKING)
  const [muted, setMuted] = React.useState(false)
  const [ended, setEnded] = React.useState(false)
  return (
    <div className="h-[460px] w-full max-w-[600px] overflow-hidden rounded-xl bg-card shadow-ring">
      <LiveTranscript
        name="Rosa, Casa Lume"
        entries={entries}
        voice="listening"
        call={ended ? "ended" : "live"}
        muted={muted}
        seconds={48}
        onMutedChange={setMuted}
        onEnd={() => {
          setEnded(true)
          setEntries((all) => all.map((entry) => (entry.id === "l5" ? { id: "l5", speaker: "you", text: "The window at eight, please. We are five now, not for", cutOff: true } : entry)))
        }}
        onSayRest={(id) => setEntries((all) => all.map((entry) => (entry.id === id ? { ...entry, heard: undefined } : entry)))}
        onCorrect={(id, from, to) =>
          setEntries((all) => all.map((entry) => (entry.id === id && entry.kind !== "tool" ? { ...entry, text: entry.text.replace(from, () => to), unsure: undefined } : entry)))
        }
      />
    </div>
  )
}
