"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { ChevronDownIcon, ChevronUpIcon, GripVerticalIcon, LockIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

// Distance from a scrolling edge where a drag starts to scroll, and the most pixels per frame.
const EDGE = 48
const SPEED = 12

type SortableItem = {
  id: string
  /** The name read out and shown to assistive tech. */
  label: string
  /** Keeps its place. Other rows move around it. */
  locked?: boolean
}

type SortableState = { dragging: boolean; saving: boolean; index: number }

type SortableListProps<T extends SortableItem> = Omit<React.ComponentProps<"div">, "children"> & {
  items: T[]
  /** Runs once per move. Return a promise to show the save, and to roll back if it rejects. */
  onReorder: (items: T[]) => void | Promise<unknown>
  /** The content of a row, beside its handle. */
  children: (item: T, state: SortableState) => React.ReactNode
  /** Names the list. */
  "aria-label": string
  disabled?: boolean
  /** One hidden field with the id is sent for each row, in order. */
  name?: string
  rowClassName?: string
}

type Drag = {
  id: string
  pointer: number
  startY: number
  y: number
  scroller: Element
  startScroll: number
  active: boolean
  rows: { id: string; node: HTMLElement; top: number; height: number }[]
  from: number
  to: number
  frame: number
}

/** Moves one row to another free place. Locked rows never move. */
function arrange<T extends SortableItem>(items: T[], id: string, to: number) {
  const free = items.filter((item) => !item.locked)
  const [item] = free.splice(free.findIndex((entry) => entry.id === id), 1)
  free.splice(to, 0, item)
  let next = 0
  return items.map((entry) => (entry.locked ? entry : free[next++]))
}

function scrollerOf(node: Element): Element {
  for (let parent: Element | null = node; parent; parent = parent.parentElement) {
    if (parent.scrollHeight > parent.clientHeight && /auto|scroll/.test(getComputedStyle(parent).overflowY)) return parent
  }
  return document.scrollingElement ?? document.documentElement
}

function SortableList<T extends SortableItem>({
  items,
  onReorder,
  children,
  "aria-label": label,
  disabled = false,
  name,
  rowClassName,
  className,
  ...props
}: SortableListProps<T>) {
  const reduce = useReducedMotion()
  const list = React.useRef<HTMLUListElement>(null)
  const slot = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<Drag | null>(null)
  const tops = React.useRef(new Map<string, number>())
  const request = React.useRef(0)
  const swallowClick = React.useRef(false)
  // The order on screen while it differs from the items: being moved, or being saved.
  const [draft, setDraft] = React.useState<string[] | null>(null)
  const [dragging, setDragging] = React.useState<string | null>(null)
  const [held, setHeld] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState<string | null>(null)
  const [failed, setFailed] = React.useState<{ id: string; order: string[] } | null>(null)
  const [news, setNews] = React.useState("")

  const resolve = (ids: string[]) => {
    const byId = new Map(items.map((item) => [item.id, item]))
    return [...ids.flatMap((id) => byId.get(id) ?? []), ...items.filter((item) => !ids.includes(item.id))]
  }
  const order = draft ? resolve(draft) : items
  const free = order.filter((item) => !item.locked)

  // Every change of order plays from where the rows were: a drop, an arrow key, a roll back or new items.
  React.useLayoutEffect(() => {
    if (drag.current?.active) return
    const next = new Map<string, number>()
    for (const node of list.current?.children ?? []) {
      if (!(node instanceof HTMLElement) || !node.dataset.id) continue
      const top = node.offsetTop
      const before = tops.current.get(node.dataset.id)
      next.set(node.dataset.id, top)
      if (before !== undefined && Math.abs(before - top) > 0.5 && !reduce) {
        node.animate([{ transform: `translateY(${before - top}px)` }, { transform: "none" }], { duration: 260, easing: EASE })
      }
    }
    tops.current = next
  })

  const commit = (id: string, next: T[]) => {
    const ids = next.map((item) => item.id)
    setFailed(null)
    if (ids.every((entry, i) => entry === items[i]?.id)) return setDraft(null)
    const run = ++request.current
    const result = onReorder(next)
    if (!(result instanceof Promise)) return setDraft(null)
    setDraft(ids)
    setSaving(id)
    const finish = (ok: boolean) => {
      if (run !== request.current) return
      setDraft(null)
      setSaving(null)
      if (ok) return
      setFailed({ id, order: ids })
      setNews("Not saved. The old order is back.")
    }
    result.then(() => finish(true), () => finish(false))
  }

  const nameOf = (id: string) => items.find((item) => item.id === id)?.label ?? ""
  const placeOf = (next: T[], id: string) => `position ${next.findIndex((item) => item.id === id) + 1} of ${next.length}`

  const step = (id: string, by: number) => {
    const from = free.findIndex((item) => item.id === id)
    const to = from + by
    if (to < 0 || to >= free.length) return
    const next = arrange(order, id, to)
    setNews(`Moved to ${placeOf(next, id)}`)
    if (held === id) setDraft(next.map((item) => item.id))
    else commit(id, next)
  }
  const pickUp = (id: string) => {
    setHeld(id)
    setNews(`Picked up ${nameOf(id)}, ${placeOf(order, id)}. Arrow keys move it, Space drops it, Escape puts it back.`)
  }
  const drop = () => {
    if (!held) return
    setHeld(null)
    setNews(`Dropped at ${placeOf(order, held)}`)
    commit(held, order)
  }
  const putBack = () => {
    setHeld(null)
    setDraft(null)
    setNews("Put back")
  }

  const paint = () => {
    const state = drag.current
    if (!state?.active || !list.current || !slot.current) return
    const row = state.rows[state.from]
    const moved = state.y - state.startY + state.scroller.scrollTop - state.startScroll
    const top = Math.max(0, Math.min(list.current.offsetHeight - row.height, row.top + moved))
    row.node.style.transform = `translateY(${top - row.top}px)`

    const middle = top + row.height / 2
    const places = state.rows.filter((entry) => !order.find((item) => item.id === entry.id)?.locked)
    let to = 0
    places.forEach((entry, i) => {
      const best = places[to]
      if (Math.abs(entry.top + entry.height / 2 - middle) < Math.abs(best.top + best.height / 2 - middle)) to = i
    })
    if (to === state.to) return
    state.to = to
    const gap = state.rows.length > 1 ? state.rows[1].top - state.rows[0].top - state.rows[0].height : 0
    let next = 0
    for (const item of arrange(order, state.id, to)) {
      const entry = state.rows.find((r) => r.id === item.id)
      if (!entry) continue
      if (entry === row) Object.assign(slot.current.style, { top: `${next}px`, height: `${row.height}px` })
      else entry.node.style.transform = next === entry.top ? "" : `translateY(${next - entry.top}px)`
      next += entry.height + gap
    }
  }

  const scroll = () => {
    const state = drag.current
    if (!state?.active) return
    const page = state.scroller === document.scrollingElement
    const box = state.scroller.getBoundingClientRect()
    const top = page ? 0 : Math.max(0, box.top)
    const bottom = page ? window.innerHeight : Math.min(window.innerHeight, box.bottom)
    const pull = state.y < top + EDGE ? (state.y - top - EDGE) / EDGE : state.y > bottom - EDGE ? (state.y - bottom + EDGE) / EDGE : 0
    if (pull) {
      state.scroller.scrollTop += Math.round(Math.max(-1, Math.min(1, pull)) * SPEED)
      paint()
    }
    state.frame = requestAnimationFrame(scroll)
  }

  const begin = (state: Drag) => {
    if (!list.current) return
    state.active = true
    state.rows = Array.from(list.current.children).flatMap((node) =>
      node instanceof HTMLElement && node.dataset.id ? [{ id: node.dataset.id, node, top: node.offsetTop, height: node.offsetHeight }] : []
    )
    state.from = state.rows.findIndex((row) => row.id === state.id)
    state.scroller = scrollerOf(list.current)
    state.startScroll = state.scroller.scrollTop
    for (const row of state.rows) row.node.style.transition = row.id === state.id || reduce ? "none" : `transform 220ms ${EASE}`
    state.frame = requestAnimationFrame(scroll)
    setHeld(null)
    setFailed(null)
    setDragging(state.id)
  }

  const end = (keep: boolean) => {
    const state = drag.current
    drag.current = null
    if (!state?.active || !list.current) return
    swallowClick.current = true
    cancelAnimationFrame(state.frame)
    const base = list.current.getBoundingClientRect().top
    // Rows settle from where they are on screen, not from where the drag began.
    tops.current = new Map(state.rows.map((row) => [row.id, row.node.getBoundingClientRect().top - base]))
    for (const row of state.rows) row.node.removeAttribute("style")
    setDragging(null)
    if (keep && state.to >= 0) {
      const next = arrange(order, state.id, state.to)
      setNews(`Dropped at ${placeOf(next, state.id)}`)
      commit(state.id, next)
    } else setNews("Put back")
  }

  const escape = React.useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape") return
    event.preventDefault()
    event.stopPropagation()
    end(false)
  })
  React.useEffect(() => {
    if (!dragging) return
    window.addEventListener("keydown", escape, true)
    return () => window.removeEventListener("keydown", escape, true)
  }, [dragging])
  React.useEffect(() => () => cancelAnimationFrame(drag.current?.frame ?? 0), [])

  return (
    <div data-slot="sortable-list" className={cn("relative flex w-full min-w-0 flex-col", className)} {...props}>
      <div className="relative">
        <div ref={slot} aria-hidden data-slot="sortable-list-slot" className={cn("absolute inset-x-0 rounded-sm bg-wash", !dragging && "hidden")} />
        <ul ref={list} aria-label={label} className="relative flex flex-col gap-0.5">
          {order.map((item, index) => {
            const active = dragging === item.id || held === item.id
            const place = `position ${index + 1} of ${order.length}`
            return (
              <li
                key={item.id}
                data-id={item.id}
                data-slot="sortable-list-row"
                data-dragging={active || undefined}
                data-locked={item.locked || undefined}
                onBlur={(event) => {
                  if (held === item.id && !event.currentTarget.contains(event.relatedTarget)) drop()
                }}
                className={cn(
                  "relative flex min-h-9 items-center gap-1 rounded-sm bg-card pe-1 pointer-coarse:min-h-11",
                  active && "z-10 shadow-[0_0_0_1.5px_var(--foreground)]",
                  dragging === item.id && "select-none",
                  rowClassName
                )}
              >
                {item.locked ? (
                  <span className="grid h-9 w-7 shrink-0 place-items-center text-ink-3 pointer-coarse:h-11 pointer-coarse:w-11">
                    <LockIcon aria-hidden className="size-3.5" />
                    <span className="sr-only">Locked at {place}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={disabled}
                    aria-pressed={held === item.id}
                    aria-label={`Move ${item.label}, ${place}. Use the arrow keys.`}
                    onPointerDown={(event) => {
                      swallowClick.current = false
                      if (event.button !== 0) return
                      event.currentTarget.setPointerCapture(event.pointerId)
                      drag.current = { id: item.id, pointer: event.pointerId, startY: event.clientY, y: event.clientY, scroller: document.documentElement, startScroll: 0, active: false, rows: [], from: -1, to: -1, frame: 0 }
                    }}
                    onPointerMove={(event) => {
                      const state = drag.current
                      if (!state || state.pointer !== event.pointerId) return
                      state.y = event.clientY
                      if (!state.active && Math.abs(state.y - state.startY) > 4) begin(state)
                      paint()
                    }}
                    onPointerUp={() => end(true)}
                    onPointerCancel={() => end(false)}
                    // A press without a drag picks the row up, for people who cannot drag.
                    onClick={() => {
                      if (swallowClick.current) swallowClick.current = false
                      else if (held === item.id) drop()
                      else {
                        drop()
                        pickUp(item.id)
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                        event.preventDefault()
                        step(item.id, event.key === "ArrowUp" ? -1 : 1)
                      } else if (event.key === "Escape" && held === item.id) {
                        event.stopPropagation()
                        putBack()
                      }
                    }}
                    className="grid h-9 w-7 shrink-0 cursor-grab touch-none place-items-center rounded-sm text-ink-3 outline-none transition-colors duration-[160ms] select-none hover:text-foreground focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] enabled:active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:text-foreground pointer-coarse:h-11 pointer-coarse:w-11"
                  >
                    {saving === item.id ? <Spinner aria-hidden role="presentation" className="size-3.5" /> : <GripVerticalIcon aria-hidden className="size-4" />}
                  </button>
                )}
                <div className="min-w-0 flex-1">{children(item, { dragging: active, saving: saving === item.id, index })}</div>
                {held === item.id && (
                  <span className="flex shrink-0">
                    {([-1, 1] as const).map((by) => (
                      <Button
                        key={by}
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        tabIndex={-1}
                        aria-label={`Move ${item.label} ${by < 0 ? "up" : "down"}`}
                        disabled={item.id === (by < 0 ? free[0] : free[free.length - 1]).id}
                        // Keeps focus on the handle, so the arrow keys and Escape still work.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => step(item.id, by)}
                        className="pointer-coarse:size-11"
                      >
                        {by < 0 ? <ChevronUpIcon aria-hidden /> : <ChevronDownIcon aria-hidden />}
                      </Button>
                    ))}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      {failed && (
        <div data-slot="sortable-list-error" className="mt-1 flex flex-wrap items-center gap-x-1 ps-2 text-ui text-destructive-ink">
          Not saved. The old order is back.
          <Button type="button" variant="ghost" size="sm" onClick={() => commit(failed.id, resolve(failed.order))}>
            Try again
          </Button>
        </div>
      )}
      <span aria-live="assertive" className="sr-only">
        {news}
      </span>
      {name && order.map((item) => <input key={item.id} type="hidden" name={name} value={item.id} disabled={disabled} />)}
    </div>
  )
}

export { SortableList }
export type { SortableItem, SortableListProps, SortableState }
