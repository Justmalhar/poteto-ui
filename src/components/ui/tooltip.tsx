"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { cn } from "@/lib/utils"

// Base UI resolves trigger delay before the provider's, so the trigger only
// sets its own default outside a provider.
const InProviderContext = React.createContext(false)

function TooltipProvider({ delay = 400, closeDelay = 0, ...props }: TooltipPrimitive.Provider.Props) {
  return (
    <InProviderContext.Provider value>
      <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} closeDelay={closeDelay} {...props} />
    </InProviderContext.Provider>
  )
}

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ delay, ...props }: TooltipPrimitive.Trigger.Props) {
  const inProvider = React.useContext(InProviderContext)
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" delay={delay ?? (inProvider ? undefined : 400)} {...props} />
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50 data-anchor-hidden:invisible"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "z-50 inline-flex w-fit max-w-[min(20rem,var(--available-width))] [overflow-wrap:anywhere] origin-(--transform-origin) items-center gap-1.5 rounded-sm bg-foreground px-2.5 py-1.5 text-ui font-medium text-background shadow-float has-data-[slot=kbd]:pr-1.5 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-open:duration-[160ms] data-open:ease-out-soft data-instant:animate-none data-closed:hidden motion-reduce:data-open:zoom-in-100 **:data-[slot=kbd]:bg-background/15 **:data-[slot=kbd]:text-background",
            className
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow className="size-2 rotate-45 rounded-dot bg-foreground data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1 data-[side=top]:-bottom-1 data-[side=inline-end]:-start-1 data-[side=inline-start]:-end-1" />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
