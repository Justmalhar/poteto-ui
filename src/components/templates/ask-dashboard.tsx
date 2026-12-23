"use client"

import * as React from "react"
import { ChartNoAxesCombinedIcon, LayoutDashboardIcon, RefreshCwIcon, SquarePenIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Composer } from "@/components/ai/composer"
import { ConnectionStatus } from "@/components/ai/connection-status"
import { EmptyState } from "@/components/ai/empty-state"
import { Thread, ThreadItem } from "@/components/ai/thread"
import { AskBoard, titleOf, type AskTileActions } from "@/components/templates/ask-dashboard-board"
import type { AskTile, AskTurn } from "@/components/templates/ask-dashboard-data"
import { AskTurnView, type AskTurnActions } from "@/components/templates/ask-dashboard-turn"

type Pane = "ask" | "board"

type AskDashboardProps = Omit<React.ComponentProps<"div">, "children"> &
  AskTurnActions &
  AskTileActions & {
    /** The dashboard's name. */
    title: string
    /** Where the numbers come from and how fresh they are, such as "Harbor warehouse, synced 09:12". */
    source: string
    turns: AskTurn[]
    tiles: AskTile[]
    /** Questions to start from while nothing has been asked. */
    suggestions?: string[]
    /** The saved dashboard is still on its way. */
    loading?: boolean
    offline?: boolean
    /** Which half shows first when there is only room for one. */
    defaultPane?: Pane
    onAsk?: (question: string) => void
    onStop?: () => void
    onNewQuestion?: () => void
    /** Order, width, removal and undo. Store the list and pass it back. */
    onTilesChange?: (tiles: AskTile[]) => void
    onRetryConnection?: () => void
  }

function AskDashboard({
  title,
  source,
  turns,
  tiles,
  suggestions = [],
  loading = false,
  offline = false,
  defaultPane = "ask",
  onAsk,
  onStop,
  onNewQuestion,
  onTilesChange,
  onRetryConnection,
  onRefresh,
  onRunQuery,
  onCorrect,
  onFix,
  onKindChange,
  onPin,
  className,
  ...props
}: AskDashboardProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const boardRef = React.useRef<HTMLDivElement>(null)
  const boardTitle = React.useRef<HTMLHeadingElement>(null)
  const latest = React.useRef(tiles)
  const [toasts] = React.useState(createToastManager)
  const [pane, setPane] = React.useState<Pane>(defaultPane)
  const [draft, setDraft] = React.useState("")

  const busy = turns.some((turn) => turn.status === "writing" || turn.status === "running")
  const refreshing = tiles.some((tile) => tile.status === "refreshing")
  const empty = turns.length === 0

  // The undo in a toast can run after more tiles have come or gone, so it works on the list as it is then.
  React.useEffect(() => {
    latest.current = tiles
  }, [tiles])

  const showEnd = React.useCallback(() => {
    requestAnimationFrame(() => {
      const box = boardRef.current
      box?.scrollTo({ top: box.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
    })
  }, [])

  const seen = React.useRef(tiles.length)
  React.useEffect(() => {
    if (tiles.length > seen.current && turns.some((turn) => turn.pin)) showEnd()
    seen.current = tiles.length
  }, [tiles.length, turns, showEnd])

  const ask = (text: string) => {
    setDraft("")
    onAsk?.(text)
  }

  const askAbout = (tile: AskTile) => {
    setPane("ask")
    setDraft(`About "${titleOf(tile)}": `)
    requestAnimationFrame(() => {
      const field = rootRef.current?.querySelector<HTMLTextAreaElement>("[data-slot=composer-input]")
      field?.focus({ preventScroll: true })
      field?.setSelectionRange(field.value.length, field.value.length)
    })
  }

  const remove = (tile: AskTile, index: number) => {
    onTilesChange?.(tiles.filter((entry) => entry.id !== tile.id))
    boardTitle.current?.focus({ preventScroll: true })
    const id = toasts.add({
      title: "Removed from the dashboard",
      description: titleOf(tile),
      actionProps: {
        children: "Undo",
        onClick: () => {
          const next = latest.current.filter((entry) => entry.id !== tile.id)
          next.splice(index, 0, tile)
          onTilesChange?.(next)
          toasts.close(id)
        },
      },
    })
  }

  const composer = (
    <Composer
      value={draft}
      onValueChange={setDraft}
      status={busy ? "streaming" : "idle"}
      onSubmit={ask}
      onStop={onStop}
      disabled={!onAsk || offline}
      placeholder={empty ? "Ask about your data" : "Ask a follow-up"}
    />
  )

  return (
    <div ref={rootRef} data-slot="ask-dashboard" data-pane={pane} className={cn("@container relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-background", className)} {...props}>
      <Toaster toastManager={toasts} contained className="@4xl:right-3 @4xl:left-auto @4xl:mx-0 @4xl:w-full">
        <div className="flex shrink-0 justify-center px-3 pt-3 pb-1 @4xl:hidden">
          <ToggleGroup aria-label="View" value={[pane]} onValueChange={(value: string[]) => value[0] && setPane(value[0] as Pane)}>
            <ToggleGroupItem value="ask">Ask</ToggleGroupItem>
            <ToggleGroupItem value="board">
              Dashboard
              {tiles.length > 0 && <span className="text-muted-foreground tabular-nums">{tiles.length}</span>}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div className="flex min-h-0 flex-1">
          <section aria-label="Ask" className={cn("min-h-0 w-full shrink-0 flex-col @4xl:flex @4xl:w-[432px]", pane === "ask" ? "flex" : "hidden")}>
            <header className="flex min-h-14 shrink-0 items-center gap-3 px-4 py-2">
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-label font-medium">Ask your data</h2>
                <p className="truncate text-caption font-medium text-muted-foreground">{source}</p>
              </div>
              {!empty && onNewQuestion && (
                <Button variant="secondary" size="sm" onClick={onNewQuestion}>
                  <SquarePenIcon aria-hidden data-icon="inline-start" />
                  New
                </Button>
              )}
            </header>
            {empty ? (
              <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto pb-10">
                <EmptyState
                  artwork={<ChartNoAxesCombinedIcon className="size-9 text-chart-1" strokeWidth={1.65} />}
                  greeting="What do you want to know?"
                  description="You get a chart or a table with the query behind it. Pin the ones you want to keep."
                  suggestions={suggestions}
                  onSubmit={ask}
                  composer={composer}
                />
              </div>
            ) : (
              <Thread
                streaming={busy}
                defaultScrollPosition="last-anchor"
                className="min-h-0 flex-1"
                contentClassName="gap-6 pt-3"
                footer={composer}
              >
                {turns.map((turn, i) => (
                  <ThreadItem key={turn.id} scrollAnchor>
                    <AskTurnView
                      turn={turn}
                      last={i === turns.length - 1}
                      onAsk={offline ? undefined : onAsk && ask}
                      onShowPinned={() => {
                        setPane("board")
                        showEnd()
                      }}
                      onRunQuery={onRunQuery}
                      onCorrect={onCorrect}
                      onFix={onFix}
                      onKindChange={onKindChange}
                      onPin={onPin}
                    />
                  </ThreadItem>
                ))}
              </Thread>
            )}
          </section>

          <section aria-label="Dashboard" className={cn("min-h-0 min-w-0 flex-1 flex-col bg-stage @4xl:flex", pane === "board" ? "flex" : "hidden")}>
            <header className="flex min-h-14 shrink-0 items-center gap-3 px-4 py-2 @4xl:px-5">
              <div className="min-w-0 flex-1">
                <h1 ref={boardTitle} tabIndex={-1} className="truncate text-label font-medium outline-none">
                  {title}
                </h1>
                <p className="truncate text-caption font-medium text-muted-foreground tabular-nums">{loading ? "Loading" : tiles.length === 0 ? "Answers you pin land here" : `${tiles.length} pinned ${tiles.length === 1 ? "answer" : "answers"}`}</p>
              </div>
              {tiles.length > 0 && onRefresh && (
                <Button variant="outline" size="sm" focusableWhenDisabled disabled={offline} loading={refreshing} onClick={() => onRefresh(tiles.map((tile) => tile.id))}>
                  <RefreshCwIcon aria-hidden data-icon="inline-start" />
                  Refresh all
                </Button>
              )}
            </header>
            <div ref={boardRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pt-1 pb-4 @4xl:px-4">
              {offline && <ConnectionStatus state={{ type: "offline" }} draftSaved={draft.length > 0} onRetry={onRetryConnection} stroke={false} className="shrink-0" />}
              {loading ? (
                <div role="status" aria-label="Loading the dashboard" className="@container/board">
                  <div className="grid grid-cols-1 gap-3 @xl/board:grid-cols-2">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="flex h-80 flex-col gap-4 rounded-lg bg-card p-4">
                        <Skeleton className="h-4 w-36 max-w-full rounded-full" />
                        <Skeleton className="h-3.5 w-3/4 rounded-full" />
                        <Skeleton className="w-full flex-1" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : tiles.length > 0 ? (
                <AskBoard tiles={tiles} offline={offline} onTilesChange={onTilesChange} onRemove={onTilesChange && remove} onAskAbout={askAbout} onRefresh={onRefresh} onRunQuery={onRunQuery} onCorrect={onCorrect} />
              ) : (
                <Empty className="bg-transparent">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <LayoutDashboardIcon aria-hidden />
                    </EmptyMedia>
                    <EmptyTitle>Nothing pinned yet</EmptyTitle>
                    <EmptyDescription>Ask a question, then pin the answer. It keeps its place here and you can refresh it any time.</EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent className="@4xl:hidden">
                    <Button size="sm" onClick={() => setPane("ask")}>
                      Ask a question
                    </Button>
                  </EmptyContent>
                </Empty>
              )}
            </div>
          </section>
        </div>
      </Toaster>
    </div>
  )
}

export { AskDashboard }
export type { AskDashboardProps }
