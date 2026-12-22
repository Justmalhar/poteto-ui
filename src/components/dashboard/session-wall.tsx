"use client"

import * as React from "react"
import { ArrowUpIcon, BotIcon, CircleDotIcon, PauseIcon, PlayIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { EMPTY_FILTER, FilterBar, countBy, type FilterFacet, type FilterValue } from "@/components/dashboard/filter-bar"
import { WallSheet } from "@/components/dashboard/session-wall-sheet"
import { WALL_STATUS, WallStatusIcon, WallTile, formatAge, type WallDensity, type WallSession, type WallStatus } from "@/components/dashboard/session-wall-tile"

const RANK: WallStatus[] = ["needs-you", "failed", "running", "idle", "done"]
const COLUMNS: Record<WallDensity, string> = {
  large: "gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))]",
  medium: "gap-2 grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))]",
  compact: "gap-1.5 grid-cols-[repeat(auto-fill,minmax(min(100%,10.5rem),1fr))]",
}

const needsYou = (s: WallSession) => s.status === "needs-you"

/** Places are given out once and kept, so a tile never moves under the reader. Only `arrange` gives new ones. */
type Places = { order: string[]; front: ReadonlySet<string>; density: WallDensity }

function arrange(sessions: WallSession[]): Places {
  return {
    order: sessions.toSorted((a, b) => RANK.indexOf(a.status) - RANK.indexOf(b.status)).map((s) => s.id),
    front: new Set(sessions.filter(needsYou).map((s) => s.id)),
    density: sessions.length <= 9 ? "large" : sessions.length <= 48 ? "medium" : "compact",
  }
}

/** Sessions in their places. One that joined since the last arrangement goes to the end. */
function inPlace(sessions: WallSession[], order: string[]) {
  const byId = new Map(sessions.map((s) => [s.id, s]))
  const placed = order.flatMap((id) => byId.get(id) ?? [])
  const known = new Set(order)
  return [...placed, ...sessions.filter((s) => !known.has(s.id))]
}

type SessionWallProps = Omit<DashboardPanelProps, "title" | "children"> & {
  sessions: WallSession[]
  /** The current time in seconds, on the same clock as `startedAt`. The wall has no timer of its own. */
  now: number
  title?: React.ReactNode
  /** Tile size. Chosen from the number of sessions when left out. */
  density?: WallDensity
  /** Seconds without news before a running tile says so. */
  staleAfter?: number
  defaultPaused?: boolean
  /** The answer to a session that needs a person. Adds Approve and Decline to its sheet. */
  onRespond?: (id: string, answer: "approve" | "decline") => void
  /** Adds a button to the sheet that opens the session in full. */
  onOpenSession?: (id: string) => void
}

function SessionWall({ sessions, now, title = "Sessions", density: fixedDensity, staleAfter = 60, defaultPaused = false, onRespond, onOpenSession, state, description, action, className, ...props }: SessionWallProps) {
  const layer = React.useRef<HTMLDivElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const [places, setPlaces] = React.useState(() => arrange(sessions))
  const [held, setHeld] = React.useState(defaultPaused ? { sessions, now } : null)
  const [filter, setFilter] = React.useState<FilterValue>(EMPTY_FILTER)
  const [sheet, setSheet] = React.useState<{ id: string; open: boolean } | null>(null)
  const [focused, setFocused] = React.useState<string | null>(null)

  const shown = held ?? { sessions, now }
  const density = fixedDensity ?? places.density
  const all = React.useMemo(() => inPlace(shown.sessions, places.order), [shown.sessions, places.order])
  const query = filter.query.trim().toLowerCase()
  const statuses = filter.facets.status ?? []
  const agents = filter.facets.agent ?? []
  const visible = all.filter(
    (s) => (!statuses.length || statuses.includes(s.status)) && (!agents.length || agents.includes(s.agent)) && (!query || `${s.agent} ${s.task} ${s.activity}`.toLowerCase().includes(query))
  )

  // Counted from the live sessions, so a paused or filtered wall still says who is waiting.
  const needing = sessions.filter(needsYou)
  const waiting = needing.filter((s) => !places.front.has(s.id))
  const changed = held ? sessions.filter((s) => !held.sessions.includes(s)).length : 0

  const bringForward = () => {
    const next = arrange(sessions)
    setPlaces(next)
    setFilter(EMPTY_FILTER)
    if (held) setHeld({ sessions, now })
    setFocused(next.order[0])
    // The button goes away, so the focus moves to the first tile, once it is there.
    requestAnimationFrame(() => {
      scroller.current?.scrollTo({ top: 0 })
      scroller.current?.querySelector<HTMLElement>("[data-session]")?.focus({ preventScroll: true })
    })
  }

  const facets = React.useMemo<FilterFacet[]>(() => {
    const byStatus = countBy(shown.sessions, (s) => s.status)
    const byAgent = countBy(shown.sessions, (s) => s.agent)
    return [
      { id: "status", label: "Status", icon: CircleDotIcon, options: RANK.filter((s) => byStatus[s]).map((s) => ({ value: s, label: WALL_STATUS[s].label, count: byStatus[s], icon: <WallStatusIcon status={s} /> })) },
      { id: "agent", label: "Agent", icon: BotIcon, options: Object.keys(byAgent).sort().map((name) => ({ value: name, label: name, count: byAgent[name] })) },
    ]
  }, [shown.sessions])

  const open = React.useCallback((id: string) => setSheet({ id, open: true }), [])
  const opened = sessions.find((s) => s.id === sheet?.id)
  const tabStop = visible.some((s) => s.id === focused) ? focused : visible[0]?.id

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const tiles = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-session]")]
    const at = tiles.indexOf(event.target as HTMLElement)
    if (at < 0) return
    const top = tiles[0].getBoundingClientRect().top
    const second = tiles.findIndex((tile) => tile.getBoundingClientRect().top > top + 1)
    const columns = second < 0 ? tiles.length : second
    const moves: Record<string, number> = { ArrowRight: at + 1, ArrowLeft: at - 1, ArrowDown: at + columns, ArrowUp: at - columns, Home: 0, End: tiles.length - 1 }
    const to = moves[event.key]
    if (to === undefined) return
    event.preventDefault()
    tiles[to]?.focus()
  }

  return (
    <DashboardPanel
      title={title}
      description={description ?? (held ? `Paused, ${changed === 0 ? "nothing" : changed} changed since` : `${sessions.length} sessions, ${needing.length === 0 ? "none need you" : needing.length === 1 ? "1 needs you" : `${needing.length} need you`}`)}
      state={state}
      action={
        <>
          {!state && waiting.length > 0 && (
            <Button size="sm" onClick={bringForward} className="animate-in fade-in zoom-in-95 duration-[220ms] motion-reduce:animate-none">
              <ArrowUpIcon aria-hidden data-icon="inline-start" />
              <span className="tabular-nums">
                {waiting.length} {waiting.length === 1 ? "needs" : "need"} you
              </span>
            </Button>
          )}
          {!state && (
            <Button variant="secondary" size="sm" aria-label={held ? "Resume updates" : "Pause updates"} onClick={() => setHeld(held ? null : { sessions, now })}>
              {held ? <PlayIcon aria-hidden className="fill-current" /> : <PauseIcon aria-hidden className="fill-current" />}
              <span className="hidden @md/panel:inline">{held ? "Resume" : "Pause"}</span>
            </Button>
          )}
          {action}
        </>
      }
      className={cn("relative w-full", className)}
      {...props}
    >
      <p role="status" className="sr-only">
        {waiting.length > 0 ? `${waiting.length} more ${waiting.length === 1 ? "session needs" : "sessions need"} you` : ""}
      </p>
      <FilterBar facets={facets} value={filter} onValueChange={setFilter} searchPlaceholder="Search sessions" />
      <div ref={scroller} data-slot="session-wall" role="group" aria-label="Sessions. Use the arrow keys to move." onKeyDown={onKeyDown} className="-m-1 max-h-[36rem] min-h-96 overflow-y-auto overscroll-contain rounded-md p-1">
        <div className={cn("grid", COLUMNS[density])}>
          {visible.map((session) => {
            const quiet = session.status === "running" && session.seenAt !== undefined ? shown.now - session.seenAt : 0
            return (
              <WallTile
                key={session.id}
                session={session}
                density={density}
                age={formatAge(shown.now - session.startedAt)}
                staleFor={quiet >= staleAfter ? formatAge(quiet) : null}
                tabStop={session.id === tabStop}
                onOpen={open}
                onFocusTile={setFocused}
              />
            )
          })}
        </div>
        {visible.length === 0 && (
          <Empty className="bg-transparent">
            <EmptyHeader>
              <EmptyTitle className="text-label">{sessions.length === 0 ? "No sessions are running" : "No sessions match"}</EmptyTitle>
              <EmptyDescription>{sessions.length === 0 ? "A session appears here as soon as an agent starts." : "Try another status or agent."}</EmptyDescription>
            </EmptyHeader>
            {sessions.length > 0 && (
              <EmptyContent>
                <Button variant="secondary" size="sm" onClick={() => setFilter(EMPTY_FILTER)}>
                  Show all sessions
                </Button>
              </EmptyContent>
            )}
          </Empty>
        )}
      </div>
      {/* The sheet covers the panel, not the page. The layer is gone while it is empty, so it never blocks the tiles. */}
      <div ref={layer} className="absolute inset-0 overflow-hidden rounded-[inherit] empty:hidden">
        <WallSheet
          open={!!sheet?.open}
          session={opened}
          age={opened ? formatAge(now - opened.startedAt) : ""}
          next={needing.find((s) => s.id !== sheet?.id)}
          container={layer}
          tiles={scroller}
          onOpenChange={(next) => setSheet((current) => current && { ...current, open: next })}
          onNext={open}
          onRespond={onRespond}
          onOpenSession={onOpenSession}
        />
      </div>
    </DashboardPanel>
  )
}

export { SessionWall }
export type { SessionWallProps, WallDensity, WallSession, WallStatus }
