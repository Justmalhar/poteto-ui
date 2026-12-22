"use client"

import * as React from "react"
import { AudioTrim, type TrimRange } from "@/components/ui/audio-trim"
import { Button } from "@/components/ui/button"
import { speech, usePlayback } from "@/catalog/audio-trim/recording"

const PEAKS = speech(420, 0.07, 0.11)

export default function AudioTrimVoiceNote() {
  const [range, setRange] = React.useState<TrimRange>([7.4, 24.8])
  const [sent, setSent] = React.useState(false)
  const { playing, time, play } = usePlayback(range[0])
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <div className="px-1">
        <p className="text-title font-medium">Trim before you send</p>
        <p className="text-ui text-muted-foreground">Standup with Maren, recorded 9:12</p>
      </div>
      <AudioTrim peaks={PEAKS} duration={42.6} value={range} onValueChange={(next) => { setRange(next); setSent(false) }} min={1} playing={playing} time={time} onPlayingChange={play}>
        <Button size="sm" disabled={sent} onClick={() => { play(false); setSent(true) }}>{sent ? "Sent" : "Send clip"}</Button>
      </AudioTrim>
    </div>
  )
}
