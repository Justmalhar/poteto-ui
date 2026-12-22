"use client"

import * as React from "react"
import { AudioTrim, type TrimRange } from "@/components/ui/audio-trim"
import { Button } from "@/components/ui/button"
import { speech, usePlayback } from "@/catalog/audio-trim/recording"

const PEAKS = speech(160, 0.18, 0.22)

export default function AudioTrimNarrow() {
  const [range, setRange] = React.useState<TrimRange>([0, 9.8])
  const { playing, time, play } = usePlayback(range[0])
  return (
    <AudioTrim className="max-w-[300px]" peaks={PEAKS} duration={9.8} value={range} onValueChange={setRange} playing={playing} time={time} onPlayingChange={play}>
      <Button size="sm">Attach</Button>
    </AudioTrim>
  )
}
