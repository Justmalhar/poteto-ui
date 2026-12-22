"use client"

import { ClockIcon, DatabaseIcon, GitBranchIcon } from "lucide-react"
import { BentoSection, BentoSlab, CitationScene, VoiceScene, type BentoTile } from "@/components/sections/bento-section"
import { AutonomyDial } from "@/components/ai/autonomy-dial"

const CONNECTED = [
  { icon: DatabaseIcon, name: "Warehouse", detail: "Read only" },
  { icon: GitBranchIcon, name: "Repositories", detail: "14 connected" },
  { icon: ClockIcon, name: "Schedules", detail: "Weekdays at 08:00" },
]

function ConnectedScene() {
  return (
    <BentoSlab className="justify-center gap-1">
      {CONNECTED.map(({ icon: Icon, name, detail }) => (
        <div key={name} className="flex items-center gap-3 rounded-md p-2">
          <span aria-hidden className="grid size-9 place-items-center rounded-sm bg-wash">
            <Icon className="size-[18px]" />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-ui font-medium">{name}</span>
            <span className="text-caption text-muted-foreground">{detail}</span>
          </span>
        </div>
      ))}
    </BentoSlab>
  )
}

const tiles: BentoTile[] = [
  { id: "voice", title: "Talk it through", description: "Ask on the way to the meeting.", scene: <VoiceScene /> },
  { id: "sources", title: "Check the source", description: "One press from any claim.", scene: <CitationScene /> },
  { id: "connected", title: "Bring your own data", description: "Connect once and set what it may read.", scene: <ConnectedScene /> },
  {
    id: "autonomy",
    size: "wide",
    title: "Decide how far it goes",
    description: "Move the dial per project. It stops where you say.",
    scene: (
      <BentoSlab className="justify-center">
        <AutonomyDial />
      </BentoSlab>
    ),
  },
]

export default function BentoSectionCustom() {
  return (
    <div className="mx-auto w-full max-w-[760px]">
      <BentoSection eyebrow={null} title="Four tiles, one column narrower." description={null} tiles={tiles} />
    </div>
  )
}
