"use client"

import * as React from "react"
import { BrainIcon } from "lucide-react"
import { MemoryChips, type Memory } from "@/components/ai/memory-chips"
import { FEATURES, FeatureGrid } from "@/components/sections/feature-grid"

const SAVED: Memory[] = [
  { id: "m1", text: "Writes release notes in second person" },
  { id: "m2", text: "Quarter starts in February" },
  { id: "m3", text: "Prefers tables over bullet lists" },
  { id: "m4", text: "Ships on Thursdays" },
]

export default function FeatureGridSpotlight() {
  const [memories, setMemories] = React.useState(SAVED)
  return (
    <FeatureGrid
      variant="spotlight"
      items={FEATURES.filter((feature) => feature.title !== "Remembers what matters").slice(0, 5)}
      eyebrow="Built for teams"
      title="It learns your team, then stays out of the way."
      description="Confirm a preference once and Poteto keeps it. Forget it with a click, and it is gone."
      featured={{
        icon: <BrainIcon />,
        title: "Remembers what matters",
        description: "Poteto saves the preferences you confirm and shows them as chips you can forget at any time.",
        media: (
          <div className="flex w-full max-w-md flex-col gap-4">
            <p className="text-prose font-normal text-foreground">Noted. Release notes will use second person, and I will lead with a table when there are numbers.</p>
            <MemoryChips memories={memories} onForget={(id) => setMemories((list) => list.filter((memory) => memory.id !== id))} />
          </div>
        ),
      }}
    />
  )
}
