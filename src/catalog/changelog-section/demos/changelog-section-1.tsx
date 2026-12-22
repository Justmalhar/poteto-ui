import { ContextMeter } from "@/components/ai/context-meter"
import { MemoryChips } from "@/components/ai/memory-chips"
import { VoiceOrb } from "@/components/ai/voice-orb"
import { ChangelogSection } from "@/components/sections/changelog-section"
import { RELEASES } from "@/components/sections/changelog-section-data"

const MEDIA = [
  <VoiceOrb key="voice" state="speaking" label="Poteto speaking" className="w-28 @3xl:w-36" />,
  <div key="memory" className="w-full max-w-sm rounded-lg bg-card p-4">
    <MemoryChips
      label="Project memory"
      memories={[
        { id: "m1", text: "Launch is set for March 3" },
        { id: "m2", text: "Copy follows the house style guide" },
        { id: "m3", text: "Priya owns pricing" },
      ]}
    />
  </div>,
  null,
  <ContextMeter key="context" readOnly className="w-full max-w-sm" />,
]

export default function ChangelogSectionTimeline() {
  return <ChangelogSection releases={RELEASES.map((release, index) => ({ ...release, media: MEDIA[index] }))} />
}
