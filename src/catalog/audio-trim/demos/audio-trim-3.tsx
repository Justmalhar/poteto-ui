"use client"

import * as React from "react"
import { AudioTrim } from "@/components/ui/audio-trim"
import { speech } from "@/catalog/audio-trim/recording"

const PEAKS = speech(240, 0.1, 0.12)
const SILENT = PEAKS.map(() => 0.01)

export default function AudioTrimStates() {
  const [phase, setPhase] = React.useState<"failed" | "decoding" | "ready">("failed")
  React.useEffect(() => {
    if (phase !== "decoding") return
    const timer = setTimeout(() => setPhase("ready"), 1600)
    return () => clearTimeout(timer)
  }, [phase])
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-3">
      <AudioTrim duration={18.2} onPlayingChange={() => {}} />
      <AudioTrim peaks={SILENT} duration={12.4} onPlayingChange={() => {}} onRetry={() => {}} />
      <AudioTrim peaks={phase === "ready" ? PEAKS : undefined} failed={phase === "failed"} duration={24} onPlayingChange={() => {}} onRetry={() => setPhase("decoding")} />
    </div>
  )
}
