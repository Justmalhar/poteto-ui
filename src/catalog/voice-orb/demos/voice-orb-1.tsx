"use client"

import * as React from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { VoiceOrb, type VoiceOrbState } from "@/components/ai/voice-orb"

const STATES: VoiceOrbState[] = ["idle", "listening", "thinking", "speaking", "muted", "ended"]

export default function VoiceOrbStates() {
  const [state, setState] = React.useState<VoiceOrbState>("listening")
  return (
    <div className="@container flex w-full max-w-[560px] flex-col items-center gap-6 rounded-lg bg-card p-6">
      <VoiceOrb state={state} label={`Assistant ${state}`} className="w-40" />
      <ToggleGroup
        aria-label="Orb state"
        value={[state]}
        onValueChange={(v) => v[0] && setState(v[0] as VoiceOrbState)}
        className="flex-wrap justify-center"
      >
        {STATES.map((s) => (
          <ToggleGroupItem key={s} value={s} size="sm" className="capitalize">
            {s}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
