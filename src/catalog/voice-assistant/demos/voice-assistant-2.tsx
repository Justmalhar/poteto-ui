"use client"

import { VoiceAssistant } from "@/components/templates/voice-assistant"

export default function VoiceAssistantPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <VoiceAssistant defaultVoice="ember" />
      </div>
    </div>
  )
}
