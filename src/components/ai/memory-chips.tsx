"use client"

import * as React from "react"
import { BookmarkIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type Memory = {
  id: string
  text: string
}

type MemoryChipsProps = Omit<React.ComponentProps<"div">, "children"> & {
  memories: Memory[]
  onForget?: (id: string) => void
  undoWindow?: number
  label?: string
}

function MemoryChip({
  memory,
  onForget,
  undoWindow,
}: {
  memory: Memory
  onForget?: (id: string) => void
  undoWindow: number
}) {
  const [pending, setPending] = React.useState(false)
  const forget = React.useEffectEvent(() => onForget?.(memory.id))
  React.useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(forget, undoWindow)
    return () => window.clearTimeout(timer)
  }, [pending, undoWindow])

  return (
    <li
      data-slot="memory-chip"
      data-state={pending ? "pending" : "saved"}
      className="inline-flex h-8 max-w-full min-w-0 items-center gap-1 rounded-full pr-1 pl-3 text-ui font-medium animate-in fade-in-0 zoom-in-95 duration-[260ms] ease-pop motion-reduce:animate-none data-[state=pending]:bg-wash-faint data-[state=saved]:bg-wash"
    >
      {pending ? (
        <>
          <span role="status" className="truncate text-muted-foreground">
            Forgotten
          </span>
          <Button variant="ghost" size="xs" className="text-ui hover:bg-wash-firm" onClick={() => setPending(false)}>
            Undo
          </Button>
        </>
      ) : (
        <>
          <span className="truncate">{memory.text}</span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Forget "${memory.text}"`}
            className="hit-area text-ink-3 hover:bg-wash-firm hover:text-foreground"
            onClick={() => setPending(true)}
          >
            <XIcon />
          </Button>
        </>
      )}
    </li>
  )
}

// Forgetting is deferred: a chip shows "Forgotten, Undo" for undoWindow ms before onForget fires.
function MemoryChips({
  memories,
  onForget,
  undoWindow = 5000,
  label = "Saved to memory",
  className,
  ...props
}: MemoryChipsProps) {
  if (memories.length === 0) return null
  return (
    <div data-slot="memory-chips" className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex items-center gap-1.5 text-caption text-muted-foreground">
        <BookmarkIcon aria-hidden className="size-3.5 text-ink-3" />
        {label}
      </div>
      <ul className="flex flex-wrap gap-1.5">
        {memories.map((memory) => (
          <MemoryChip key={memory.id} memory={memory} undoWindow={undoWindow} onForget={onForget} />
        ))}
      </ul>
    </div>
  )
}

export { MemoryChips }
export type { Memory, MemoryChipsProps }
