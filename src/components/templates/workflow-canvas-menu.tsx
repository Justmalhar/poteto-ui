"use client"

import * as React from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { KindTile } from "@/components/templates/workflow-canvas-node"
import { KINDS, KIND_LIST } from "@/components/templates/workflow-canvas-kinds"
import type { WorkflowKind } from "@/components/templates/workflow-canvas-graph"

/** The kinds of step, as a menu. A trigger never follows another step, so it is left out here. */
function AddStepMenu({ children, open, onOpenChange, onAdd, finalFocus }: {
  children: React.ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onAdd: (kind: WorkflowKind) => void
  finalFocus?: React.ComponentProps<typeof DropdownMenuContent>["finalFocus"]
}) {
  const added = React.useRef(false)
  return (
    <DropdownMenu open={open} onOpenChange={(open) => {
      if (open) added.current = false
      onOpenChange?.(open)
    }}>
      <DropdownMenuTrigger nativeButton={open === undefined} render={children} />
      <DropdownMenuContent className="w-64" finalFocus={(type) => (added.current ? false : typeof finalFocus === "function" ? finalFocus(type) : true)}>
        {KIND_LIST.filter((kind) => kind !== "trigger").map((kind) => (
          <DropdownMenuItem key={kind} onClick={() => {
            // The new step takes the focus, not the button the menu came from.
            added.current = true
            onAdd(kind)
          }} className="h-12">
            <KindTile kind={kind} />
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{KINDS[kind].label}</span>
              <span className="truncate text-caption text-muted-foreground">{KINDS[kind].description}</span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { AddStepMenu }
