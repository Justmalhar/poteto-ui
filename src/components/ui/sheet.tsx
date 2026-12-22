"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/32 transition-opacity duration-[220ms] ease-out-soft motion-reduce:duration-[160ms] data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-[160ms]",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  container,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
  /** Portal into this element instead of the body; the sheet then covers that element (which must be `relative`), not the viewport. */
  container?: SheetPrimitive.Portal.Props["container"]
}) {
  const contained = container !== undefined
  return (
    <SheetPortal container={container}>
      <SheetOverlay className={cn(contained && "absolute")} />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        data-close-button={showCloseButton || undefined}
        className={cn(
          [
            "fixed z-50 flex flex-col gap-4 overflow-y-auto overscroll-contain rounded-xl bg-popover [--card:var(--popover)] text-ui text-popover-foreground shadow-float outline-none transition-[translate,opacity] duration-[420ms] ease-out-soft data-ending-style:duration-[220ms] motion-reduce:transition-opacity motion-reduce:duration-[160ms]",
            "data-[side=right]:inset-y-2 data-[side=right]:right-2 data-[side=right]:w-[calc(100%-1rem)] data-[side=right]:max-w-sm data-[side=right]:data-starting-style:translate-x-[calc(100%+1rem)] data-[side=right]:data-ending-style:translate-x-[calc(100%+1rem)]",
            "data-[side=left]:inset-y-2 data-[side=left]:left-2 data-[side=left]:w-[calc(100%-1rem)] data-[side=left]:max-w-sm data-[side=left]:data-starting-style:-translate-x-[calc(100%+1rem)] data-[side=left]:data-ending-style:-translate-x-[calc(100%+1rem)]",
            "data-[side=bottom]:inset-x-2 data-[side=bottom]:bottom-2 data-[side=bottom]:max-h-[calc(100dvh-1rem)] data-[side=bottom]:data-starting-style:translate-y-[calc(100%+1rem)] data-[side=bottom]:data-ending-style:translate-y-[calc(100%+1rem)]",
            "data-[side=top]:inset-x-2 data-[side=top]:top-2 data-[side=top]:max-h-[calc(100dvh-1rem)] data-[side=top]:data-starting-style:-translate-y-[calc(100%+1rem)] data-[side=top]:data-ending-style:-translate-y-[calc(100%+1rem)]",
            "motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:translate-x-0 motion-reduce:data-ending-style:translate-y-0 motion-reduce:data-ending-style:opacity-0",
          ],
          contained && "absolute data-[side=bottom]:max-h-[calc(100%-1rem)] data-[side=top]:max-h-[calc(100%-1rem)]",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-4 end-4 text-ink-3 hover:text-foreground"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1 p-6 pt-5 pb-0 in-data-close-button:pe-14", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-6 pt-0", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "text-title font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-ui text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
