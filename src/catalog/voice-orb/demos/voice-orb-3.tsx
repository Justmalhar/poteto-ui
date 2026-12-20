import { VoiceOrb } from "@/components/ai/voice-orb"

export default function VoiceOrbSizes() {
  return (
    <div className="flex w-full max-w-[560px] flex-wrap items-center justify-center gap-6 rounded-lg bg-card p-6">
      <div className="flex items-center gap-2.5 rounded-full bg-wash py-1.5 ps-1.5 pe-4">
        <VoiceOrb state="thinking" className="w-7" />
        <span className="text-ui font-medium text-foreground">Thinking</span>
      </div>
      <div className="flex items-center gap-2.5 rounded-full bg-wash py-1.5 ps-1.5 pe-4">
        <VoiceOrb state="muted" className="w-7" />
        <span className="text-ui font-medium text-foreground">Muted</span>
      </div>
      <div className="flex items-center gap-2.5 rounded-full bg-wash py-1.5 ps-1.5 pe-4">
        <VoiceOrb state="ended" className="w-7" />
        <span className="text-ui font-medium text-foreground">Call ended</span>
      </div>
    </div>
  )
}
