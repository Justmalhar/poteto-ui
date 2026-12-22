"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"

/** The text field of the Composer inside an element, once it has mounted. Put `ref` on the element around the Composer. */
function useComposerField() {
  const [field, setField] = React.useState<HTMLTextAreaElement | null>(null)
  const ref = React.useCallback((node: HTMLElement | null) => {
    setField(node?.querySelector<HTMLTextAreaElement>("[data-slot=composer-input]") ?? null)
  }, [])
  return [field, ref] as const
}

/** Replaces part of the draft the way typing does, so undo, onValueChange and the caret all keep working. */
function typeInto(field: HTMLTextAreaElement, start: number, end: number, text: string) {
  field.focus()
  field.setSelectionRange(start, end)
  if (start === end && !text) return
  // Deprecated, but still the only call that adds to the browser's undo history.
  if (document.execCommand(text ? "insertText" : "delete", false, text)) return
  field.setRangeText(text, start, end, "end")
  field.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }))
}

/** Where a character of the draft sits on screen. The overlay has to hold the same text. */
function rectAt(field: HTMLTextAreaElement, offset: number) {
  const layer = field.parentElement?.querySelector("[data-slot=composer-overlay]")
  if (layer) {
    const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT)
    let left = offset
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const length = node.textContent?.length ?? 0
      if (left < length) {
        const range = document.createRange()
        range.setStart(node, left)
        range.setEnd(node, left + 1)
        return range.getBoundingClientRect()
      }
      left -= length
    }
  }
  return field.getBoundingClientRect()
}

/**
 * A second copy of the draft, laid exactly over the field and invisible, for marks and ghost text.
 * The field stays a real textarea, so spelling, undo and input methods still work.
 */
function ComposerOverlay({ field, className, children }: { field: HTMLTextAreaElement; className?: string; children: React.ReactNode }) {
  const layer = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    const sync = () => {
      if (!layer.current) return
      layer.current.style.width = `${field.clientWidth}px`
      layer.current.scrollTop = field.scrollTop
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(field)
    field.addEventListener("scroll", sync)
    return () => {
      observer.disconnect()
      field.removeEventListener("scroll", sync)
    }
  }, [field, children])

  if (!field.parentElement) return null
  return createPortal(
    <div
      ref={layer}
      aria-hidden
      data-slot="composer-overlay"
      className={cn("pointer-events-none absolute inset-y-0 left-0 scroll-fade-y overflow-hidden px-1.5 py-2 text-title break-words whitespace-pre-wrap text-transparent", className)}
    >
      {children}
      {"\u200b"}
    </div>,
    field.parentElement
  )
}

export { ComposerOverlay, rectAt, typeInto, useComposerField }
