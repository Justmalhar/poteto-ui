"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { ComposerPanel, ComposerPanelContext, ComposerPanelGroup, ComposerPanelMode } from "@/components/ai/composer-panel"

const PLACEHOLDERS: Record<string, string> = {
  agent: "Describe the change and Poteto will make it",
  ask: "Ask about this codebase",
  plan: "Describe a change to plan first",
}

export default function ComposerPanelModes() {
  const [mode, setMode] = React.useState("plan")
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-1.5">
      <Composer placeholder={PLACEHOLDERS[mode]} />
      <ComposerPanel className="px-2">
        <ComposerPanelGroup>
          <ComposerPanelMode value={mode} onValueChange={setMode} />
        </ComposerPanelGroup>
        <ComposerPanelGroup>
          <ComposerPanelContext used={23.6} />
        </ComposerPanelGroup>
      </ComposerPanel>
    </div>
  )
}
