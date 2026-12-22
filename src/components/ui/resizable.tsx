"use client"

import { cn } from "@/lib/utils"
import * as ResizablePrimitive from "react-resizable-panels"

function ResizablePanelGroup({
  className,
  style,
  ...props
}: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      // The library inlines height and width 100%, which beats any size class; clear them so className sizes the group.
      style={{ height: undefined, width: undefined, ...style }}
      className={cn(
        "flex h-full w-full aria-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    />
  )
}

function ResizablePanel({ ...props }: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  withHandle?: boolean
}) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      className={cn(
        "group/handle relative flex w-px items-center justify-center bg-border outline-none transition-colors duration-[160ms] after:absolute after:inset-y-0 after:left-1/2 after:w-3 pointer-coarse:after:w-11 motion-reduce:transition-none after:-translate-x-1/2 hover:bg-rule active:bg-ink-36 focus-visible:z-10 focus-visible:bg-ring focus-visible:shadow-focus aria-disabled:cursor-default aria-disabled:hover:bg-border aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-3 pointer-coarse:aria-[orientation=horizontal]:after:h-11 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 [&[aria-orientation=horizontal]>div]:rotate-90",
        className
      )}
      {...props}
    >
      {withHandle && (
        <div className="z-10 flex h-8 w-1.5 shrink-0 rounded-full bg-card shadow-ring transition-[scale,background-color] duration-[160ms] ease-out-soft group-hover/handle:bg-wash-firm motion-safe:group-active/handle:scale-y-110 motion-reduce:transition-none" />
      )}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
