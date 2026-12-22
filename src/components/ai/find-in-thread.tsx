"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronDownIcon, ChevronUpIcon, SearchIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { scrollThreadTo } from "@/components/ai/thread-map"

type FindInThreadMessage = {
  /** The messageId of the ThreadItem. */
  id: string
  /** Plain text, with whatever is folded away inside the message. */
  text: string
}

type FindInThreadProps = Omit<React.ComponentProps<"div">, "children" | "role"> & {
  /** An element that holds the Thread, and usually this bar too. */
  container: React.RefObject<HTMLElement | null>
  /** Every message in order. Needed only when some are not on the page, or keep folded text out of it. */
  messages?: FindInThreadMessage[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  defaultQuery?: string
  /** Mount a message that holds a match. The bar goes there as soon as it is on the page. */
  onRequest?: (id: string) => void
  /** How many matches each message holds. ThreadMap takes this as matches. */
  onMatchesChange?: (matches: Record<string, number>) => void
  /** Answer Command F or Control F while focus is in the container. A second press goes to the browser. */
  shortcut?: boolean
  /** Shown when nothing matches, such as a button that searches every chat. */
  emptyAction?: React.ReactNode
}

type Match = { id: string; nth: number; range?: Range }
type Found = { query: string; matches: Match[]; at: number }

const NOTHING: Found = { query: "", matches: [], at: -1 }
const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const SKIP = "button, svg, style, script, [aria-hidden=true], .sr-only, [data-slot=message-footer]"
const BLOCK = /^(P|DIV|LI|UL|OL|PRE|TR|TD|TH|H[1-6]|BLOCKQUOTE|SECTION|ARTICLE|BR)$/
const TRIGGER = "[aria-expanded=false]"

const nf = new Intl.NumberFormat("en-US")
const pattern = (query: string) => new RegExp(query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"), "giu")

// The text of one message with a line break between blocks, so a match can cross bold text but not two paragraphs.
function readText(message: HTMLElement) {
  const nodes: { node: Text; start: number }[] = []
  let text = ""
  const visit = (parent: Node) => {
    for (const node of parent.childNodes) {
      if (node instanceof Text) {
        nodes.push({ node, start: text.length })
        text += node.data
      } else if (node instanceof Element && !node.matches(SKIP)) {
        const block = BLOCK.test(node.tagName)
        if (block) text += "\u0000"
        visit(node)
        if (block) text += "\u0000"
      }
    }
  }
  visit(message)
  return { text, nodes }
}

function rangesIn(message: HTMLElement, expression: RegExp) {
  const { text, nodes } = readText(message)
  return Array.from(text.matchAll(expression), (match) => {
    const spot = (index: number) => {
      const entry = nodes.findLast((item) => item.start <= index)!
      return [entry.node, Math.min(index - entry.start, entry.node.length)] as const
    }
    const range = new Range()
    range.setStart(...spot(match.index))
    const [node, offset] = spot(match.index + match[0].length - 1)
    range.setEnd(node, Math.min(offset + 1, node.length))
    return range
  })
}

// ponytail: reads every mounted message on each pass, which stays under a frame for a few hundred. Cache per message if a host mounts thousands.
function search(root: HTMLElement, query: string, messages?: FindInThreadMessage[]): Match[] {
  if (!query.trim()) return []
  const expression = pattern(query)
  const mounted = new Map(Array.from(root.querySelectorAll<HTMLElement>("[data-message-id]"), (node) => [node.dataset.messageId!, node]))
  const all = messages ?? Array.from(mounted.keys(), (id) => ({ id, text: "" }))
  return all.flatMap(({ id, text }) => {
    const node = mounted.get(id)
    const ranges = node ? rangesIn(node, expression) : []
    // Whatever the page does not show yet, because a fold keeps it out or the message is not mounted.
    const hidden = Math.max(0, Array.from(text.matchAll(expression)).length - ranges.length)
    return [...ranges, ...Array<undefined>(hidden).fill(undefined)].map((range, nth) => ({ id, nth, range }))
  })
}

// Opens every closed fold around a match. Returns whether it had to.
function openFolds(from: Node, message: HTMLElement) {
  let opened = false
  for (let node = from.parentElement; node && node !== message; node = node.parentElement) {
    if (node instanceof HTMLDetailsElement && !node.open) {
      node.open = opened = true
      continue
    }
    const before = node.previousElementSibling
    const trigger = before?.matches(TRIGGER) ? before : node.dataset.slot?.endsWith("content") ? before?.querySelector(TRIGGER) : null
    if (trigger instanceof HTMLElement) {
      trigger.click()
      opened = true
    }
  }
  return opened
}

const messageIn = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(id)}"]`)

function FindInThread({
  container,
  messages,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  defaultQuery = "",
  onRequest,
  onMatchesChange,
  shortcut = true,
  emptyAction,
  className,
  ...props
}: FindInThreadProps) {
  const reduce = useReducedMotion()
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const [query, setQuery] = React.useState(defaultQuery)
  const [found, setFound] = React.useState<Found>(NOTHING)
  const [waiting, setWaiting] = React.useState<string | null>(null)
  const [spoken, setSpoken] = React.useState("")
  const input = React.useRef<HTMLInputElement>(null)
  const bar = React.useRef<HTMLDivElement>(null)
  const returnTo = React.useRef<Element | null>(null)
  const highlight = `find-${React.useId().replace(/\W/g, "")}`

  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
  }

  const reveal = React.useEffectEvent((match: Match | undefined, unfolding = false) => {
    const root = container.current
    const viewport = root?.querySelector<HTMLElement>("[data-slot=message-scroller-viewport]")
    if (!match || !root || !viewport) return
    const message = messageIn(root, match.id)
    if (!message) {
      setWaiting(match.id)
      onRequest?.(match.id)
      return
    }
    const { range } = match
    const peek = viewport.clientHeight / 3
    if (!range) {
      setWaiting(match.id)
      message.querySelectorAll<HTMLElement>(`[data-slot=collapsible-trigger]${TRIGGER}`).forEach((trigger) => trigger.click())
      scrollThreadTo(viewport, () => message.getBoundingClientRect().top, { smooth: !reduce })
      return
    }
    setWaiting(null)
    const top = () => range.getBoundingClientRect().top
    const opened = openFolds(range.startContainer, message) || unfolding
    const box = range.getBoundingClientRect()
    const view = viewport.getBoundingClientRect()
    // The thread keeps following its end while a fold grows, so go there once the fold has settled.
    if (opened) setTimeout(() => scrollThreadTo(viewport, top, { smooth: !reduce, peek }), reduce ? 0 : 420)
    else if (!box.height || box.top < view.top + 64 || box.bottom > view.bottom - 32) scrollThreadTo(viewport, top, { smooth: !reduce, peek })
    // Without the highlight API the message itself has to show where the match is.
    if (!("highlights" in CSS) && !reduce) message.animate({ opacity: [0.3, 1] }, 420)
  })

  const scan = React.useEffectEvent(() => {
    const root = container.current
    if (!root) return
    const matches = search(root, query, messages)
    const fresh = query !== found.query
    const before = found.matches[found.at]
    let at = before && !fresh ? matches.findIndex((match) => match.id === before.id && match.nth === before.nth) : -1
    if (at < 0 && matches.length) {
      // A new query starts from what the reader is looking at, not from the top of the thread.
      const top = root.querySelector("[data-slot=message-scroller-viewport]")?.getBoundingClientRect().top ?? 0
      at = matches.findIndex(({ id }) => (messageIn(root, id)?.getBoundingClientRect().bottom ?? -Infinity) > top)
      if (at < 0) at = matches.length - 1
    }
    setFound({ query, matches, at })
    const arrived = waiting !== null && matches[at]?.id === waiting && !!matches[at].range
    if (fresh || arrived) reveal(matches[at], arrived)
  })

  React.useEffect(() => {
    if (!open) return
    const timer = setTimeout(scan, 80)
    return () => clearTimeout(timer)
  }, [open, query, messages])

  // A reply that streams in is searched as it grows, a few times a second at most.
  React.useEffect(() => {
    const root = container.current
    if (!open || !root) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const observer = new MutationObserver((records) => {
      const inThread = records.some(({ target }) => !(target instanceof Element ? target : target.parentElement)?.closest("[data-slot=find-in-thread], [data-slot=thread-map]"))
      if (!inThread || timer) return
      timer = setTimeout(() => {
        timer = undefined
        scan()
      }, 160)
    })
    observer.observe(root, { childList: true, subtree: true, characterData: true })
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [open, container])

  React.useEffect(() => {
    if (!open || !("highlights" in CSS)) return
    const current = found.matches[found.at]?.range
    CSS.highlights.set(highlight, new Highlight(...found.matches.flatMap(({ range }) => (range && range !== current ? [range] : []))))
    CSS.highlights.set(`${highlight}-current`, new Highlight(...(current ? [current] : [])))
    return () => {
      CSS.highlights.delete(highlight)
      CSS.highlights.delete(`${highlight}-current`)
    }
  }, [open, found, highlight])

  const counts: Record<string, number> = {}
  if (open) for (const { id } of found.matches) counts[id] = (counts[id] ?? 0) + 1
  const countKey = JSON.stringify(counts)
  const report = React.useEffectEvent((key: string) => onMatchesChange?.(JSON.parse(key)))
  React.useEffect(() => report(countKey), [countKey])

  const wasOpen = React.useRef(open)
  React.useEffect(() => {
    if (wasOpen.current === open) return
    wasOpen.current = open
    if (open) {
      returnTo.current = document.activeElement
      input.current?.focus()
      input.current?.select()
    } else if (bar.current?.contains(document.activeElement) || document.activeElement === document.body) {
      const back = returnTo.current instanceof HTMLElement && returnTo.current !== document.body ? returnTo.current : container.current?.querySelector<HTMLElement>("[data-slot=message-scroller-viewport]")
      back?.focus({ preventScroll: true })
    }
  }, [open, container])

  const onShortcut = React.useEffectEvent((event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== "f" || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return
    if (!container.current?.contains(document.activeElement) || document.activeElement === input.current) return
    event.preventDefault()
    if (open) input.current?.select()
    if (open) input.current?.focus()
    else setOpen(true)
  })
  React.useEffect(() => {
    if (!shortcut) return
    document.addEventListener("keydown", onShortcut)
    return () => document.removeEventListener("keydown", onShortcut)
  }, [shortcut])

  const total = found.matches.length
  const searched = open && query.trim() !== "" && found.query === query
  const empty = searched && total === 0
  const label = !searched ? "" : empty ? "No matches" : `${nf.format(found.at + 1)} of ${nf.format(total)}`

  // Spoken once it holds still, so typing and streaming do not talk over the reader.
  React.useEffect(() => {
    const timer = setTimeout(() => setSpoken(label && !empty ? `Match ${label}` : label), 700)
    return () => clearTimeout(timer)
  }, [label, empty])

  const step = (by: 1 | -1) => {
    if (!total) return
    const at = (found.at + by + total) % total
    setFound({ ...found, at })
    reveal(found.matches[at])
  }

  return (
    <div data-slot="find-in-thread" className={cn("@container absolute top-3 right-3 z-20 w-80 max-w-[calc(100%-24px)]", !open && "pointer-events-none", className)} {...props}>
      <span role="status" className="sr-only">{spoken}</span>
      <span id={`${highlight}-hint`} hidden>Enter goes to the next match, Shift Enter to the one before. Press the find shortcut again to use the browser&apos;s own find.</span>
      <style>{`::highlight(${highlight}){background-color:color-mix(in srgb,var(--pt-pick) 28%,transparent)}::highlight(${highlight}-current){background-color:var(--foreground);color:var(--background)}`}</style>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            ref={bar}
            role="search"
            aria-label="Find in this conversation"
            initial={{ opacity: 0, y: reduce ? 0 : -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -8, transition: { duration: 0.16 } }}
            transition={reduce ? { duration: 0.16 } : SNAPPY}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return
              event.stopPropagation()
              setOpen(false)
            }}
            className="rounded-lg bg-popover text-popover-foreground shadow-float [--card:var(--popover)] focus-within:shadow-[0_0_0_1px_var(--ring),0_8px_24px_-12px_rgba(var(--pt-shadow-rgb),0.18)]"
          >
            <div className="flex h-10 items-center gap-0.5 pr-1.5 pl-3">
              {waiting && !found.matches[found.at]?.range ? <Spinner aria-hidden className="size-4 shrink-0" /> : <SearchIcon aria-hidden className="size-4 shrink-0 text-ink-3" />}
              <input
                ref={input}
                type="text"
                value={query}
                enterKeyHint="search"
                autoComplete="off"
                spellCheck={false}
                aria-label="Find in this conversation"
                aria-describedby={`${highlight}-hint`}
                placeholder="Find in this chat"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.nativeEvent.isComposing) return
                  event.preventDefault()
                  step(event.shiftKey ? -1 : 1)
                }}
                className="h-full min-w-0 flex-1 bg-transparent px-2 text-title font-normal outline-none placeholder:text-muted-foreground md:text-label"
              />
              <span aria-hidden className="shrink-0 pr-1 text-caption text-muted-foreground tabular-nums">
                <span className="hidden @min-[18rem]:inline">{label}</span>
                <span className="@min-[18rem]:hidden">{label.replace(" of ", "/")}</span>
              </span>
              <Button variant="ghost" size="icon-sm" aria-label="Previous match" disabled={!total} onClick={() => step(-1)} className="text-ink-3 hover:text-foreground">
                <ChevronUpIcon aria-hidden />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Next match" disabled={!total} onClick={() => step(1)} className="text-ink-3 hover:text-foreground">
                <ChevronDownIcon aria-hidden />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Close find" onClick={() => setOpen(false)} className="text-ink-3 hover:text-foreground">
                <XIcon aria-hidden />
              </Button>
            </div>
            {empty && emptyAction && <div className="flex items-center px-1.5 pb-1.5">{emptyAction}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export { FindInThread, rangesIn }
export type { FindInThreadProps, FindInThreadMessage }
