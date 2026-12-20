"use client"

import * as React from "react"
import { CodeIcon, GlobeIcon, GraduationCapIcon } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { FocusMode } from "@/components/templates/research-chat-data"

const FOCUS_MODES: Record<FocusMode, { label: string; search: string; icon: typeof GlobeIcon }> = {
  web: { label: "Web", search: "Search the web", icon: GlobeIcon },
  academic: { label: "Academic", search: "Search papers", icon: GraduationCapIcon },
  code: { label: "Code", search: "Search docs and code", icon: CodeIcon },
}

function FocusToggle({ value, onValueChange }: { value: FocusMode; onValueChange: (mode: FocusMode) => void }) {
  return (
    <ToggleGroup
      size="sm"
      value={[value]}
      onValueChange={(next: string[]) => next[0] && onValueChange(next[0] as FocusMode)}
      aria-label="Focus"
    >
      {(Object.keys(FOCUS_MODES) as FocusMode[]).map((mode) => {
        const { label, icon: Icon } = FOCUS_MODES[mode]
        return (
          <ToggleGroupItem key={mode} value={mode} aria-label={label}>
            <Icon aria-hidden />
            <span className="hidden @md:inline">{label}</span>
          </ToggleGroupItem>
        )
      })}
    </ToggleGroup>
  )
}

export { FOCUS_MODES, FocusToggle }
