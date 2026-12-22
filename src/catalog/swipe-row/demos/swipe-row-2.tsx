"use client"

import * as React from "react"
import { PinIcon, ShareIcon, Trash2Icon } from "lucide-react"
import { SwipeRow, SwipeRowGroup, type SwipeAction } from "@/components/ui/swipe-row"

const noop = () => {}
const ACTIONS: [SwipeAction, ...SwipeAction[]] = [
  { id: "delete", label: "Delete", icon: <Trash2Icon aria-hidden />, variant: "destructive", onSelect: noop },
  { id: "share", label: "Share", icon: <ShareIcon aria-hidden />, onSelect: noop },
  { id: "pin", label: "Pin", icon: <PinIcon aria-hidden />, side: "start", onSelect: noop },
]

function Example({ state, open, gone = false }: { state: string; open?: "start" | "end"; gone?: boolean }) {
  const [undone, setUndone] = React.useState(false)
  return (
    <div className="flex flex-col gap-1.5">
      <p className="px-1 text-caption text-muted-foreground">{state}</p>
      {/* Each group keeps its own open row, so all four states can show at once. */}
      <SwipeRowGroup>
        <div className="overflow-hidden rounded-md bg-card shadow-ring">
          <SwipeRow label="Pricing research" actions={ACTIONS} defaultOpen={open} className="min-h-14" done={gone && !undone ? { label: "Deleted", onUndo: () => setUndone(true) } : null}>
            <span className="flex min-h-14 flex-col justify-center px-4">
              <span className="truncate text-ui font-medium">Pricing research</span>
              <span className="truncate text-caption text-muted-foreground">12 messages, edited Tuesday</span>
            </span>
          </SwipeRow>
        </div>
      </SwipeRowGroup>
    </div>
  )
}

export default function SwipeRowStates() {
  return (
    <div className="flex w-full max-w-[340px] flex-col gap-4">
      <Example state="At rest" />
      <Example state="Swiped left" open="end" />
      <Example state="Swiped right" open="start" />
      <Example state="Swiped all the way" gone />
    </div>
  )
}
