"use client"

import { BookOpenIcon, GitBranchIcon, LayersIcon } from "lucide-react"
import { ComposerPanel, ComposerPanelChip, ComposerPanelContext, ComposerPanelGroup } from "@/components/ai/composer-panel"

const ROWS = [
  { icon: <BookOpenIcon />, label: "Research notes", used: 61.4 },
  { icon: <LayersIcon />, label: "Design review", used: 168.9 },
  { icon: <GitBranchIcon />, label: "cc-fix/stream-retry", used: 194.2 },
]

export default function ComposerPanelContextLevels() {
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-2 rounded-xl bg-card p-3">
      {ROWS.map((row) => (
        <ComposerPanel key={row.label}>
          <ComposerPanelGroup>
            <ComposerPanelChip icon={row.icon} label={row.label} />
          </ComposerPanelGroup>
          <ComposerPanelGroup>
            <ComposerPanelContext used={row.used} />
          </ComposerPanelGroup>
        </ComposerPanel>
      ))}
    </div>
  )
}
