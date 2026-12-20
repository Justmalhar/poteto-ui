"use client"

import { FolderIcon, GitBranchIcon } from "lucide-react"
import { Composer } from "@/components/ai/composer"
import {
  ComposerPanel,
  ComposerPanelChip,
  ComposerPanelContext,
  ComposerPanelGroup,
  ComposerPanelMode,
} from "@/components/ai/composer-panel"

const BRANCHES = [
  { value: "main", label: "main" },
  { value: "cc-feature/voice-input", label: "cc-feature/voice-input" },
  { value: "cc-fix/stream-retry", label: "cc-fix/stream-retry" },
]

export default function ComposerPanelUnderComposer() {
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-1.5">
      <Composer placeholder="Ask Poteto to change something" onFiles={() => {}} />
      <ComposerPanel className="px-2">
        <ComposerPanelGroup>
          <ComposerPanelChip icon={<FolderIcon />} label="poteto-ui" />
          <ComposerPanelChip icon={<GitBranchIcon />} options={BRANCHES} menuLabel="Switch branch" aria-label="Branch" />
        </ComposerPanelGroup>
        <ComposerPanelGroup>
          <ComposerPanelMode />
          <ComposerPanelContext used={84.2} />
        </ComposerPanelGroup>
      </ComposerPanel>
    </div>
  )
}
