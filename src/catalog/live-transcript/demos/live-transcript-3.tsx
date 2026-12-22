"use client"

import * as React from "react"
import { PlayIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LiveTranscript, type LiveTranscriptProps, type TranscriptEntry } from "@/components/ai/live-transcript"

type Beat = { at: number; voice: LiveTranscriptProps["voice"]; entry: TranscriptEntry }

const REPLY = "You have two hours in Basel. The 14:03 is faster, but it has no bike spaces left, so I would take"

// What a realtime session sends: guesses, a final line, a tool, then an answer that gets cut short.
const BEATS: Beat[] = [
  { at: 400, voice: "listening", entry: { id: "q", speaker: "you", text: "", tentative: "When is the" } },
  { at: 800, voice: "listening", entry: { id: "q", speaker: "you", text: "When is the", tentative: "next rain" } },
  { at: 1200, voice: "listening", entry: { id: "q", speaker: "you", text: "When is the next train", tentative: "to burn" } },
  { at: 1700, voice: "listening", entry: { id: "q", speaker: "you", text: "When is the next train to Bern", tentative: "with a bike" } },
  { at: 2200, voice: "thinking", entry: { id: "q", speaker: "you", text: "When is the next train to Bern with a bike?" } },
  { at: 2500, voice: "thinking", entry: { id: "t", kind: "tool", label: "Checking departures", status: "running" } },
  { at: 3700, voice: "speaking", entry: { id: "t", kind: "tool", label: "Checked departures", status: "done", detail: "Two trains before 15:00" } },
  ...REPLY.split(/(?<=[.,] )/).map((_, index, parts): Beat => ({ at: 3900 + index * 700, voice: "speaking", entry: { id: "r", speaker: "assistant", text: parts.slice(0, index + 1).join("") } })),
  { at: 6400, voice: "listening", entry: { id: "r", speaker: "assistant", text: REPLY, heard: REPLY.indexOf(" but it has") } },
  { at: 6500, voice: "listening", entry: { id: "q2", speaker: "you", text: "", tentative: "Wait, no" } },
  { at: 7000, voice: "listening", entry: { id: "q2", speaker: "you", text: "Wait, no bike", tentative: "after all" } },
  { at: 7600, voice: "thinking", entry: { id: "q2", speaker: "you", text: "Wait, no bike after all. Just me." } },
  { at: 8600, voice: "speaking", entry: { id: "r2", speaker: "assistant", text: "Then take the 14:03 from platform 7. " } },
  { at: 9400, voice: "speaking", entry: { id: "r2", speaker: "assistant", text: "Then take the 14:03 from platform 7. You are in Bern at 15:01." } },
  { at: 10400, voice: "idle", entry: { id: "r2", speaker: "assistant", text: "Then take the 14:03 from platform 7. You are in Bern at 15:01." } },
]
const END = BEATS[BEATS.length - 1].at

export default function TranscriptLive() {
  const [time, setTime] = React.useState(0)
  const playing = time < END
  React.useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setTime((now) => now + 100), 100)
    return () => clearInterval(timer)
  }, [playing])

  const past = BEATS.filter((beat) => beat.at <= time)
  const entries = Array.from(new Map(past.map(({ entry }) => [entry.id, entry])).values())
  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-3">
      <div className="h-[400px] w-full overflow-hidden rounded-xl bg-card shadow-ring">
        <LiveTranscript name="Timetable" entries={entries} voice={past.at(-1)?.voice ?? "listening"} seconds={Math.floor(time / 1000)} />
      </div>
      <Button variant="outline" size="sm" disabled={playing} onClick={() => setTime(0)}>
        <PlayIcon aria-hidden data-icon="inline-start" />
        Play again
      </Button>
    </div>
  )
}
