"use client"

import * as React from "react"
import { MicIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { VoiceInput } from "@/components/ai/voice-input"

export default function VoiceInputMicrophone() {
  const analyser = React.useRef<AnalyserNode | null>(null)
  const buffer = React.useRef<Uint8Array<ArrayBuffer>>(new Uint8Array(1024))
  const [state, setState] = React.useState<"off" | "on" | "denied">("off")

  const connect = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const context = new AudioContext()
      const node = context.createAnalyser()
      node.fftSize = 1024
      context.createMediaStreamSource(stream).connect(node)
      analyser.current = node
      setState("on")
    } catch {
      setState("denied")
    }
  }

  const getLevel = () => {
    const node = analyser.current
    if (!node) return 0
    node.getByteTimeDomainData(buffer.current)
    let sum = 0
    for (const v of buffer.current) sum += ((v - 128) / 128) ** 2
    return Math.min(1, Math.sqrt(sum / buffer.current.length) * 4)
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {state === "on" ? (
        <VoiceInput getLevel={getLevel} />
      ) : (
        <Button variant="outline" onClick={connect}>
          <MicIcon data-icon="inline-start" aria-hidden />
          {state === "denied" ? "Microphone blocked, try again" : "Use my microphone"}
        </Button>
      )}
      <p className="max-w-[300px] text-center text-caption text-muted-foreground">
        The waveform follows your voice through an AnalyserNode. Nothing is recorded or sent.
      </p>
    </div>
  )
}
