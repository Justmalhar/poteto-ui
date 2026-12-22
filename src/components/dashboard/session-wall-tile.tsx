"use client"

import * as React from "react"
import { WifiOffIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { StatusIcon, type Status } from "@/components/ui/status-icon"

type WallStatus = "needs-you" | "running" | "failed" | "idle" | "done"

type WallSession = {
  id: string
  agent: string
  /** The job, such as "Refund order 4471". */
  task: string
  status: WallStatus
  /** What the agent is doing right now. For needs-you, what it is asking. */
  activity: string
  /** When it started, in seconds on the same clock as the wall's `now`. */
  startedAt: number
  /** When it was last heard from, on the same clock. Leave it out when you do not track it. */
  seenAt?: number
  /** The latest lines of output, oldest first. Drawn when there is no `view`. */
  lines?: string[]
  /** A screenshot URL, or a node drawn at 800 by 450. */
  view?: string | React.ReactNode
  /** US dollars so far. */
  cost?: number
}

type WallDensity = "large" | "medium" | "compact"

const WALL_STATUS: Record<WallStatus, { icon: Status; label: string }> = {
  "needs-you": { icon: "waiting", label: "Needs you" },
  failed: { icon: "failed", label: "Failed" },
  running: { icon: "running", label: "Running" },
  idle: { icon: "queued", label: "Idle" },
  done: { icon: "done", label: "Done" },
}

function formatAge(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`
}

// Still on purpose: two hundred turning rings would each run their own animation.
function WallStatusIcon({ status, className }: { status: WallStatus; className?: string }) {
  return <StatusIcon aria-hidden status={WALL_STATUS[status].icon} progress={status === "running" ? 70 : undefined} className={cn("size-3.5", className)} />
}

function WallPreview({ session, stale, rows, className }: { session: WallSession; stale?: boolean; rows: number; className?: string }) {
  const { view, lines = [] } = session
  return (
    <span aria-hidden inert className={cn("@container relative block aspect-video w-full overflow-hidden rounded-sm bg-surface", stale && "opacity-50 grayscale", className)}>
      {typeof view === "string" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={view} alt="" loading="lazy" draggable={false} className="size-full object-cover object-top" />
      ) : view ? (
        // The angle trick turns two lengths into a plain number, so the page scales with the tile without measuring it.
        <span className="block h-[450px] w-[800px] origin-top-left" style={{ transform: "scale(tan(atan2(100cqw, 800px)))" }}>
          {view}
        </span>
      ) : (
        <span className="absolute inset-0 flex flex-col justify-end p-3 font-mono text-meta font-normal text-muted-foreground">
          {lines.slice(-rows).map((line, i, shown) => (
            <span key={i} className={cn("truncate py-0.5", i === shown.length - 1 && "text-foreground")}>
              {line}
            </span>
          ))}
        </span>
      )}
      <span className="absolute inset-0 rounded-[inherit] shadow-ring-inset" />
    </span>
  )
}

const HEIGHT: Record<WallDensity, string> = {
  large: "[contain-intrinsic-size:auto_17rem]",
  medium: "[contain-intrinsic-size:auto_7rem]",
  compact: "[contain-intrinsic-size:auto_3.75rem]",
}

type WallTileProps = {
  session: WallSession
  density: WallDensity
  /** Ages as text, so a tile renders again only when what it shows has changed. */
  age: string
  staleFor: string | null
  tabStop: boolean
  onOpen: (id: string) => void
  onFocusTile: (id: string) => void
}

const WallTile = React.memo(function WallTile({ session, density, age, staleFor, tabStop, onOpen, onFocusTile }: WallTileProps) {
  const { status, agent, task, activity } = session
  const needs = status === "needs-you"
  return (
    <button
      type="button"
      data-session={session.id}
      data-status={status}
      tabIndex={tabStop ? 0 : -1}
      onClick={() => onOpen(session.id)}
      onFocus={() => onFocusTile(session.id)}
      className={cn(
        "flex w-full min-w-0 cursor-pointer flex-col rounded-md text-start outline-none [content-visibility:auto] transition-[background-color] duration-[160ms] focus-visible:shadow-focus motion-reduce:transition-none",
        needs ? "bg-[color-mix(in_srgb,var(--pt-warn)_16%,var(--card))] hover:bg-[color-mix(in_srgb,var(--pt-warn)_22%,var(--card))]" : "bg-wash-faint hover:bg-wash-firm",
        density === "large" ? "gap-2.5 p-2.5" : density === "medium" ? "gap-1 p-3" : "gap-0.5 px-3 py-2.5",
        HEIGHT[density]
      )}
    >
      {density === "large" && <WallPreview session={session} stale={!!staleFor} rows={7} />}
      <span className={cn("flex w-full min-w-0 items-center gap-2 text-ui font-medium", density === "large" && "px-1")}>
        <WallStatusIcon status={status} />
        <span className="sr-only">{WALL_STATUS[status].label},</span>
        <span className="min-w-0 flex-1 truncate">{density === "compact" ? agent : task}</span>
        <span className="shrink-0 text-caption text-ink-3 tabular-nums">{age}</span>
      </span>
      <span className={cn("block w-full truncate text-caption", density === "large" && "-mt-1.5 px-1 pb-0.5", needs ? "font-medium text-foreground" : "font-normal text-ink-3")}>
        {staleFor ? (
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <WifiOffIcon aria-hidden className="size-3 shrink-0" />
            No update for {staleFor}
          </span>
        ) : (
          activity
        )}
      </span>
      {density === "medium" && <span className="block w-full truncate text-caption font-normal text-ink-3">{agent}</span>}
    </button>
  )
})

export { WALL_STATUS, WallPreview, WallStatusIcon, WallTile, formatAge }
export type { WallDensity, WallSession, WallStatus }
