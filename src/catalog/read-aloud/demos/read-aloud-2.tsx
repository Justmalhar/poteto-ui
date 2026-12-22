"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ReadAloud, type ReadAloudPart } from "@/components/ai/read-aloud"
import { hum } from "@/catalog/read-aloud/voice"

const PARAGRAPHS = [
  "Your garden faces north, so start with plants that like shade. Ferns, hostas and lungwort all do well there.",
  "Plant them in the first two weeks of October. The soil is still warm, and the rain does the watering for you.",
  "Leave forty centimeters between the hostas. They look lonely for one summer and then fill every gap.",
]
const AUDIO = PARAGRAPHS.map((text) => hum(text))

// The text of each paragraph takes a while to write, and its voice follows a little later.
const WRITTEN = [0, 1800, 3600]
const VOICED = [1700, 3600, 22000]
const END = 22500

export default function ReadAloudWhileWriting() {
  const [time, setTime] = React.useState(0)
  React.useEffect(() => {
    if (time >= END) return
    const timer = setTimeout(() => setTime(time + 100), 100)
    return () => clearTimeout(timer)
  }, [time])

  const parts = PARAGRAPHS.flatMap((text, index): ReadAloudPart[] => {
    const words = text.split(/(?<=\s)/)
    const shown = Math.floor((time - WRITTEN[index]) / 70)
    if (shown <= 0) return []
    return [{ id: `p${index}`, text: words.slice(0, shown).join("").trimEnd(), audio: time >= VOICED[index] ? AUDIO[index] : undefined }]
  })
  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-3">
      <div className="min-h-[330px] w-full rounded-xl bg-card p-5">
        <ReadAloud key={time === 0 ? "start" : "run"} parts={parts} streaming={time < 6000} />
      </div>
      <Button variant="outline" size="sm" disabled={time < END} onClick={() => setTime(0)}>
        <RotateCcwIcon aria-hidden data-icon="inline-start" />
        Write it again
      </Button>
    </div>
  )
}
