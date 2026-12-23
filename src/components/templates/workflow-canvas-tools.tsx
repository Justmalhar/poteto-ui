"use client"

import * as React from "react"
import { CircleHelpIcon, MaximizeIcon, MinusIcon, PlusIcon, WandSparklesIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Toolbar, ToolbarButton, ToolbarGroup } from "@/components/ui/toolbar"
import type { WorkflowKind } from "@/components/templates/workflow-canvas-graph"
import { KINDS, KIND_LIST } from "@/components/templates/workflow-canvas-kinds"
import { KindTile } from "@/components/templates/workflow-canvas-node"
import type { Point } from "@/components/templates/workflow-canvas-view"

/** The kinds of step. Press one to add it, or drag it to where it goes. */
function StepPalette({ surface, onAdd, className }: { surface: React.RefObject<HTMLElement | null>; onAdd: (kind: WorkflowKind, at?: Point) => void; className?: string }) {
  const [ghost, setGhost] = React.useState<{ kind: WorkflowKind; at: Point; inside: boolean } | null>(null)
  const drag = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => drag.current?.abort(), [])

  // The window listens, because a quick drag leaves the palette before its first move arrives.
  const start = (event: React.PointerEvent) => {
    const label = (event.target as HTMLElement).closest<HTMLElement>("[data-toolbar-item]")?.dataset.toolbarItem
    const kind = KIND_LIST.find((k) => `Add ${KINDS[k].label.toLowerCase()}` === label)
    if (!kind || event.button !== 0) return
    const from = { x: event.clientX, y: event.clientY }
    let now: typeof ghost = null
    drag.current?.abort()
    drag.current = new AbortController()
    const { signal } = drag.current
    const move = (event: PointerEvent) => {
      if (!surface.current || (!now && Math.hypot(event.clientX - from.x, event.clientY - from.y) < 6)) return
      const box = surface.current.getBoundingClientRect()
      const at = { x: event.clientX - box.left, y: event.clientY - box.top }
      now = { kind, at, inside: at.x > 64 && at.y > 0 && at.x < box.width && at.y < box.height }
      setGhost(now)
    }
    const end = (drop: boolean) => {
      drag.current?.abort()
      setGhost(null)
      if (drop && now?.inside) onAdd(kind, now.at)
    }
    window.addEventListener("pointermove", move, { signal })
    window.addEventListener("pointerup", () => end(true), { signal })
    window.addEventListener("pointercancel", () => end(false), { signal })
  }

  return (
    <>
      <div className={cn("touch-none", className)} onPointerDown={start}>
        <Toolbar aria-label="Add a step" orientation="vertical" className="rounded-[20px]">
          {KIND_LIST.map((kind) => {
            const Icon = KINDS[kind].icon
            return (
              <ToolbarButton
                key={kind}
                label={`Add ${KINDS[kind].label.toLowerCase()}`}
                icon={<Icon />}
                className="cursor-grab"
                onClick={() => onAdd(kind)}
              />
            )
          })}
        </Toolbar>
      </div>
      {ghost && (
        <div
          aria-hidden
          className={cn("pointer-events-none absolute top-0 left-0 z-30 flex h-14 w-60 items-center gap-2.5 rounded-lg bg-card px-3 text-ui font-medium shadow-[0_0_0_2px_var(--pt-pick)]", !ghost.inside && "opacity-40")}
          style={{ transform: `translate(${ghost.at.x}px, ${ghost.at.y}px) translate(-50%, -50%)` }}
        >
          <KindTile kind={ghost.kind} />
          {KINDS[ghost.kind].start.name}
        </div>
      )}
    </>
  )
}

const KEYS: [string[], string, boolean][] = [
  [["\u2191", "\u2193"], "Follow the edges", false],
  [["\u2190", "\u2192"], "Step beside this one", false],
  [["Enter"], "Open the step", false],
  [["C"], "Connect it, then arrows and Enter", true],
  [["A"], "Add a step after it", true],
  [["Alt", "arrows"], "Move it", true],
  [["Delete"], "Delete it", true],
  [["+", "-"], "Zoom", false],
  [["F"], "Show the whole workflow", false],
]

function CanvasHelp({ editable }: { editable: boolean }) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="icon" aria-label="How to use the canvas" className="size-10 text-ink-3 hover:text-foreground" />}>
        <CircleHelpIcon />
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-80">
        <PopoverTitle>Getting around</PopoverTitle>
        <p className="text-ui text-muted-foreground">
          Drag the background to move. Hold {"\u2318"} or Ctrl and scroll to zoom, or pinch. Plain scrolling moves the page until you click the canvas.
        </p>
        <dl className="flex flex-col gap-1.5">
          {KEYS.filter(([, , edits]) => editable || !edits).map(([keys, does]) => (
            <div key={does} className="flex items-center justify-between gap-3">
              <dt className="text-ui font-medium">{does}</dt>
              <dd className="flex shrink-0 gap-1">
                {keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </PopoverContent>
    </Popover>
  )
}

function ViewTools({ zoom, editable, onZoom, onActualSize, onFit, onTidy }: { zoom: number | null; editable: boolean; onZoom: (factor: number) => void; onActualSize: () => void; onFit: () => void; onTidy: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex items-end justify-between gap-2">
      <div className="min-w-0 flex-1 *:*:pointer-events-auto">
        <Toolbar aria-label="View" moreLabel="More view tools">
          <ToolbarGroup>
            <ToolbarButton label="Zoom out" icon={<MinusIcon />} onClick={() => onZoom(1 / 1.25)} />
            <ToolbarButton label="Zoom to 100%" icon={<span className="tabular-nums">{zoom === null ? "Fit" : `${Math.round(zoom * 100)}%`}</span>} onClick={onActualSize} className="w-12" />
            <ToolbarButton label="Zoom in" icon={<PlusIcon />} onClick={() => onZoom(1.25)} />
          </ToolbarGroup>
          <ToolbarGroup>
            <ToolbarButton label="Show the whole workflow" shortcut="F" icon={<MaximizeIcon />} onClick={onFit} />
            {editable && <ToolbarButton label="Tidy up the layout" icon={<WandSparklesIcon />} onClick={onTidy} />}
          </ToolbarGroup>
        </Toolbar>
      </div>
      <div className="pointer-events-auto shrink-0">
        <CanvasHelp editable={editable} />
      </div>
    </div>
  )
}

export { StepPalette, ViewTools }
