"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { InboxIcon } from "lucide-react"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Kbd } from "@/components/ui/kbd"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { AgentInboxRow } from "@/components/dashboard/agent-inbox-row"
import { cn } from "@/lib/utils"

type InboxStatus = "review" | "running" | "failed" | "done"
type InboxAction = "approve" | "reject" | "retry" | "open"

type InboxItem = {
  id: string
  title: string
  agent: string
  /** Relative age as fixed text, such as "9m". */
  time: string
  status: InboxStatus
  summary: string
  detail?: string
  /** How a finished task ended, such as "Approved". */
  outcome?: string
}

type InboxFilter = "all" | InboxStatus

type AgentInboxProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  items?: InboxItem[]
  defaultItems?: InboxItem[]
  onItemsChange?: (items: InboxItem[]) => void
  /** Called for every action, including Open, which does not change the item. */
  onAction?: (item: InboxItem, action: InboxAction) => void
  defaultFilter?: InboxFilter
  /** Where an approved item goes: Done, or back to Running when the agent resumes after approval. */
  approvedStatus?: "done" | "running"
}

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const ORDER: InboxStatus[] = ["review", "failed", "running", "done"]
const FILTERS: { value: InboxFilter; label: string; short?: string }[] = [
  { value: "all", label: "All" },
  { value: "review", label: "Needs review", short: "Review" },
  { value: "running", label: "Running" },
  { value: "failed", label: "Failed" },
  { value: "done", label: "Done" },
]
const ANNOUNCE: Record<Exclude<InboxAction, "open">, string> = {
  approve: "approved and moved to",
  reject: "closed and moved to Done",
  retry: "restarted and moved to Running",
}

function applyAction(item: InboxItem, action: InboxAction, approvedStatus: "done" | "running"): InboxItem {
  switch (action) {
    case "approve":
      return { ...item, status: approvedStatus, outcome: approvedStatus === "done" ? "Approved" : undefined, time: "now" }
    case "reject":
      return { ...item, status: "done", outcome: item.status === "failed" ? "Dismissed" : "Rejected", time: "now" }
    case "retry":
      return { ...item, status: "running", outcome: undefined, time: "now" }
    default:
      return item
  }
}

function AgentInbox({ items: itemsProp, defaultItems = [], onItemsChange, onAction, defaultFilter = "all", approvedStatus = "done", className, ...props }: AgentInboxProps) {
  const reduce = useReducedMotion()
  const [state, setState] = React.useState(defaultItems)
  const items = itemsProp ?? state
  const [filter, setFilter] = React.useState<InboxFilter>(defaultFilter)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [message, setMessage] = React.useState("")
  const listRef = React.useRef<HTMLUListElement>(null)
  const refocus = React.useRef<number | null>(null)

  const counts = Object.fromEntries(ORDER.map((s) => [s, items.filter((i) => i.status === s).length])) as Record<InboxStatus, number>
  const visible = items
    .filter((i) => filter === "all" || i.status === filter)
    .toSorted((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status))

  // popLayout keeps exiting rows in the DOM while they animate out; skip them.
  const liveRows = () => {
    const ids = new Set(visible.map((i) => i.id))
    return Array.from(listRef.current?.querySelectorAll<HTMLElement>("[data-inbox-row]") ?? []).filter((r) => ids.has(r.dataset.inboxRow!))
  }

  React.useEffect(() => {
    if (refocus.current === null) return
    const rows = liveRows()
    if (rows.length) rows[Math.min(refocus.current, rows.length - 1)].focus()
    else listRef.current?.focus()
    refocus.current = null
  })

  const act = (item: InboxItem, action: InboxAction) => {
    onAction?.(item, action)
    if (action === "open") return
    const next = items.map((i) => (i.id === item.id ? applyAction(i, action, approvedStatus) : i))
    setState(next)
    onItemsChange?.(next)
    setOpenId(null)
    setMessage(`${item.title} ${ANNOUNCE[action]}${action === "approve" ? (approvedStatus === "done" ? " Done" : " Running") : ""}`)
    refocus.current = visible.findIndex((i) => i.id === item.id)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.key !== "j" && e.key !== "k") || e.metaKey || e.ctrlKey || e.altKey) return
    if ((e.target as HTMLElement).closest("input, textarea, [contenteditable=true]")) return
    const rows = liveRows()
    if (!rows.length) return
    e.preventDefault()
    const at = rows.findIndex((r) => r === document.activeElement || r.parentElement?.contains(document.activeElement))
    const to = at === -1 ? 0 : Math.max(0, Math.min(rows.length - 1, at + (e.key === "j" ? 1 : -1)))
    rows[to].focus()
  }

  return (
    <div data-slot="agent-inbox" onKeyDown={onKeyDown} className={cn("@container/inbox flex min-w-0 flex-col gap-3", className)} {...props}>
      <div className="flex items-center gap-3">
        <div className="no-scrollbar -m-1 min-w-0 flex-1 overflow-x-auto p-1 pr-5 [mask-image:linear-gradient(to_left,transparent,black_20px)] @md/inbox:[mask-image:none]">
          <ToggleGroup aria-label="Filter tasks" value={[filter]} onValueChange={(v) => v[0] && setFilter(v[0] as InboxFilter)}>
            {FILTERS.map((f) => {
              const n = f.value === "all" ? items.length : counts[f.value]
              return (
                <ToggleGroupItem key={f.value} value={f.value} size="sm" className="gap-1.5">
                  {f.short ? (
                    <>
                      <span className="@md/inbox:hidden">{f.short}</span>
                      <span className="hidden @md/inbox:inline">{f.label}</span>
                    </>
                  ) : (
                    f.label
                  )}
                  <span className="text-meta text-muted-foreground tabular-nums">{n}</span>
                </ToggleGroupItem>
              )
            })}
          </ToggleGroup>
        </div>
        <p className="hidden shrink-0 items-center gap-1 text-caption text-muted-foreground @xl/inbox:flex">
          <Kbd>J</Kbd>
          <Kbd>K</Kbd>
          <span className="ml-0.5">to move</span>
        </p>
      </div>
      <ul ref={listRef} tabIndex={-1} aria-label="Agent tasks" className="relative -mx-3 flex flex-col gap-0.5 outline-none">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((item) => (
            <motion.li
              key={item.id}
              layout={reduce ? false : "position"}
              initial={{ opacity: 0, scale: reduce ? 1 : 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.98, transition: { duration: reduce ? 0 : 0.16 } }}
              transition={reduce ? { duration: 0 } : SNAPPY}
            >
              <AgentInboxRow
                item={item}
                open={openId === item.id}
                onToggle={() => setOpenId((o) => (o === item.id ? null : item.id))}
                onAction={(a) => act(item, a)}
              />
            </motion.li>
          ))}
        </AnimatePresence>
        {visible.length === 0 && (
          <li>
            <Empty className="p-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <InboxIcon />
                </EmptyMedia>
                <EmptyTitle className="text-label">Nothing here</EmptyTitle>
              </EmptyHeader>
            </Empty>
          </li>
        )}
      </ul>
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  )
}

export { AgentInbox }
export type { AgentInboxProps, InboxAction, InboxFilter, InboxItem, InboxStatus }
