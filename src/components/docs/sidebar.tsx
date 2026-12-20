"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Fragment, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react"
import { ChevronRightIcon, LayoutGridIcon, ListFilterIcon, XIcon } from "lucide-react"
import { RELEASE_BADGE, type Release } from "@/catalog/types"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { followHash } from "./follow-hash"
import { GUIDES } from "./guides"
import { byCategory, type SidebarGroup } from "./nav"
import { SearchKbdButton, useOpenSearch } from "./search"
import { Logo } from "./logo"

export { Logo }
export type { SidebarGroup }

// Open and closed sections persist across visits. The store is read through useSyncExternalStore with
// an empty server snapshot, so the server render and hydration match and the saved state lands after.
const KEY = "poteto-docs-sidebar"
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}
const read = () => localStorage.getItem(KEY) ?? "{}"
function useOpenState() {
  const raw = useSyncExternalStore(subscribe, read, () => "{}")
  const state = useMemo(() => JSON.parse(raw) as Record<string, boolean>, [raw])
  const set = (patch: Record<string, boolean>) => {
    localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(read()), ...patch }))
    listeners.forEach((listener) => listener())
  }
  return [state, set] as const
}

// Collapsed by default: the New group, which repeats items listed in their tiers below.
const CLOSED_BY_DEFAULT = new Set(["new"])

type Row = { href: string; title: string; release?: Release; icon?: ReactNode; hash?: boolean }
type Block = { id: string; heading?: string; rows: Row[] }
type Section = { id: string; title: string; count?: number; blocks: Block[] }

const itemRow = (item: SidebarGroup["items"][number]): Row => ({ href: `/components/${item.name}`, title: item.title, release: item.release })

function buildSections(groups: SidebarGroup[]): Section[] {
  const fresh = groups.flatMap((group) => group.items.filter((item) => item.release === "v0.2"))
  return [
    ...(fresh.length ? [{ id: "new", title: "New in v0.2", count: fresh.length, blocks: [{ id: "new", rows: fresh.map(itemRow) }] }] : []),
    {
      id: "start",
      title: "Getting started",
      blocks: [{ id: "start", rows: [...GUIDES, { href: "/components", title: "All components", icon: <LayoutGridIcon /> }] }],
    },
    ...groups.map((group) => ({
      id: group.tier,
      title: group.title,
      count: group.items.length,
      blocks: [
        { id: `${group.tier}:overview`, rows: [{ href: group.href, title: "Overview", icon: <LayoutGridIcon />, hash: group.href.includes("#") }] },
        ...(group.grouped
          ? byCategory(group.items).map((run) => ({ id: `${group.tier}:${run.category}`, heading: run.category, rows: run.items.map(itemRow) }))
          : [{ id: `${group.tier}:all`, rows: group.items.map(itemRow) }]),
      ],
    })),
  ]
}

const normalise = (text: string) => text.toLowerCase().replace(/-/g, " ").trim()

function Highlight({ text, query }: { text: string; query: string }) {
  const at = query ? text.toLowerCase().indexOf(query) : -1
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-dot bg-signal/15 text-foreground">{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  )
}

// Arrow keys walk the visible rows (links and section toggles) like a list; Home and End jump to the ends.
function walk(event: KeyboardEvent<HTMLElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
  const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-row]:not(:disabled)")]
  const at = rows.indexOf(document.activeElement as HTMLElement)
  if (at < 0) return
  event.preventDefault()
  const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[event.key] ?? at
  rows[Math.max(0, Math.min(rows.length - 1, next))]?.focus()
}

export function SidebarNav({ groups, onNavigate, className }: { groups: SidebarGroup[]; onNavigate?: () => void; className?: string }) {
  const pathname = usePathname()
  const [state, setOpen] = useOpenState()
  const [query, setQuery] = useState("")
  const [edges, setEdges] = useState({ top: false, bottom: false })
  const list = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const filterId = useId()
  const openSearch = useOpenSearch()
  const sections = useMemo(() => buildSections(groups), [groups])
  const total = groups.reduce((sum, group) => sum + group.items.length, 0)
  const q = normalise(query)
  const isOpen = (id: string) => state[id] ?? !CLOSED_BY_DEFAULT.has(id)

  // Filtering ignores the collapsed state and the New group, and keeps only the blocks with a match.
  const shown = useMemo(() => {
    if (!q) return sections
    return sections
      .filter((section) => section.id !== "new")
      .map((section) => ({
        ...section,
        blocks: section.blocks
          .map((block) => ({
            ...block,
            rows: block.heading && normalise(block.heading).includes(q) ? block.rows : block.rows.filter((row) => normalise(row.title).includes(q)),
          }))
          .filter((block) => block.rows.length && !block.id.endsWith(":overview")),
      }))
      .filter((section) => section.blocks.length)
  }, [sections, q])
  const matches = shown.reduce((sum, section) => sum + section.blocks.reduce((count, block) => count + block.rows.length, 0), 0)

  // Landing on a page inside a closed section opens that section, then the active row scrolls into view.
  useEffect(() => {
    const section = sections.find((entry) => entry.id !== "new" && entry.blocks.some((block) => block.rows.some((row) => row.href === pathname)))
    const block = section?.blocks.find((entry) => entry.rows.some((row) => row.href === pathname))
    if (section && block && (!isOpen(section.id) || (block.heading && !isOpen(block.id)))) setOpen({ [section.id]: true, [block.id]: true })
    const frame = requestAnimationFrame(() => {
      const box = list.current
      const active = box?.querySelector<HTMLElement>("[aria-current=page]")
      if (!box || !active) return
      const top = active.offsetTop - box.offsetTop
      if (top < box.scrollTop || top + active.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top - box.clientHeight / 2
    })
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs per page, not per toggle
  }, [pathname, sections])

  // "/" focuses the filter from anywhere that is not already a text field.
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (event.key !== "/" || event.metaKey || event.ctrlKey || target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      if (!input.current?.offsetParent) return
      event.preventDefault()
      input.current.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const measure = () => {
    const box = list.current
    if (box) setEdges({ top: box.scrollTop > 2, bottom: box.scrollTop + box.clientHeight < box.scrollHeight - 2 })
  }
  useEffect(measure, [shown, state])

  const onFilterKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      if (query) setQuery("")
      else input.current?.blur()
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      list.current?.querySelector<HTMLElement>("[data-row]:not(:disabled)")?.focus()
    } else if (event.key === "Enter" && q) {
      list.current?.querySelector<HTMLAnchorElement>("a[data-row]")?.click()
    }
  }

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div className="px-3 pb-2">
        <label htmlFor={filterId} className="sr-only">
          Filter pages
        </label>
        <div className="relative flex h-9 items-center rounded-full bg-card shadow-ring transition-shadow duration-[160ms] focus-within:shadow-[0_0_0_1px_var(--ring)]">
          <ListFilterIcon aria-hidden className="pointer-events-none absolute left-3 size-4 text-ink-3" />
          <input
            ref={input}
            id={filterId}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onFilterKey}
            placeholder={`Filter ${total} pages`}
            autoComplete="off"
            spellCheck={false}
            aria-controls={`${filterId}-list`}
            className="h-full w-full min-w-0 rounded-full bg-transparent pr-9 pl-9 text-title text-foreground outline-none md:text-ui placeholder:text-muted-foreground"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear filter"
              onClick={() => {
                setQuery("")
                input.current?.focus()
              }}
              className="press focus-ring hit-area absolute right-2 flex size-5 items-center justify-center rounded-full bg-wash text-ink-3 hover:text-foreground"
            >
              <XIcon className="size-3" />
            </button>
          ) : (
            <Kbd className="absolute right-2.5 pointer-coarse:hidden">/</Kbd>
          )}
        </div>
        <p aria-live="polite" className="sr-only">
          {q ? `${matches} pages match` : ""}
        </p>
      </div>

      <div
        ref={list}
        id={`${filterId}-list`}
        onScroll={measure}
        className={cn(
          "no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-1 pb-6",
          edges.top && "mask-t-from-[calc(100%-24px)]",
          edges.bottom && "mask-b-from-[calc(100%-32px)]"
        )}
      >
        <nav aria-label="Documentation" onKeyDown={walk} className="flex flex-col gap-3">
          {shown.map((section) => {
            const open = q ? true : isOpen(section.id)
            const count = q ? section.blocks.reduce((sum, block) => sum + block.rows.length, 0) : section.count
            return (
              <div key={section.id} className="flex flex-col">
                <button
                  type="button"
                  data-row
                  aria-expanded={open}
                  disabled={Boolean(q)}
                  onClick={() => setOpen({ [section.id]: !open })}
                  className="focus-ring flex h-8 items-center gap-1.5 rounded-sm px-2 text-ui font-medium text-foreground transition-colors duration-[160ms] disabled:cursor-default"
                >
                  <ChevronRightIcon
                    aria-hidden
                    className={cn("size-3.5 shrink-0 text-ink-3 transition-transform duration-[220ms] ease-out-soft motion-reduce:transition-none", open && "rotate-90", q && "opacity-0")}
                  />
                  <span className="truncate">{section.title}</span>
                  {count !== undefined && <span className="ml-auto text-caption text-muted-foreground tabular-nums">{count}</span>}
                </button>
                {open && (
                  <div className="ml-[15px] flex flex-col border-l border-rule pl-1.5">
                    {section.blocks.map((block) => {
                      const blockOpen = q || !block.heading ? true : isOpen(block.id)
                      return (
                        <Fragment key={block.id}>
                          {block.heading && (
                            <button
                              type="button"
                              data-row
                              aria-expanded={blockOpen}
                              disabled={Boolean(q)}
                              onClick={() => setOpen({ [block.id]: !blockOpen })}
                              className="focus-ring mt-1.5 flex h-7 items-center gap-1.5 rounded-sm px-2 text-caption font-medium text-muted-foreground transition-colors duration-[160ms] hover:text-foreground disabled:cursor-default disabled:hover:text-muted-foreground"
                            >
                              <ChevronRightIcon
                                aria-hidden
                                className={cn(
                                  "size-3 shrink-0 text-ink-3 transition-transform duration-[220ms] ease-out-soft motion-reduce:transition-none",
                                  blockOpen && "rotate-90",
                                  q && "opacity-0"
                                )}
                              />
                              <span className="truncate">
                                <Highlight text={block.heading} query={q} />
                              </span>
                              <span className="ml-auto tabular-nums">{block.rows.length}</span>
                            </button>
                          )}
                          {blockOpen && (
                            <ul className="flex flex-col gap-px">
                              {block.rows.map((row) => {
                                const active = pathname === row.href
                                const badge = row.release && RELEASE_BADGE[row.release]
                                return (
                                  <li key={row.href}>
                                    <Link
                                      href={row.href}
                                      data-row
                                      onClick={(event) => {
                                        if (row.hash) followHash(event)
                                        onNavigate?.()
                                      }}
                                      aria-current={active ? "page" : undefined}
                                      className={cn(
                                        "focus-ring flex h-8 items-center gap-2 rounded-sm px-2.5 text-ui font-normal text-ink-64 transition-colors duration-[160ms] hover:bg-card/60 hover:text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-ink-3",
                                        active && "bg-card font-medium text-foreground hover:bg-card"
                                      )}
                                    >
                                      {row.icon}
                                      <span className="truncate">
                                        <Highlight text={row.title} query={q} />
                                      </span>
                                      {badge && <span className="ml-auto shrink-0 text-meta text-muted-foreground">{badge}</span>}
                                    </Link>
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </Fragment>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
          {q && !matches && (
            <div className="flex flex-col items-start gap-2 rounded-lg bg-card p-4">
              <p className="text-ui font-medium">Nothing matches &ldquo;{query.trim()}&rdquo;</p>
              <p className="text-caption font-normal text-muted-foreground">The filter reads page titles and categories. Search reads descriptions too.</p>
              <button
                type="button"
                onClick={openSearch}
                className="press focus-ring mt-1 flex h-7 items-center rounded-full bg-wash px-3 text-caption font-medium transition-colors duration-[160ms] hover:bg-wash-firm"
              >
                Search the docs
              </button>
            </div>
          )}
        </nav>
      </div>
    </div>
  )
}

export function DocsSidebar({ groups }: { groups: SidebarGroup[] }) {
  return (
    <aside className="sticky top-0 hidden h-svh w-[288px] shrink-0 p-3 lg:block">
      <div className="flex h-full flex-col overflow-hidden rounded-xl bg-stage">
        <div className="flex items-center justify-between gap-2 p-3 pb-2">
          <Logo />
          <SearchKbdButton />
        </div>
        <SidebarNav groups={groups} />
      </div>
    </aside>
  )
}
