"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type ExpandableTextProps = React.ComponentProps<"div"> & {
  /** Lines shown while folded. Text one line longer than this is shown whole. */
  lines?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  moreLabel?: string
  lessLabel?: string
}

function ExpandableText({
  lines = 4,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  moreLabel = "Show more",
  lessLabel = "Show less",
  className,
  children,
  ...props
}: ExpandableTextProps) {
  const id = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const clip = React.useRef<HTMLDivElement>(null)
  const text = React.useRef<HTMLDivElement>(null)
  const ruler = React.useRef<HTMLSpanElement>(null)
  const from = React.useRef<number>(null)
  const [inner, setInner] = React.useState(defaultOpen)
  const [long, setLong] = React.useState(false)
  // Until it is measured, long text must not flash at full height.
  const [measured, setMeasured] = React.useState(false)
  const open = openProp ?? inner
  const folded = !open && (long || !measured)

  React.useLayoutEffect(() => {
    const measure = () => {
      const line = ruler.current!.offsetHeight / lines
      setLong(text.current!.offsetHeight > line * (lines + 1) + 1)
      setMeasured(true)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(text.current!)
    measure()
    return () => observer.disconnect()
  }, [lines])

  React.useLayoutEffect(() => {
    const element = clip.current!
    const start = from.current
    from.current = null
    if (start === null) return
    // Folding from far down would leave the reader below the text they were in.
    const settle = () => !open && root.current?.scrollIntoView({ block: "nearest" })
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return void settle()
    const animation = element.animate(
      { height: [`${start}px`, `${element.offsetHeight}px`], overflow: ["hidden", "hidden"] },
      { duration: open ? 260 : 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    )
    animation.onfinish = settle
    return () => animation.cancel()
  }, [open])

  const change = (next: boolean) => {
    from.current = clip.current!.offsetHeight
    if (openProp === undefined) setInner(next)
    onOpenChange?.(next)
  }

  return (
    <div ref={root} data-slot="expandable-text" data-state={open ? "open" : "folded"} className={cn("relative w-full min-w-0", className)} {...props}>
      <span ref={ruler} aria-hidden className="invisible absolute w-0" style={{ height: `calc(${lines} * 1lh)` }} />
      <div
        ref={clip}
        id={id}
        className={cn(folded && "overflow-hidden", folded && long && "mask-[linear-gradient(to_bottom,#000_calc(100%-1.5lh),transparent)]")}
        style={folded ? { maxHeight: `calc(${lines} * 1lh)` } : undefined}
        // Find in page and focus both scroll hidden text into view, so a scroll here means someone is looking for it.
        onScroll={(event) => {
          if (!folded || event.target !== event.currentTarget || !event.currentTarget.scrollTop) return
          event.currentTarget.scrollTop = 0
          change(true)
        }}
      >
        <div ref={text} className="flow-root wrap-anywhere">{children}</div>
      </div>
      {long && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          aria-expanded={open}
          aria-controls={id}
          className="mt-1.5 -ml-2.5 text-ink-64 hover:text-foreground aria-expanded:not-hover:bg-transparent"
          onClick={() => change(!open)}
        >
          {open ? lessLabel : moreLabel}
          <ChevronDownIcon aria-hidden data-icon="inline-end" className={cn("transition-[rotate] duration-[220ms] ease-out-soft motion-reduce:transition-none", open && "rotate-180")} />
        </Button>
      )}
    </div>
  )
}

export { ExpandableText }
export type { ExpandableTextProps }
