"use client"

import * as React from "react"
import { VoiceInput, type VoiceProblem } from "@/components/ai/voice-input"

const DEVICES = [
  { id: "built-in", label: "Built-in microphone" },
  { id: "headset", label: "Headset" },
  { id: "desk", label: "Desk microphone" },
]

export default function VoiceInputProblems() {
  const [first, setFirst] = React.useState<VoiceProblem | null>("blocked")
  const [second, setSecond] = React.useState<VoiceProblem | null>("missing")
  const [device, setDevice] = React.useState("headset")
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <VoiceInput problem={first} onRetry={() => setFirst(null)} />
      <VoiceInput problem={second} onRetry={() => setSecond(null)} />
      <VoiceInput devices={DEVICES} device={device} onDeviceChange={setDevice} />
    </div>
  )
}
