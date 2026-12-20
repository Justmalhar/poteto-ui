"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { VoiceInput } from "@/components/ai/voice-input"

const TRANSCRIPTS = [
  "Move the design review to Thursday afternoon and let the team know",
  "Draft a short reply thanking Priya for the launch notes",
  "What changed in the billing service since last Friday?",
]

export default function VoiceInputDictate() {
  const [value, setValue] = React.useState("")
  const next = React.useRef(0)
  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-4">
      <Composer value={value} onValueChange={setValue} onSubmit={() => setValue("")} placeholder="Hold the pill below and speak" />
      <VoiceInput
        playback={false}
        label="Hold to dictate"
        onRecord={() => {
          setValue(TRANSCRIPTS[next.current % TRANSCRIPTS.length])
          next.current += 1
        }}
      />
    </div>
  )
}
