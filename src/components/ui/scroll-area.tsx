"use client"

import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"
import { cn } from "@/lib/utils"

const edge = (axis: "x" | "y", side: "start" | "end") =>
  `min(24px, var(--scroll-area-overflow-${axis}-${side}, 0px))`

const fadeMask: React.CSSProperties = {
  maskImage: [
    `linear-gradient(to bottom, transparent, black ${edge("y", "start")}, black calc(100% - ${edge("y", "end")}), transparent)`,
    `linear-gradient(to var(--fade-x-direction, right), transparent, black ${edge("x", "start")}, black calc(100% - ${edge("x", "end")}), transparent)`,
  ].join(", "),
  maskComposite: "intersect",
}

function ScrollArea({
  className,
  children,
  fade = true,
  ...props
}: ScrollAreaPrimitive.Root.Props & {
  fade?: boolean
}) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("group/scroll-area relative min-w-0 has-[>[data-slot=scroll-area-viewport]:focus-visible]:shadow-focus", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        data-fade={fade || undefined}
        style={fade ? fadeMask : undefined}
        className="size-full min-w-0 rounded-[inherit] outline-none rtl:[--fade-x-direction:left] has-[:focus-visible]:[mask-image:none]!"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollBar orientation="horizontal" />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "flex touch-none p-0.5 opacity-0 transition-opacity duration-[220ms] ease-out-soft select-none group-focus-within/scroll-area:opacity-100 motion-reduce:transition-none data-hovering:opacity-100 data-scrolling:opacity-100 data-scrolling:duration-0 data-horizontal:h-2.5 data-horizontal:flex-col data-vertical:h-full data-vertical:w-2.5",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-rule transition-colors duration-[160ms] hover:bg-ink-36 motion-reduce:transition-none"
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }
