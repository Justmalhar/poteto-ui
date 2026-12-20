"use client"

import * as React from "react"
import { CheckIcon, DownloadIcon, TagIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader, type DashboardShellProps } from "@/components/dashboard/dashboard-shell"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { sampleUsage, sampleUser, sampleWorkspaces } from "@/components/dashboard/dashboard-sidebar-data"
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table"
import { EMPTY_FILTER, FilterBar, type FilterValue } from "@/components/dashboard/filter-bar"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import {
  CONVERSATIONS,
  CONVERSATION_SECTIONS,
  TAGS,
  conversationFacets,
  matchesFilter,
  toCsv,
  turnCount,
  type Conversation,
} from "@/components/dashboard/conversations-explorer-data"
import { ConversationsTranscriptSheet, type ReviewPatch } from "@/components/dashboard/conversations-explorer-transcript"

type ConversationsExplorerProps = Omit<DashboardShellProps, "sidebar" | "children"> & {
  conversations?: Conversation[]
  /** Filters on first render, such as only conversations that still need review. */
  defaultFilter?: FilterValue
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 })

function RatingCell({ rating }: { rating: Conversation["rating"] }) {
  if (rating === "up")
    return (
      <span className="inline-flex items-center gap-1 text-ok">
        <ThumbsUpIcon aria-hidden className="size-4" />
        <span className="sr-only">Thumbs up</span>
      </span>
    )
  if (rating === "down")
    return (
      <span className="inline-flex items-center gap-1 text-destructive">
        <ThumbsDownIcon aria-hidden className="size-4" />
        <span className="sr-only">Thumbs down</span>
      </span>
    )
  return <span className="text-muted-foreground">None</span>
}

function columns(open: (id: string) => void): DataTableColumn<Conversation>[] {
  return [
    {
      id: "title",
      header: "Conversation",
      value: (c) => `${c.title} ${c.id}`,
      cell: (c) => (
        <button
          type="button"
          onClick={() => open(c.id)}
          aria-label={`Open ${c.title}, ${c.id}${c.reviewed ? ", reviewed" : ""}`}
          className="focus-ring group/open flex max-w-64 min-w-0 flex-col rounded-xs text-left outline-none"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate font-medium underline-offset-4 group-hover/open:underline">{c.title}</span>
            {c.reviewed && <CheckIcon aria-hidden className="size-3.5 shrink-0 text-ok" />}
          </span>
          <span className="font-mono text-caption text-muted-foreground">{c.id}</span>
        </button>
      ),
      hideable: false,
    },
    { id: "user", header: "User", value: (c) => c.user.name, cell: (c) => <span className="truncate">{c.user.name}</span>, sortable: true },
    { id: "model", header: "Model", value: (c) => c.model, cell: (c) => <span className="text-muted-foreground">{c.model}</span>, sortable: true, width: 104 },
    { id: "turns", header: "Turns", value: turnCount, sortable: true, align: "right", width: 76 },
    { id: "rating", header: "Rating", value: (c) => (c.rating === "up" ? 2 : c.rating === "down" ? 0 : 1), cell: (c) => <RatingCell rating={c.rating} />, sortable: true, align: "center", width: 84 },
    {
      id: "tags",
      header: "Tags",
      value: (c) => c.tags.join(" "),
      cell: (c) => (
        <span className="flex max-w-48 flex-wrap items-center gap-1">
          {c.tags.slice(0, 2).map((t) => (
            <Badge key={t} variant="wash" className="max-w-full truncate">
              {t}
            </Badge>
          ))}
          {c.tags.length > 2 && <span className="text-caption text-muted-foreground">+{c.tags.length - 2}</span>}
        </span>
      ),
    },
    { id: "cost", header: "Cost", value: (c) => c.cost, cell: (c) => usd.format(c.cost), sortable: true, align: "right", width: 92 },
    { id: "time", header: "Time", value: (c) => c.time, cell: (c) => <span className="whitespace-nowrap text-muted-foreground">{c.time}</span>, width: 116 },
  ]
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }))
  const a = Object.assign(document.createElement("a"), { href: url, download: name })
  a.click()
  URL.revokeObjectURL(url)
}

function ConversationsExplorer({ conversations: initial = CONVERSATIONS, defaultFilter = EMPTY_FILTER, variant = "flat", className, ...props }: ConversationsExplorerProps) {
  const [toasts] = React.useState(createToastManager)
  const [active, setActive] = React.useState("conversations")
  const [items, setItems] = React.useState(initial)
  const [filter, setFilter] = React.useState(defaultFilter)
  const [openId, setOpenId] = React.useState<string | null>(null)
  // J and K walk the list as it was when the sheet opened, so reviewing a row never yanks it out from under you.
  const [queue, setQueue] = React.useState<string[]>([])

  const shown = items.filter((c) => matchesFilter(c, filter))
  const facets = conversationFacets(items)
  const open = items.find((c) => c.id === openId) ?? null
  const index = openId ? queue.indexOf(openId) : -1
  const rated = shown.filter((c) => c.rating)
  const upRate = rated.length ? rated.filter((c) => c.rating === "up").length / rated.length : 0
  const openCount = shown.filter((c) => !c.reviewed).length
  // On the inset slab the cards sit on card, so they take a hairline to stay distinct.
  const ring = variant === "inset" ? "shadow-ring" : undefined

  const patch = (ids: string[], p: ReviewPatch | ((c: Conversation) => ReviewPatch)) =>
    setItems((prev) => prev.map((c) => (ids.includes(c.id) ? { ...c, ...(typeof p === "function" ? p(c) : p) } : c)))

  const openConversation = (id: string) => {
    setQueue(shown.map((c) => c.id))
    setOpenId(id)
  }
  const move = (step: 1 | -1) => {
    const next = queue[index + step]
    if (next) setOpenId(next)
  }

  const bulk = (picked: Conversation[], clear: () => void) => {
    const ids = picked.map((c) => c.id)
    const noun = `${picked.length} ${picked.length === 1 ? "conversation" : "conversations"}`
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" size="sm" />}>
            <TagIcon aria-hidden data-icon="inline-start" />
            Tag
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Add a tag to {noun}</DropdownMenuLabel>
              {TAGS.map((tag) => (
                <DropdownMenuItem
                  key={tag}
                  onClick={() => {
                    patch(ids, (c) => ({ tags: c.tags.includes(tag) ? c.tags : [...c.tags, tag] }))
                    toasts.add({ title: `Tagged ${noun}`, description: `Added "${tag}".`, type: "success" })
                  }}
                >
                  {tag}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            patch(ids, { reviewed: true })
            clear()
            toasts.add({ title: `Reviewed ${noun}`, type: "success" })
          }}
        >
          <CheckIcon aria-hidden data-icon="inline-start" />
          Mark reviewed
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            download("conversations.csv", toCsv(picked))
            toasts.add({ title: `Exported ${noun}`, description: "Saved as conversations.csv.", type: "success" })
          }}
        >
          <DownloadIcon aria-hidden data-icon="inline-start" />
          Export
        </Button>
      </>
    )
  }

  return (
    <div data-slot="conversations-explorer" className={cn("relative h-full min-h-0 w-full", className)}>
      <Toaster toastManager={toasts} contained>
        <DashboardShell
          sidebar={
            <DashboardSidebar
              workspaces={sampleWorkspaces}
              sections={CONVERSATION_SECTIONS.map((s) =>
                s.id === "observe" ? { ...s, items: s.items.map((i) => (i.id === "conversations" ? { ...i, count: items.filter((c) => !c.reviewed).length } : i)) } : s
              )}
              active={active}
              onActiveChange={setActive}
              usage={sampleUsage}
              user={sampleUser}
            />
          }
          variant={variant}
          {...props}
        >
          <DashboardShellHeader crumbs={["Acme AI", "Observe", "Conversations"]} />
          <DashboardShellContent>
            <DashboardPageHeader title="Conversations" description="Read what people asked, how the model answered and how they rated it." />
            <StatGrid>
              <StatCard className={ring} label="Conversations" value={shown.length} action={<span className="text-caption text-muted-foreground tabular-nums">of {items.length}</span>} />
              <StatCard className={ring} label="Thumbs up rate" value={upRate} format="percent" action={<span className="text-caption text-muted-foreground tabular-nums">{rated.length} rated</span>} />
              <StatCard className={ring} label="Needs review" value={openCount} />
              <StatCard className={ring} label="Spend" value={shown.reduce((n, c) => n + c.cost, 0)} format="currency" />
            </StatGrid>
            <DashboardPanel title="All conversations" description="Open one to read the transcript and review it">
              <DataTable
                label="Conversations"
                columns={columns(openConversation)}
                data={shown}
                getRowId={(c) => c.id}
                searchable={false}
                toolbar={<FilterBar facets={facets} value={filter} onValueChange={setFilter} searchPlaceholder="Search titles, users and notes" className="flex-1 basis-80" />}
                selectable
                bulkActions={bulk}
                defaultPageSize={10}
                pageSizes={[10, 25, 50]}
                minWidth={860}
                onRowClick={(c) => openConversation(c.id)}
                empty={{ title: "No conversations match", description: "Clear a filter or search for something else." }}
              />
            </DashboardPanel>
            <ConversationsTranscriptSheet
              conversation={open}
              index={index}
              total={queue.length}
              onOpenChange={(next) => !next && setOpenId(null)}
              onMove={move}
              onChange={(id, p) => patch([id], p)}
            />
          </DashboardShellContent>
        </DashboardShell>
      </Toaster>
    </div>
  )
}

export { ConversationsExplorer }
export type { ConversationsExplorerProps }
