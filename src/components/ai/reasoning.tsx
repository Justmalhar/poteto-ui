"use client"

import * as React from "react"
import { ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { useElapsed } from "@/components/ai/agent-thinking"

type ReasoningProps = React.ComponentProps<typeof Collapsible> & {
  streaming?: boolean
  duration?: number
  className?: string
}

// Uncontrolled, it opens while streaming and folds itself when the thought ends.
function Reasoning({
  streaming = false,
  duration,
  open,
  defaultOpen,
  onOpenChange,
  className,
  children,
  ...props
}: ReasoningProps) {
  const elapsed = useElapsed(streaming)
  const seconds = Math.max(1, Math.round(duration ?? elapsed))
  const [openState, setOpenState] = React.useState(defaultOpen ?? streaming)
  const [wasStreaming, setWasStreaming] = React.useState(streaming)
  if (wasStreaming !== streaming) {
    setWasStreaming(streaming)
    setOpenState(streaming)
  }
  return (
    <Collapsible
      data-slot="reasoning"
      data-streaming={streaming || undefined}
      open={open ?? openState}
      onOpenChange={(next, details) => {
        setOpenState(next)
        onOpenChange?.(next, details)
      }}
      className={cn("flex flex-col", className)}
      {...props}
    >
      <CollapsibleTrigger className="group/reasoning -mx-2 inline-flex h-8 w-fit items-center gap-1 rounded-full px-2 text-ui font-medium text-muted-foreground outline-none transition-[color,background-color,scale] duration-[160ms] ease-out-soft hover:text-foreground active:scale-[0.96] focus-visible:shadow-focus">
        {streaming ? (
          <span className="text-shimmer">Thinking</span>
        ) : (
          <span>
            Thought for <span className="tabular-nums">{seconds}s</span>
          </span>
        )}
        <ChevronRightIcon
          aria-hidden
          className="size-3.5 text-ink-3 transition-transform duration-[260ms] ease-out-soft group-data-[panel-open]/reasoning:rotate-90 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      {/* ponytail: CSS height over Base UI's panel var, not a spring; a spring would need motion to own the mount */}
      <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-[260ms] ease-out-soft data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
        <div className="pt-1 pb-2 pl-3 text-ui font-normal whitespace-pre-wrap text-muted-foreground">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export { Reasoning }
export type { ReasoningProps }
