"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, Loader2Icon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { LabelSwap } from "@/components/ui/label-swap"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"

type CopyState = "idle" | "loading" | "copied" | "failed"

const ANNOUNCE: Record<CopyState, string> = { idle: "", loading: "", copied: "Copied", failed: "Could not copy" }

// Safari only allows a write that starts during the press, so it gets the pending text, not the resolved one.
function writeClipboard(text: string | Promise<string>) {
  if (typeof text === "string") return navigator.clipboard.writeText(text)
  const blob = text.then((value) => new Blob([value], { type: "text/plain" }))
  return navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })])
}

type CopyButtonProps = Omit<ButtonProps, "value" | "loading"> & {
  /** The text, or a function that returns or fetches it when pressed. */
  value: string | (() => string | Promise<string>)
  /** Replaces the browser clipboard, for a webview or an iframe that has its own. */
  write?: (text: string | Promise<string>) => Promise<void>
}

function CopyButton({
  value,
  write = writeClipboard,
  variant = "ghost",
  size,
  className,
  onClick,
  children,
  "aria-label": label,
  ...props
}: CopyButtonProps) {
  const button = React.useRef<HTMLButtonElement>(null)
  const field = React.useRef<HTMLTextAreaElement>(null)
  const request = React.useRef(0)
  const [state, setState] = React.useState<CopyState>("idle")
  // The text to copy by hand when the browser refuses the clipboard.
  const [manual, setManual] = React.useState("")
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    if (state !== "copied" && state !== "failed") return
    const timer = setTimeout(() => setState("idle"), 1600)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    const id = ++request.current
    const settle = (next: CopyState) => id === request.current && setState(next)
    let text: string | Promise<string>
    let writing: Promise<void>
    try {
      text = typeof value === "function" ? value() : value
      if (typeof text !== "string") setState("loading")
      // Called inside a promise because navigator.clipboard is undefined on insecure origins. The executor still runs during the press.
      const pending = text
      writing = new Promise((resolve) => resolve(write(pending)))
      writing.catch(() => {})
      text = await text
    } catch {
      settle("failed")
      return
    }
    try {
      await writing
      settle("copied")
    } catch {
      if (id !== request.current) return
      setState("failed")
      setManual(text)
      setOpen(true)
    }
  }

  const icon = (
    <span aria-hidden data-icon={children ? "inline-start" : undefined} className="grid *:col-start-1 *:row-start-1 *:transition-[opacity,scale] *:duration-[160ms] *:ease-out-soft motion-reduce:*:transition-opacity">
      <CopyIcon className={cn(state !== "idle" && "scale-50 opacity-0")} />
      {state === "loading" && <Loader2Icon className="motion-safe:animate-spin" />}
      <CheckIcon className={cn("text-ok", state !== "copied" && "scale-50 opacity-0")} />
      <XIcon className={cn("text-destructive", state !== "failed" && "scale-50 opacity-0")} />
    </span>
  )

  return (
    <>
      <Button
        ref={button}
        type="button"
        data-slot="copy-button"
        data-state={state}
        variant={variant}
        size={size ?? (children ? "sm" : "icon-sm")}
        aria-label={label ?? (children ? undefined : "Copy")}
        aria-busy={state === "loading" || undefined}
        className={(button) => cn(!children && variant === "ghost" && "text-ink-3 hover:text-foreground", typeof className === "function" ? className(button) : className)}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented && state !== "loading") void copy()
        }}
        {...props}
      >
        {icon}
        {children && (
          <LabelSwap
            fit="active"
            value={state === "loading" ? "idle" : state}
            labels={{ idle: children, copied: "Copied", failed: "Failed" }}
          />
        )}
      </Button>
      <span role="status" className="sr-only">{ANNOUNCE[state]}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverContent anchor={button} initialFocus={field} finalFocus={button}>
          <PopoverHeader>
            <PopoverTitle>Copy it by hand</PopoverTitle>
            <PopoverDescription>The browser blocked the clipboard. The text below is selected, ready to copy.</PopoverDescription>
          </PopoverHeader>
          <Textarea
            ref={field}
            readOnly
            aria-label="Text to copy"
            value={manual}
            rows={1}
            className="max-h-40 min-h-0 resize-none font-mono wrap-anywhere md:text-caption"
            onFocus={(event) => event.currentTarget.select()}
            // The browser copies after this event, so the field has to stay until it is done.
            onCopy={() => setTimeout(() => {
              setOpen(false)
              setState("copied")
            })}
          />
        </PopoverContent>
      </Popover>
    </>
  )
}

export { CopyButton }
export type { CopyButtonProps }
