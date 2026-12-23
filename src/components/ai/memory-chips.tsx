"use client"

import * as React from "react"
import { BookmarkIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { InlineEdit } from "@/components/ui/inline-edit"

type Memory = {
  id: string
  text: string
  /** Not saved yet. It waits under its own label until the person says yes. */
  proposed?: boolean
}

type MemoryChipsProps = Omit<React.ComponentProps<"div">, "children"> & {
  memories: Memory[]
  onForget?: (id: string) => void
  /** Makes the text editable in place. Put the new text in your list here. */
  onEdit?: (id: string, text: string) => void
  /** The person said yes to a proposed memory. Save it and clear its proposed flag. */
  onAccept?: (id: string) => void
  /** The person said no to a proposed memory. Nothing was saved, so there is no undo. */
  onDecline?: (id: string) => void
  undoWindow?: number
  label?: string
  proposedLabel?: string
}

// The line that says a memory cannot be empty needs a taller chip. A 20px radius is still a full pill at 32px.
const EDITABLE = "rounded-lg has-aria-invalid:h-auto has-aria-invalid:py-1.5"

function MemoryText({ memory, onEdit }: { memory: Memory; onEdit?: (id: string, text: string) => void }) {
  if (!onEdit) return <span className="truncate">{memory.text}</span>
  return <InlineEdit value={memory.text} label="Memory" onSave={(text) => onEdit(memory.id, text)} className="shrink" />
}

function MemoryChip({
  memory,
  onForget,
  onEdit,
  undoWindow,
}: {
  memory: Memory
  onEdit?: (id: string, text: string) => void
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
      className={cn(
        "inline-flex h-8 max-w-full min-w-0 items-center gap-1 rounded-full pr-1 pl-3 text-ui font-medium animate-in fade-in-0 zoom-in-95 duration-[260ms] ease-pop motion-reduce:animate-none data-[state=pending]:bg-wash-faint data-[state=saved]:bg-wash",
        onEdit && EDITABLE
      )}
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
          <MemoryText memory={memory} onEdit={onEdit} />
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
  onEdit,
  onAccept,
  onDecline,
  undoWindow = 5000,
  label = "Saved to memory",
  proposedLabel = "Remember this?",
  className,
  ...props
}: MemoryChipsProps) {
  const root = React.useRef<HTMLDivElement>(null)
  if (memories.length === 0) return null
  const proposed = memories.filter((memory) => memory.proposed)
  const saved = memories.filter((memory) => !memory.proposed)
  const answer = (act: ((id: string) => void) | undefined, id: string) => {
    // The chip leaves with its buttons, so the group keeps the place in the tab order.
    root.current?.focus({ preventScroll: true })
    act?.(id)
  }
  return (
    <div ref={root} tabIndex={onAccept || onDecline ? -1 : undefined} data-slot="memory-chips" className={cn("flex flex-col gap-2", (onAccept || onDecline) && "outline-none", className)} {...props}>
      {proposed.length > 0 && (
        <>
          <p role="status" className="text-caption text-muted-foreground">
            {proposedLabel}
          </p>
          <ul className={cn("flex flex-wrap gap-1.5", saved.length > 0 && "mb-2")}>
            {proposed.map((memory) => (
              <li
                key={memory.id}
                data-slot="memory-chip"
                data-state="proposed"
                className={cn("inline-flex h-8 max-w-full min-w-0 items-center gap-1 rounded-full pr-1 pl-3 text-ui font-medium shadow-ring", onEdit && EDITABLE)}
              >
                <MemoryText memory={memory} onEdit={onEdit} />
                <Button variant="secondary" size="xs" className="ml-1" aria-label={`Save "${memory.text}"`} onClick={() => answer(onAccept, memory.id)}>
                  Save
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Do not save "${memory.text}"`}
                  className="text-ink-3 hover:bg-wash-firm hover:text-foreground"
                  onClick={() => answer(onDecline, memory.id)}
                >
                  <XIcon />
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}
      {saved.length > 0 && (
        <>
          <div className="flex items-center gap-1.5 text-caption text-muted-foreground">
            <BookmarkIcon aria-hidden className="size-3.5 text-ink-3" />
            {label}
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {saved.map((memory) => (
              <MemoryChip key={memory.id} memory={memory} undoWindow={undoWindow} onForget={onForget} onEdit={onEdit} />
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export { MemoryChips }
export type { Memory, MemoryChipsProps }
