"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { XIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon, CircleXIcon, Loader2Icon } from "lucide-react"

const toast = ToastPrimitive.createToastManager()

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />
}

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto w-auto max-w-[360px] outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full",
        className
      )}
      {...props}
    />
  )
}

function Toast({ className, ...props }: ToastPrimitive.Root.Props) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      className={cn(
        "group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-top rounded-lg bg-popover text-popover-foreground [--card:var(--popover)] shadow-float will-change-transform outline-none select-none focus-visible:shadow-focus not-data-expanded:has-data-behind:bg-wash not-data-expanded:has-data-behind:shadow-ring",
        "[--gap:10px] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:14px] [--scale:calc(max(0,1-(var(--toast-index)*0.05)))] [--shrink:calc(1-var(--scale))] [--stack-transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] data-expanded:[--stack-transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
        "h-(--height) transform-(--stack-transform) [transition:transform_420ms_var(--pt-ease-out),opacity_220ms_ease,height_220ms_var(--pt-ease-out),background-color_220ms_ease,box-shadow_220ms_ease] motion-reduce:[transition:opacity_160ms_ease,background-color_160ms_ease]",
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
        "data-expanded:h-(--toast-height) data-swiping:not-data-ending-style:transition-none",
        "data-limited:opacity-0 data-starting-style:opacity-0 data-starting-style:[transform:translateY(24px)] motion-reduce:data-starting-style:transform-(--stack-transform) motion-reduce:data-ending-style:transform-(--stack-transform)! motion-reduce:data-ending-style:opacity-0",
        "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
        "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        className
      )}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex h-full min-h-16 items-center gap-3 overflow-hidden py-3 pr-3 pl-4 transition-opacity duration-[220ms] ease-out-soft motion-reduce:duration-[160ms] data-behind:opacity-0 data-expanded:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("truncate text-label font-medium", className)}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("line-clamp-2 text-ui text-ink-64", className)}
      {...props}
    />
  )
}

function ToastAction({
  className,
  render = <Button variant="secondary" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0", className)}
      {...props}
    />
  )
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:bg-wash hover:text-foreground",
        className
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </ToastPrimitive.Close>
  )
}

const toastIcons: Record<string, React.ReactNode> = {
  success: <CircleCheckIcon className="text-ok" aria-hidden="true" />,
  info: <InfoIcon className="text-muted-foreground" aria-hidden="true" />,
  warning: <TriangleAlertIcon className="text-warn" aria-hidden="true" />,
  error: <CircleXIcon className="text-destructive" aria-hidden="true" />,
  loading: <Loader2Icon className="animate-spin text-ink-3 motion-reduce:animate-none" aria-hidden="true" />,
}

function ToastIcon({ type }: { type: string | undefined }) {
  const icon = type && Object.prototype.hasOwnProperty.call(toastIcons, type) ? toastIcons[type] : null
  if (!icon) return null

  return (
    <span
      data-slot="toast-icon"
      className="grid shrink-0 place-items-center [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  )
}

function subscribeWindowFocus(onChange: () => void) {
  window.addEventListener("focus", onChange)
  window.addEventListener("blur", onChange)
  return () => {
    window.removeEventListener("focus", onChange)
    window.removeEventListener("blur", onChange)
  }
}

/** Shows how long a toast stays. It holds still whenever the toast's own timer does: on hover, on focus and while the window is in the background. */
function ToastTimeBar({ duration, className, style, ...props }: React.ComponentProps<"span"> & { duration: number }) {
  const away = React.useSyncExternalStore(subscribeWindowFocus, () => !document.hasFocus(), () => false)
  return (
    <span aria-hidden data-slot="toast-time-bar" className={cn("absolute inset-x-4 bottom-1.5 h-0.5 overflow-hidden rounded-full bg-track", className)} {...props}>
      <span
        style={{ animationDuration: `${duration}ms`, ...style }}
        className={cn(
          "block h-full rounded-full bg-ink-3 animate-out slide-out-to-left-full ease-linear fill-mode-forwards group-data-expanded/toast:[animation-play-state:paused] motion-reduce:[animation-timing-function:steps(5,end)]",
          away && "[animation-play-state:paused]"
        )}
      />
    </span>
  )
}

function ToastList({ timeout = 5000 }: { timeout?: number }) {
  const { toasts } = ToastPrimitive.useToastManager()

  return toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      <ToastContent>
        <ToastIcon type={toastItem.type} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastAction />
        <ToastClose />
        {/* The key starts the bar again when the toast is updated and its timer resets. */}
        {toastItem.data?.timeBar && (toastItem.timeout ?? timeout) > 0 && <ToastTimeBar key={toastItem.updateKey} duration={toastItem.timeout ?? timeout} />}
      </ToastContent>
    </Toast>
  ))
}

type ToasterProps = ToastPrimitive.Provider.Props & {
  /** Classes for the viewport that holds the stack. */
  className?: string
  /**
   * Positions the stack inside the nearest positioned ancestor instead of the screen corner,
   * for chat surfaces that live in a frame, a panel or a split view.
   */
  contained?: boolean
  /** With contained, renders the stack into this element instead of in place, for example a slot above the composer. */
  container?: ToastPrimitive.Portal.Props["container"]
}

function Toaster({
  children,
  toastManager = toast,
  className,
  contained = false,
  container,
  ...props
}: ToasterProps) {
  const viewport = (
    <ToastViewport
      data-contained={contained || undefined}
      className={cn(contained && "absolute inset-x-3 bottom-3 mx-auto w-auto sm:inset-x-3 sm:mx-auto sm:w-auto", className)}
    >
      <ToastList timeout={props.timeout} />
    </ToastViewport>
  )

  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      {contained && container === undefined ? viewport : <ToastPortal container={container}>{viewport}</ToastPortal>}
    </ToastProvider>
  )
}

type UndoToastOptions = {
  /** Toasts in one group merge while the first is still open, such as every "delete chat". */
  group: string
  /** Writes the title for the number of actions so far: 1 is "Chat deleted", 4 is "4 chats deleted". */
  title: (count: number) => React.ReactNode
  description?: (count: number) => React.ReactNode
  /** Puts this one back. Undo runs every one in the group, latest first. */
  onUndo: () => void
  /** Runs once the toast has gone without an undo. Make the change final here. */
  onCommit?: () => void
  undoLabel?: string
  timeout?: number
}

/** Makes a function that reports an action with one Undo, and folds repeats of it into the same toast. */
function createUndoToast(manager: Pick<ReturnType<typeof ToastPrimitive.createToastManager>, "add" | "close"> = toast) {
  const groups = new Map<string, UndoToastOptions[]>()
  return function undoToast(options: UndoToastOptions) {
    const { group, title, description, undoLabel = "Undo", timeout = 6000 } = options
    const id = `undo-${group}`
    const actions = [...(groups.get(group) ?? []), options]
    groups.set(group, actions)
    // Takes the group out first, so whichever ends it, an action is undone or made final and never both.
    const settle = () => {
      const settled = groups.get(group) ?? []
      groups.delete(group)
      return settled
    }
    manager.add({
      id,
      title: title(actions.length),
      description: description?.(actions.length),
      timeout,
      data: { timeBar: true },
      actionProps: {
        children: undoLabel,
        onClick: () => {
          for (const action of settle().reverse()) action.onUndo()
          manager.close(id)
        },
      },
      onClose: () => {
        for (const action of settle()) action.onCommit?.()
      },
    })
  }
}

const createToastManager = ToastPrimitive.createToastManager
const useToastManager = ToastPrimitive.useToastManager

export {
  Toaster,
  ToastIcon,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTimeBar,
  ToastTitle,
  ToastViewport,
  createToastManager,
  createUndoToast,
  toast,
  useToastManager,
}
export type { ToasterProps, UndoToastOptions }
