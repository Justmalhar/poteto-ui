"use client"

import * as React from "react"
import { AudioTrim, type TrimRange } from "@/components/ui/audio-trim"
import { Button } from "@/components/ui/button"
import { speech, usePlayback } from "@/catalog/audio-trim/recording"

const PEAKS = speech(600, 0.03, 0.05)

export default function AudioTrimVoiceSample() {
  const [range, setRange] = React.useState<TrimRange>([18, 48])
  const { playing, time, play } = usePlayback(range[0])
  return (
    <div className="flex w-full max-w-[720px] flex-col gap-3">
      <div className="px-1">
        <p className="text-title font-medium">Voice sample for Rowan</p>
        <p className="text-ui text-pretty text-muted-foreground">Between 10 and 30 seconds. Drag the middle to slide the whole part along.</p>
      </div>
      <AudioTrim peaks={PEAKS} duration={96} value={range} onValueChange={setRange} min={10} max={30} playing={playing} time={time} onPlayingChange={play}>
        <Button size="sm">Use this part</Button>
      </AudioTrim>
    </div>
  )
}
