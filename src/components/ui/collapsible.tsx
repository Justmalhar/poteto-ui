"use client"

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { cn } from "@/lib/utils"

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger({ className, ...props }: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={(state) =>
        cn(
          "rounded-sm outline-none transition-[background-color,box-shadow,scale] duration-[160ms] ease-out-soft focus-visible:shadow-focus motion-safe:active:not-data-disabled:scale-[0.96]",
          typeof className === "function" ? className(state) : className
        )
      }
      {...props}
    />
  )
}

function CollapsibleContent({ className, ...props }: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className={(state) => cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-[260ms] ease-out-soft data-ending-style:h-0 data-ending-style:opacity-0 data-ending-style:duration-[220ms] data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none",
        typeof className === "function" ? className(state) : className
      )}
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
