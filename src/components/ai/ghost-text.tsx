"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { ComposerOverlay, typeInto, useComposerField } from "@/components/ai/composer-overlay"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Skeleton } from "@/components/ui/skeleton"

type GhostSuggestion = {
  /** The draft it was written for. A reply that no longer fits the draft is dropped. */
  for: string
  /** The words that follow it. */
  text: string
}

type GhostTextProps = React.ComponentProps<"div"> & {
  /** The draft. Pass the same value to the Composer inside. */
  value: string
  suggestion?: GhostSuggestion | null
  /** A suggestion is on its way. */
  loading?: boolean
  onAccept?: (text: string, part: "all" | "word") => void
  onDismiss?: () => void
}

// The Composer grows to 8 lines of 20px with 16px of padding. A suggestion may use the same room.
const MAX_HEIGHT = 176

function GhostText({ value, suggestion, loading = false, onAccept, onDismiss, className, children, ...props }: GhostTextProps) {
  const [field, ref] = useComposerField()
  const ghost = React.useRef<HTMLSpanElement>(null)
  const [paused, setPaused] = React.useState(false)
  const [composing, setComposing] = React.useState(false)
  const [dismissed, setDismissed] = React.useState("")

  const full = suggestion ? suggestion.for + suggestion.text : ""
  const fits = full.length > value.length && full.startsWith(value) && value.length >= (suggestion?.for.length ?? 0)
  const rest = fits && full !== dismissed ? full.slice(value.length) : ""
  const shown = rest !== "" && !paused && !composing
  const waiting = loading && !shown && !paused && !composing && value !== ""

  React.useLayoutEffect(() => {
    if (!field || !shown) return
    const fit = () => {
      const end = ghost.current ? ghost.current.offsetTop + ghost.current.offsetHeight + 8 : 0
      field.style.setProperty("min-height", `${Math.min(end, MAX_HEIGHT)}px`)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(field)
    return () => {
      observer.disconnect()
      field.style.removeProperty("min-height")
    }
  }, [field, shown, rest])

  const accept = (part: "all" | "word") => {
    if (!field) return
    const text = part === "all" ? rest : (/^\s*\S+/.exec(rest)?.[0] ?? rest)
    typeInto(field, value.length, value.length, text)
    onAccept?.(text, part)
  }
  const dismiss = () => {
    setDismissed(full)
    onDismiss?.()
  }

  return (
    <div
      ref={ref}
      data-slot="ghost-text"
      data-shown={shown || undefined}
      className={cn("w-full min-w-0 data-shown:[&_textarea]:placeholder:text-transparent", className)}
      onKeyDownCapture={(event) => {
        if (!shown || event.target !== field || event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229) return
        const modified = event.shiftKey || event.altKey || event.ctrlKey || event.metaKey
        const word = event.key === "ArrowRight" && (event.altKey || event.ctrlKey) && !event.shiftKey && !event.metaKey
        if (word) accept("word")
        else if (event.key === "Tab" && !modified) accept("all")
        else if (event.key === "Escape") dismiss()
        else return
        event.preventDefault()
      }}
      // The words continue the end of the draft, so they wait while the caret is anywhere else.
      onSelect={(event) => field && (event.target as Element) === field && setPaused(field.selectionStart < field.value.length)}
      onBlur={() => setPaused(false)}
      onCompositionStart={() => setComposing(true)}
      onCompositionEnd={() => setComposing(false)}
      {...props}
    >
      {children}
      {field && (
        <ComposerOverlay field={field}>
          {value}
          {shown && (
            <span ref={ghost} className="text-muted-foreground">
              {rest}{" "}
              <Kbd className="h-[18px] align-[2px] pointer-coarse:hidden">Tab</Kbd>
            </span>
          )}
          {waiting && <Skeleton className="ms-1.5 inline-block h-2.5 w-10 rounded-full align-middle" />}
        </ComposerOverlay>
      )}
      {shown && (
        <div className="mt-2 hidden justify-end gap-2 pointer-coarse:flex">
          <Button type="button" variant="ghost" size="sm" onClick={dismiss}>
            Dismiss
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => accept("all")}>
            Use suggestion
          </Button>
        </div>
      )}
      <span role="status" className="sr-only">
        {shown && suggestion ? `Suggestion: ${suggestion.text.trim()}. Tab accepts it, Option or Control with the right arrow takes one word, Escape dismisses it.` : ""}
      </span>
    </div>
  )
}

export { GhostText }
export type { GhostSuggestion, GhostTextProps }
