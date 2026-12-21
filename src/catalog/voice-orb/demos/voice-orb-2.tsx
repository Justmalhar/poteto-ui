"use client"

import * as React from "react"
import { Slider } from "@/components/ui/slider"
import { VoiceOrb } from "@/components/ai/voice-orb"

export default function VoiceOrbLevel() {
  const [level, setLevel] = React.useState(0.4)
  return (
    <div className="flex w-full max-w-[400px] flex-col items-center gap-5 rounded-lg bg-card p-6">
      <VoiceOrb state="speaking" level={level} label="Assistant speaking" className="w-36" />
      <div className="flex w-full items-center gap-3">
        <span className="text-caption font-medium text-muted-foreground">Level</span>
        <Slider
          value={[Math.round(level * 100)]}
          onValueChange={(v) => setLevel((Array.isArray(v) ? v[0] : v) / 100)}
          aria-label="Output level"
          getAriaValueText={(value) => `${value}%`}
          className="flex-1"
        />
        <span className="w-9 text-end font-mono text-caption text-foreground tabular-nums">{Math.round(level * 100)}%</span>
      </div>
    </div>
  )
}
