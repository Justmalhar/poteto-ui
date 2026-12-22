"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { CircleXIcon, FileIcon, HandIcon, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type ThreadMapMark = "error" | "approval" | "file"

type ThreadMapItem = {
  /** The messageId of the ThreadItem it stands for. */
  id: string
  role: "user" | "assistant"
  /** Text or markdown for the preview. The first lines are enough. */
  text: string
  mark?: ThreadMapMark
  /** What the mark stands for, such as "Refund needs approval" or "ledger-march.csv". */
  markLabel?: string
  /** False while the host has not fetched or mounted this message. */
  loaded?: boolean
  streaming?: boolean
}

type ThreadMapProps = Omit<React.ComponentProps<"div">, "children" | "role"> & {
  /** Every message in order, mounted or not. */
  items: ThreadMapItem[]
  /** An element that holds the Thread. */
  container: React.RefObject<HTMLElement | null>
  /** Search matches per message id, as FindInThread reports them. */
  matches?: Record<string, number>
  /** Fetch or mount a message the reader asked for. The map scrolls to it once it is on the page. */
  onRequest?: (id: string) => void
  /** Shorter threads get no map. */
  minItems?: number
  /** Opens with the preview of this message showing, until the reader points somewhere else. */
  defaultPreviewId?: string
}

// Most urgent first: when two marks want the same spot, the earlier one keeps it.
const MARKS: Record<ThreadMapMark, { icon: LucideIcon; label: string; tone: string }> = {
  error: { icon: CircleXIcon, label: "Error", tone: "text-destructive" },
  approval: { icon: HandIcon, label: "Needs approval", tone: "text-warn" },
  file: { icon: FileIcon, label: "File", tone: "text-ink-3" },
}
const URGENCY = Object.keys(MARKS) as ThreadMapMark[]

const PITCH = 14
const MIN_PITCH = 5
const MARK_GAP = 14
const PEEK = 24

const nf = new Intl.NumberFormat("en-US")
// Hosts often pass the markdown they already have, and a preview only needs the words.
const words = (text: string) => text.replace(/^\s*(?:#{1,6}|>|[-*]|\d+\.)\s+/gm, "").replace(/\*\*|`+/g, "")
const viewportOf = (root: HTMLElement | null) => root?.querySelector<HTMLElement>("[data-slot=message-scroller-viewport]") ?? null
const messageOf = (root: HTMLElement | null, id: string) => root?.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(id)}"]`) ?? null

/** Brings a spot in a Thread into view. Far jumps and jumps during a stream are instant, because a long smooth scroll loses to the follow behaviour. */
function scrollThreadTo(viewport: HTMLElement, top: () => number, { smooth = true, peek = PEEK } = {}) {
  const distance = () => top() - viewport.getBoundingClientRect().top - peek
  const near = Math.abs(distance()) < viewport.clientHeight * 1.5
  if (smooth && near && !viewport.querySelector("[aria-busy=true]")) {
    viewport.scrollBy({ top: distance(), behavior: "smooth" })
    return
  }
  // Messages off screen only have an estimated height, so measure again once the ones around the target have rendered.
  let tries = 4
  const settle = () => {
    viewport.scrollBy({ top: distance(), behavior: "instant" })
    if (--tries > 0) requestAnimationFrame(settle)
  }
  settle()
}

function goTo(root: HTMLElement | null, id: string, smooth: boolean) {
  const viewport = viewportOf(root)
  const message = messageOf(root, id)
  if (!viewport || !message) return false
  scrollThreadTo(viewport, () => message.getBoundingClientRect().top, { smooth })
  return true
}

function useVisibleRange(container: ThreadMapProps["container"], items: ThreadMapItem[]) {
  const [range, setRange] = React.useState<[number, number] | null>(null)
  const ids = items.map((item) => (item.loaded === false ? "" : item.id)).join("\n")

  React.useEffect(() => {
    const viewport = viewportOf(container.current)
    if (!viewport) return
    const index = new Map(ids.split("\n").map((id, i) => [id, i]))
    const seen = new Set<number>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const at = index.get((entry.target as HTMLElement).dataset.messageId ?? "")
        if (at === undefined) continue
        if (entry.isIntersecting) seen.add(at)
        else seen.delete(at)
      }
      if (seen.size) setRange([Math.min(...seen), Math.max(...seen)])
    }, { root: viewport, rootMargin: "-16px 0px" })
    viewport.querySelectorAll("[data-message-id]").forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [container, ids])

  return range
}

function ThreadMap({ items, container, matches, onRequest, minItems = 6, defaultPreviewId, className, onKeyDown, ...props }: ThreadMapProps) {
  const reduce = useReducedMotion()
  const root = React.useRef<HTMLDivElement>(null)
  const rail = React.useRef<HTMLDivElement>(null)
  const [box, setBox] = React.useState({ height: 320, room: 240 })
  // The message under the pointer or the keyboard. Without one the map only shows where the reader is.
  const [cursor, setCursor] = React.useState<number | null>(() => {
    const index = items.findIndex((item) => item.id === defaultPreviewId)
    return index < 0 ? null : index
  })
  const [wanted, setWanted] = React.useState<string | null>(null)
  const range = useVisibleRange(container, items)
  const count = items.length
  const shown = count >= minItems

  React.useLayoutEffect(() => {
    const node = root.current
    if (!node) return
    const observer = new ResizeObserver(() => {
      setBox({ height: node.clientHeight - 32, room: (container.current?.clientWidth ?? 320) - node.clientWidth - 24 })
    })
    observer.observe(node)
    if (container.current) observer.observe(container.current)
    return () => observer.disconnect()
  }, [container, shown])

  // A message the host had to fetch first is scrolled to as soon as it mounts.
  React.useEffect(() => {
    if (!wanted) return
    const frame = requestAnimationFrame(() => {
      if (goTo(container.current, wanted, false)) setWanted(null)
    })
    return () => cancelAnimationFrame(frame)
  }, [wanted, items, container])

  if (!shown) return null

  const size = Math.max(1, Math.ceil(count / Math.max(1, Math.floor(box.height / MIN_PITCH))))
  const slots = Math.ceil(count / size)
  const pitch = Math.min(PITCH, box.height / slots)
  const length = slots * pitch
  const at = Math.min(count - 1, cursor ?? range?.[0] ?? count - 1)
  const active = cursor === null ? null : Math.min(slots - 1, Math.floor(at / size))
  const current = items[at]

  const weight = (item: ThreadMapItem) => (matches?.[item.id] ? 0 : item.mark ? 1 + URGENCY.indexOf(item.mark) : 9)
  const ticks = Array.from({ length: slots }, (_, slot) => {
    const group = items.slice(slot * size, (slot + 1) * size)
    return { group, top: group.reduce((a, b) => (weight(b) < weight(a) ? b : a)), mark: URGENCY.find((mark) => group.some((item) => item.mark === mark)) }
  })
  const placed: { slot: number; mark: ThreadMapMark }[] = []
  for (const mark of URGENCY) {
    ticks.forEach((tick, slot) => {
      if (tick.mark === mark && placed.every((other) => Math.abs(other.slot - slot) * pitch >= MARK_GAP)) placed.push({ slot, mark })
    })
  }

  const jump = (index: number) => {
    const item = items[index]
    if (!item) return
    setCursor(index)
    if (goTo(container.current, item.id, !reduce)) setWanted(null)
    else {
      setWanted(item.id)
      onRequest?.(item.id)
    }
  }

  const under = (event: React.PointerEvent) => {
    const rect = rail.current!.getBoundingClientRect()
    const y = Math.min(rect.height - 0.01, Math.max(0, event.clientY - rect.top))
    // One tick can stand for many messages, so prefer the one that made it stand out.
    const slot = Math.min(slots - 1, Math.floor(y / pitch))
    const { group, top } = ticks[slot]
    if (weight(top) < 9) return slot * size + group.indexOf(top)
    return Math.min(count - 1, Math.floor((y / rect.height) * slots * size))
  }

  const keys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
    const stop = (step: 1 | -1) => {
      for (let i = at + step; i >= 0 && i < count; i += step) if (weight(items[i]) < 9) return i
      return at
    }
    const page = Math.max(5, Math.round(count / 10))
    const next = {
      ArrowDown: event.shiftKey ? stop(1) : at + 1,
      ArrowRight: at + 1,
      ArrowUp: event.shiftKey ? stop(-1) : at - 1,
      ArrowLeft: at - 1,
      PageDown: at + page,
      PageUp: at - page,
      Home: 0,
      End: count - 1,
    }[event.key]
    if (event.key === "Escape" && cursor !== null) {
      event.stopPropagation()
      setCursor(null)
    }
    if (next === undefined) return
    event.preventDefault()
    jump(Math.min(count - 1, Math.max(0, next)))
  }

  const hits = matches?.[current.id] ?? 0
  const loading = wanted === current.id
  const note = [
    current.mark && (current.markLabel ?? MARKS[current.mark].label),
    hits > 0 && `${hits} ${hits === 1 ? "match" : "matches"}`,
    loading ? "Loading" : current.loaded === false && "Not loaded yet",
    current.streaming && "Still writing",
  ].filter(Boolean) as string[]
  // A preview always shows the pair, so an answer never appears without its question.
  const question = items.slice(0, at + 1).findLast((item) => item.role === "user")
  const answer = current.role === "assistant" ? current : items[at + 1]?.role === "assistant" ? items[at + 1] : undefined
  const MarkIcon = current.mark && MARKS[current.mark].icon
  const first = range ? Math.floor(range[0] / size) : null
  const last = range ? Math.floor(range[1] / size) : null

  return (
    <div
      ref={root}
      data-slot="thread-map"
      className={cn("relative flex h-full w-12 shrink-0 items-center py-4 select-none", className)}
      {...props}
    >
      <div
        ref={rail}
        role="slider"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="Conversation map"
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={at + 1}
        aria-valuetext={[`Message ${nf.format(at + 1)} of ${nf.format(count)}`, current.role === "user" ? "You" : "Assistant", ...note, words(current.text).slice(0, 120)].join(", ")}
        aria-keyshortcuts="Shift+ArrowDown Shift+ArrowUp"
        className="group/map relative w-full cursor-pointer touch-none rounded-sm outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]"
        style={{ height: length }}
        onKeyDown={keys}
        onBlur={() => setCursor(null)}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          jump(under(event))
        }}
        onPointerMove={(event) => {
          const index = under(event)
          if (index === cursor) return
          if (event.buttons & 1) jump(index)
          else if (event.pointerType !== "touch") setCursor(index)
        }}
        onPointerUp={(event) => event.pointerType === "touch" && setCursor(null)}
        onPointerCancel={() => setCursor(null)}
        onPointerLeave={(event) => !(event.buttons & 1) && setCursor(null)}
      >
        {first !== null && last !== null && (
          <span
            aria-hidden
            className="absolute right-1 w-7 rounded-xs bg-wash transition-[top,height] duration-[160ms] ease-out-soft motion-reduce:transition-none"
            style={{ top: first * pitch - 1, height: (last - first + 1) * pitch + 2 }}
          />
        )}
        {ticks.map(({ group, top }, slot) => {
          const hit = group.some((item) => matches?.[item.id])
          const near = active === null ? 9 : Math.abs(active - slot)
          const inView = first !== null && last !== null && slot >= first && slot <= last
          const unloaded = group.every((item) => item.loaded === false)
          const base = unloaded ? 3 : size > 1 ? 10 : top.role === "user" ? 14 : 7
          return (
            <span
              key={slot}
              aria-hidden
              className={cn(
                "absolute right-2 h-0.5 -translate-y-1/2 rounded-dot transition-[width,background-color] duration-[160ms] ease-out-soft motion-reduce:transition-none",
                near === 0 || inView ? "bg-foreground" : "bg-rule",
                hit && "h-1 bg-pick",
                group.some((item) => item.streaming) && "motion-safe:animate-pulse"
              )}
              style={{ top: (slot + 0.5) * pitch, width: Math.max(near === 0 ? 20 : near === 1 ? 16 : near === 2 ? 12 : 0, hit ? 20 : base) }}
            />
          )
        })}
        {placed.map(({ slot, mark }) => {
          const { icon: Icon, tone } = MARKS[mark]
          return <Icon key={slot} aria-hidden strokeWidth={2} className={cn("absolute left-0.5 size-3 -translate-y-1/2", tone)} style={{ top: (slot + 0.5) * pitch }} />
        })}
      </div>
      {active !== null && (
        <div
          aria-hidden
          data-slot="thread-map-preview"
          className="pointer-events-none absolute right-full z-20 mr-1 flex w-64 animate-in flex-col gap-1.5 rounded-lg bg-popover p-3 text-popover-foreground shadow-float duration-[160ms] ease-out-soft [--card:var(--popover)] fade-in-0 slide-in-from-right-1 motion-reduce:slide-in-from-right-0"
          style={{
            maxWidth: box.room,
            // Slides from "top of the card at the tick" to "bottom at the tick", so it stays inside the map at both ends.
            top: `calc(50% - ${length / 2}px + ${(active + 0.5) * pitch}px)`,
            transform: `translateY(-${((active + 0.5) / slots) * 100}%)`,
          }}
        >
          <div className="flex items-center justify-between gap-3 text-caption text-muted-foreground tabular-nums">
            <span>{nf.format(at + 1)} of {nf.format(count)}</span>
            {hits > 0 && <span className="rounded-full bg-wash px-1.5 text-meta text-foreground">{hits} {hits === 1 ? "match" : "matches"}</span>}
          </div>
          {question && <p className="line-clamp-2 text-ui font-medium wrap-anywhere">{words(question.text)}</p>}
          {answer && <p className={cn("line-clamp-3 text-ui font-normal wrap-anywhere", current.role === "assistant" ? "text-ink-64" : "text-muted-foreground")}>{words(answer.text)}</p>}
          {(MarkIcon || loading || current.loaded === false || current.streaming) && (
            <p className="flex min-w-0 items-center gap-1.5 text-caption text-foreground">
              {current.mark && MarkIcon && <MarkIcon aria-hidden strokeWidth={2} className={cn("size-3.5 shrink-0", MARKS[current.mark].tone)} />}
              <span className="truncate">{note.filter((line) => !/ match(es)?$/.test(line)).join(", ")}</span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export { ThreadMap, scrollThreadTo }
export type { ThreadMapProps, ThreadMapItem, ThreadMapMark }
