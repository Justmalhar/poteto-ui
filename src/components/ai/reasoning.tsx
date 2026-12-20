"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { useElapsed } from "@/components/ai/agent-thinking"

type ReasoningProps = React.ComponentProps<typeof Collapsible> & {
  streaming?: boolean
  duration?: number
  className?: string
}

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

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
  const reduce = useReducedMotion()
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
      {/* Base UI keeps the ids and aria wiring; motion owns the height so it can spring. */}
      <CollapsibleContent
        keepMounted
        render={({ hidden: _hidden, style: _style, className: _className, children: panel, ...panelProps }, state) => (
          <motion.div
            {...(panelProps as React.ComponentProps<typeof motion.div>)}
            inert={!state.open}
            initial={false}
            animate={state.open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : SNAPPY}
            className="overflow-hidden"
          >
            {panel}
          </motion.div>
        )}
      >
        <div className="pt-1 pb-2 pl-3 text-ui font-normal whitespace-pre-wrap text-muted-foreground">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export { Reasoning }
export type { ReasoningProps }
