"use client"

import { VoiceAssistant } from "@/components/templates/voice-assistant"

export default function VoiceAssistantDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <VoiceAssistant />
    </div>
  )
}
