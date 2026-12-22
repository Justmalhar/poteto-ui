"use client"

import * as React from "react"
import { CropIcon, EraserIcon, HandIcon, MousePointer2Icon, RedoIcon, SparklesIcon, UndoIcon } from "lucide-react"
import { Toolbar, ToolbarButton, ToolbarGroup } from "@/components/ui/toolbar"

const TOOLS = [
  { id: "select", label: "Select", icon: <MousePointer2Icon aria-hidden />, shortcut: "V" },
  { id: "pan", label: "Move around", icon: <HandIcon aria-hidden />, shortcut: "H" },
  { id: "crop", label: "Crop", icon: <CropIcon aria-hidden />, shortcut: "C" },
  { id: "erase", label: "Erase and refill", icon: <EraserIcon aria-hidden />, shortcut: "E" },
]

export default function ToolbarVertical() {
  const [tool, setTool] = React.useState("erase")
  return (
    <div className="flex items-center gap-4">
      <Toolbar aria-label="Image tools" orientation="vertical">
        <ToolbarGroup aria-label="Tools">
          {TOOLS.map((entry) => (
            <ToolbarButton key={entry.id} label={entry.label} icon={entry.icon} shortcut={entry.shortcut} pressed={tool === entry.id} onClick={() => setTool(entry.id)} />
          ))}
        </ToolbarGroup>
        <ToolbarGroup aria-label="Model">
          <ToolbarButton label="Improve with AI" icon={<SparklesIcon aria-hidden />} />
        </ToolbarGroup>
        <ToolbarGroup aria-label="History">
          <ToolbarButton label="Undo" icon={<UndoIcon aria-hidden />} />
          <ToolbarButton label="Redo" icon={<RedoIcon aria-hidden />} disabled disabledReason="Nothing to redo" />
        </ToolbarGroup>
      </Toolbar>
      <p className="w-36 text-ui text-muted-foreground">
        <span className="block font-medium text-foreground">{TOOLS.find((entry) => entry.id === tool)?.label}</span>
        One tab stop. The up and down arrows move between tools.
      </p>
    </div>
  )
}
