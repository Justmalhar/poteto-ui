"use client"

import * as React from "react"
import { ChevronDownIcon, ChevronRightIcon, ChevronUpIcon, ListCollapseIcon, ListTreeIcon, LockIcon, SearchIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { isParent, parseJson, writeJson, type JsonNode } from "@/components/ai/json-parse"

type JsonViewerProps = Omit<React.ComponentProps<"div">, "children" | "title"> & {
  /** JSON text, whole or still arriving. Text keeps long numbers exact, so prefer it to value. */
  json?: string
  /** A parsed value, when there is no text. */
  value?: unknown
  title?: React.ReactNode
  /** The text is still arriving. */
  streaming?: boolean
  /** Why the text was cut, such as "The server stopped at 64 KB of 212 KB." */
  truncated?: string
  /** Names or full paths to mask, such as "api_key" or "headers.authorization". They are masked in copies too. */
  redacted?: string[]
  /** How many levels start open. */
  defaultDepth?: number
  /** How many children of one list show before the next page is asked for. */
  pageSize?: number
  /** Height of the tree in px before it scrolls. */
  maxHeight?: number
  stroke?: boolean
}

type Row = { id: string; node: JsonNode; trail: JsonNode[]; index: number; size: number; more?: number }
type Parent = Extract<JsonNode, { children: JsonNode[] }>

const ROW = 28
const OVERSCAN = 8
const NONE: string[] = []

const nf = new Intl.NumberFormat("en-US")
const count = (n: number, one: string) => `${nf.format(n)} ${n === 1 ? one : `${one}s`}`

// Direction marks can make a value read as something else, so they are spelled out.
const plain = (text: string) => text.replace(/[\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`)
const quoted = (node: JsonNode) => (node.kind === "string" ? plain(JSON.stringify(node.value.slice(0, 400))).slice(0, node.open ? -1 : undefined) : isParent(node) ? "" : node.value)

const stepOf = (node: JsonNode, parent: JsonNode) => {
  if (node.key === undefined) return isParent(parent) ? `[${parent.children.indexOf(node)}]` : ""
  return /^[A-Za-z_$][\w$]*$/.test(node.key) ? `.${node.key}` : `[${JSON.stringify(node.key)}]`
}
const pathOf = (node: JsonNode, trail: JsonNode[]) => [...trail, node].slice(1).map((step, index) => stepOf(step, trail[index])).join("").replace(/^\./, "")

function JsonViewer({
  json,
  value,
  title = "JSON",
  streaming = false,
  truncated,
  redacted = NONE,
  defaultDepth = 2,
  pageSize = 50,
  maxHeight = 336,
  stroke = false,
  className,
  ...props
}: JsonViewerProps) {
  const id = React.useId()
  const tree = React.useRef<HTMLDivElement>(null)
  const [depth, setDepth] = React.useState(defaultDepth)
  // Only what the reader changed, by row id. A row id is the index of each step, which never moves while text arrives.
  const [toggled, setToggled] = React.useState<Record<string, boolean>>({})
  const [pages, setPages] = React.useState<Record<string, number>>({})
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [query, setQuery] = React.useState("")
  const [scroll, setScroll] = React.useState(0)

  // ponytail: reads the whole text again as it grows, about 5 ms for 20,000 values. Resume from the last bracket if hosts stream megabytes.
  const text = React.useDeferredValue(json ?? JSON.stringify(value, null, 2) ?? "null")
  const partial = streaming || !!truncated
  const { root, count: total, problem } = React.useMemo(() => parseJson(text, partial), [text, partial])

  const isHidden = React.useCallback(
    (node: JsonNode, trail: JsonNode[]) => redacted.length > 0 && ((node.key !== undefined && redacted.includes(node.key)) || redacted.includes(pathOf(node, trail))),
    [redacted]
  )
  const isOpen = React.useCallback((rowId: string, level: number) => toggled[rowId] ?? level < depth, [toggled, depth])

  const rows = React.useMemo(() => {
    const list: Row[] = []
    const visit = (parent: Parent, parentId: string, trail: JsonNode[]) => {
      const shown = Math.min(parent.children.length, (pages[parentId] ?? 1) * pageSize)
      for (let index = 0; index < shown; index++) {
        const node = parent.children[index]
        const rowId = parentId ? `${parentId}.${index}` : `${index}`
        list.push({ id: rowId, node, trail, index, size: parent.children.length })
        if (isParent(node) && node.children.length && isOpen(rowId, trail.length) && !isHidden(node, trail)) visit(node, rowId, [...trail, node])
      }
      if (shown < parent.children.length) list.push({ id: `${parentId}+`, node: parent, trail, index: shown, size: parent.children.length, more: parent.children.length - shown })
    }
    if (root && isParent(root)) visit(root, "", [root])
    else if (root) list.push({ id: "0", node: root, trail: [], index: 0, size: 1 })
    return list
  }, [root, pages, pageSize, isOpen, isHidden])

  const needle = query.trim().toLowerCase()
  const hits = React.useMemo(() => {
    const found: { id: string; trail: JsonNode[] }[] = []
    if (!needle || !root) return found
    const visit = (parent: Parent, parentId: string, trail: JsonNode[]) => {
      parent.children.forEach((node, index) => {
        const rowId = parentId ? `${parentId}.${index}` : `${index}`
        const hidden = isHidden(node, trail)
        if (node.key?.toLowerCase().includes(needle) || (!hidden && !isParent(node) && node.value.toLowerCase().includes(needle))) found.push({ id: rowId, trail })
        if (isParent(node) && !hidden) visit(node, rowId, [...trail, node])
      })
    }
    if (isParent(root)) visit(root, "", [root])
    return found
  }, [root, needle, isHidden])
  const hitAt = hits.findIndex((hit) => hit.id === activeId)

  const height = Math.min(maxHeight, rows.length * ROW)
  const first = Math.max(0, Math.floor(Math.min(scroll, rows.length * ROW - height) / ROW) - OVERSCAN)
  const drawn = rows.slice(first, first + Math.ceil(height / ROW) + OVERSCAN * 2)
  const activeAt = rows.findIndex((row) => row.id === activeId)
  const active = activeAt < 0 ? undefined : rows[activeAt]

  const latest = React.useRef(rows)
  React.useEffect(() => {
    latest.current = rows
  }, [rows])
  const reveal = (rowId: string) => {
    setActiveId(rowId)
    requestAnimationFrame(() => {
      const node = tree.current
      const target = latest.current.findIndex((row) => row.id === rowId)
      if (!node || target < 0) return
      const top = target * ROW
      if (top < node.scrollTop) node.scrollTop = top
      else if (top + ROW > node.scrollTop + node.clientHeight) node.scrollTop = top + ROW - node.clientHeight
    })
  }

  const toggle = (row: Row, open: boolean) => setToggled((all) => ({ ...all, [row.id]: open }))
  const more = (row: Row) => {
    const parentId = row.id.slice(0, -1)
    setPages((all) => ({ ...all, [parentId]: (all[parentId] ?? 1) + 1 }))
    reveal(parentId ? `${parentId}.${row.index}` : `${row.index}`)
  }
  const canOpen = (row: Row) => !row.more && isParent(row.node) && row.node.children.length > 0 && !isHidden(row.node, row.trail)
  const rowOpen = (row: Row) => canOpen(row) && isOpen(row.id, row.trail.length)

  const goTo = (list: typeof hits, index: number) => {
    const hit = list[(index + list.length) % list.length]
    if (!hit) return
    const steps = hit.id.split(".")
    const opened: Record<string, boolean> = {}
    const turned: Record<string, number> = {}
    steps.forEach((step, at) => {
      const parentId = steps.slice(0, at).join(".")
      if (parentId) opened[parentId] = true
      turned[parentId] = Math.max(pages[parentId] ?? 1, Math.ceil((Number(step) + 1) / pageSize))
    })
    setToggled((all) => ({ ...all, ...opened }))
    setPages((all) => ({ ...all, ...turned }))
    reveal(hit.id)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || !rows.length) return
    const to = (index: number) => reveal(rows[Math.min(rows.length - 1, Math.max(0, index))].id)
    const page = Math.floor(height / ROW) - 1
    if (event.key === "ArrowDown") to(activeAt + 1)
    else if (event.key === "ArrowUp") to(activeAt - 1)
    else if (event.key === "PageDown") to(activeAt + page)
    else if (event.key === "PageUp") to(activeAt - page)
    else if (event.key === "Home") to(0)
    else if (event.key === "End") to(rows.length - 1)
    else if (!active) return
    else if (event.key === "Enter" || event.key === " ") {
      if (active.more) more(active)
      else if (canOpen(active)) toggle(active, !rowOpen(active))
    } else if (event.key === "ArrowRight") {
      if (canOpen(active)) {
        if (rowOpen(active)) to(activeAt + 1)
        else toggle(active, true)
      }
    } else if (event.key === "ArrowLeft") {
      if (rowOpen(active)) toggle(active, false)
      else if (active.id.includes(".")) reveal(active.id.slice(0, active.id.lastIndexOf(".")))
    } else return
    event.preventDefault()
  }

  const allOpen = depth === Infinity
  const activeNode = active && !active.more ? active.node : undefined
  const activeHidden = !!active && !!activeNode && isHidden(activeNode, active.trail)
  const summary = !root ? "" : isParent(root) ? count(root.children.length, root.kind === "object" ? "key" : "item") : ""
  const searchable = streaming || total > 12

  // A closed branch shows its first few plain values, so a list of records can be read without opening each one.
  const peek = (parent: Parent, trail: JsonNode[]) =>
    parent.children
      .slice(0, 6)
      .filter((node) => !isParent(node) && !isHidden(node, [...trail, parent]))
      .slice(0, 3)
      .map((node) => `${node.key === undefined ? "" : `${plain(node.key)}: `}${quoted(node)}`)
      .join(", ")

  const mark = (value: string) => {
    const at = needle ? value.toLowerCase().indexOf(needle) : -1
    if (at < 0) return value
    return (
      <>
        {value.slice(0, at)}
        <mark className="rounded-dot bg-[color-mix(in_srgb,var(--pt-pick)_32%,transparent)] text-inherit">{value.slice(at, at + needle.length)}</mark>
        {value.slice(at + needle.length)}
      </>
    )
  }

  return (
    <div
      data-slot="json-viewer"
      data-state={streaming ? "streaming" : problem ? "invalid" : truncated ? "truncated" : "ready"}
      aria-busy={streaming || undefined}
      className={cn("@container flex w-full min-w-0 flex-col overflow-hidden rounded-md bg-card", rows.length > 0 && !active && !truncated && "pb-1.5", stroke ? "shadow-ring" : "bg-wash-faint", className)}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1 py-1.5 pr-1.5 pl-3">
        <span id={`${id}-title`} className="min-w-0 truncate text-caption font-medium">{title}</span>
        <span className="ml-1 flex-1 text-caption whitespace-nowrap text-ink-3 tabular-nums">{streaming ? <span className="text-shimmer">{summary ? `${summary} so far` : "Waiting"}</span> : summary}</span>
        {searchable && (
          <div role="search" className="order-last flex h-7 basis-full items-center rounded-full bg-wash pr-0.5 pl-2.5 focus-within:shadow-[0_0_0_1px_var(--ring)] @md:order-none @md:w-60 @md:basis-auto">
            <SearchIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
            <input
              type="text"
              value={query}
              aria-label="Search names and values"
              placeholder="Search"
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return
                if (event.key === "Enter") {
                  event.preventDefault()
                  goTo(hits, hitAt < 0 ? 0 : hitAt + (event.shiftKey ? -1 : 1))
                } else if (event.key === "Escape" && query) {
                  event.stopPropagation()
                  setQuery("")
                }
              }}
              className="h-full min-w-0 flex-1 bg-transparent px-1.5 text-title font-normal outline-none placeholder:text-ink-3 md:text-ui"
            />
            {needle && (
              <>
                <span aria-hidden className="shrink-0 pr-1 text-caption text-ink-3 tabular-nums">{hits.length ? `${hitAt < 0 ? "" : `${nf.format(hitAt + 1)}/`}${nf.format(hits.length)}` : "None"}</span>
                <Button variant="ghost" size="icon-xs" aria-label="Previous match" disabled={!hits.length} onClick={() => goTo(hits, hitAt < 0 ? -1 : hitAt - 1)}><ChevronUpIcon aria-hidden /></Button>
                <Button variant="ghost" size="icon-xs" aria-label="Next match" disabled={!hits.length} onClick={() => goTo(hits, hitAt + 1)}><ChevronDownIcon aria-hidden /></Button>
              </>
            )}
          </div>
        )}
        {searchable && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={allOpen ? "Fold all" : "Open all"}
            className="text-ink-3 hover:text-foreground"
            onClick={() => {
              setToggled({})
              setDepth(allOpen ? 1 : Infinity)
            }}
          >
            {allOpen ? <ListCollapseIcon aria-hidden /> : <ListTreeIcon aria-hidden />}
          </Button>
        )}
        <CopyButton aria-label="Copy all" value={() => (redacted.length && root ? writeJson(root, isHidden) : text)} />
      </div>
      <span role="status" className="sr-only">
        {needle ? (hits.length ? `${hitAt < 0 ? "" : `${hitAt + 1} of `}${nf.format(hits.length)} ${hits.length === 1 ? "match" : "matches"}` : "No matches") : ""}
      </span>
      {problem && (
        <div className="mx-1.5 mb-1.5 flex min-w-0 flex-col gap-1.5 rounded-sm bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] px-3 py-2.5 text-ui">
          <p className="flex items-start gap-2 font-medium">
            <TriangleAlertIcon aria-hidden className="mt-px size-4 shrink-0 text-destructive" />
            <span>
              Line {nf.format(problem.line)}, column {nf.format(problem.column)}: {problem.message.replace(/^\w/, (char) => char.toLowerCase())}
            </span>
          </p>
          {/* The broken line is shown as written, so it stays out when some names are masked. */}
          {problem.source.trim() && !redacted.length && (
            <code className="block truncate pl-6 font-mono text-caption text-muted-foreground">
              {problem.column > 36 && "..."}
              {plain(problem.source.slice(Math.max(0, problem.column - 36), problem.column - 1))}
              <span className="rounded-dot bg-destructive px-px text-white">{plain(problem.source[problem.column - 1] ?? " ")}</span>
              {plain(problem.source.slice(problem.column, problem.column + 80))}
            </code>
          )}
          {total > 0 && <p className="pl-6 text-muted-foreground">Everything before that is below.</p>}
        </div>
      )}
      {rows.length > 0 && (
        <div
          ref={tree}
          role="tree"
          tabIndex={0}
          aria-labelledby={`${id}-title`}
          aria-activedescendant={active ? `${id}-${active.id}` : undefined}
          onKeyDown={onKeyDown}
          onFocus={(event) => event.target === event.currentTarget && !active && event.currentTarget.matches(":focus-visible") && reveal(rows[0].id)}
          onScroll={(event) => setScroll(event.currentTarget.scrollTop)}
          className="group/tree overflow-x-hidden overflow-y-auto overscroll-contain scrollbar-thin outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]"
          style={{ height }}
        >
          <div role="presentation" className="relative" style={{ height: rows.length * ROW }}>
            {drawn.map((row, offset) => {
              const at = first + offset
              const { node, trail, more: left } = row
              const hidden = !left && isHidden(node, trail)
              const parent = !left && isParent(node) ? node : undefined
              const open = rowOpen(row)
              const level = Math.max(1, trail.length)
              const now = row.id === activeId
              return (
                <div
                  key={row.id}
                  id={`${id}-${row.id}`}
                  role="treeitem"
                  aria-level={level}
                  aria-posinset={row.index + 1}
                  aria-setsize={row.size}
                  aria-selected={now}
                  aria-expanded={canOpen(row) ? open : undefined}
                  onClick={() => {
                    if (left) return more(row)
                    setActiveId(row.id)
                    if (canOpen(row)) toggle(row, !open)
                  }}
                  className={cn("absolute inset-x-1.5 flex h-7 items-center rounded-xs pr-2 font-mono text-ui font-normal hover:bg-wash", now && "bg-wash-firm hover:bg-wash-firm", (left || canOpen(row)) && "cursor-pointer")}
                  style={{ top: at * ROW, paddingLeft: Math.min(level - 1, 12) * 16 + 4 }}
                >
                  <span className="flex w-5 shrink-0 items-center">
                    {canOpen(row) && <ChevronRightIcon aria-hidden className={cn("size-3.5 text-ink-3 transition-transform duration-[160ms] ease-out-soft motion-reduce:transition-none", open && "rotate-90")} />}
                  </span>
                  {left ? (
                    <span className="font-sans font-medium">
                      Show {nf.format(Math.min(left, pageSize))} more <span className="font-normal text-ink-3">of {nf.format(left)} left</span>
                    </span>
                  ) : (
                    <>
                      {trail.length > 0 && (
                        <span className={cn("max-w-[45%] shrink-0 truncate", node.key === undefined ? "text-ink-3" : "font-medium text-foreground")}>
                          {node.key === undefined ? row.index : mark(plain(node.key) || '""')}
                          <span className="font-normal text-ink-3">:</span>
                        </span>
                      )}
                      <bdi className="ml-2 min-w-0 truncate">
                        {hidden ? (
                          <span className="inline-flex items-center gap-1.5 font-sans text-ink-3"><LockIcon aria-hidden className="size-3" />Hidden</span>
                        ) : parent ? (
                          <span className="font-sans text-ink-3">{parent.children.length ? (!open && peek(parent, trail)) || count(parent.children.length, parent.kind === "object" ? "key" : "item") : parent.open ? "" : parent.kind === "object" ? "Empty object" : "Empty list"}</span>
                        ) : (
                          <span className={cn(node.kind === "number" ? "text-signal" : node.kind === "literal" ? "text-ember" : "text-ink-2")}>{mark(quoted(node))}</span>
                        )}
                      </bdi>
                      {node.open && !hidden && !(open && parent?.children.at(-1)?.open) && (
                        <span className="ml-2 shrink-0 font-sans text-caption text-ink-3">
                          {streaming ? <span className="text-shimmer">arriving</span> : "cut here"}
                        </span>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
      {truncated && !streaming && <p className="px-3 pt-2 pb-2.5 text-ui text-ink-3">{truncated}</p>}
      {active && activeNode && (
        <div role="group" aria-label="Selected value" className="mx-1.5 mt-1.5 mb-1.5 flex min-w-0 flex-col gap-1.5 rounded-sm bg-wash py-1.5 pr-1.5 pl-3">
          <div className="flex min-w-0 items-center gap-1">
            <code className="min-w-0 flex-1 truncate font-mono text-caption">{plain(pathOf(activeNode, active.trail)) || "root"}</code>
            <CopyButton aria-label="Copy path" value={pathOf(activeNode, active.trail)} size="xs">Path</CopyButton>
            {!activeHidden && <CopyButton aria-label="Copy value" value={() => (activeNode.kind === "string" ? activeNode.value : writeJson(activeNode, (node, trail) => isHidden(node, [...active.trail, ...trail])))} size="xs">Value</CopyButton>}
          </div>
          {activeNode.kind === "string" && !activeHidden && (activeNode.value.length > 40 || activeNode.value.includes("\n")) && (
            <p dir="auto" className="max-h-28 overflow-y-auto pr-2 pb-1.5 text-ui font-normal wrap-anywhere whitespace-pre-wrap text-ink-2">{plain(activeNode.value)}</p>
          )}
        </div>
      )}
    </div>
  )
}

export { JsonViewer }
export type { JsonViewerProps }
