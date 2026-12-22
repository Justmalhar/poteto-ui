"use client"

import * as React from "react"
import { ChevronDownIcon, GitBranchIcon, HistoryIcon, LockIcon, RotateCcwIcon, Undo2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { StatusIcon } from "@/components/ui/status-icon"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { RunCard, RunCardHead, RunRow, count, type RunCardProps } from "@/components/ai/run-card"

type RestoreScope = "both" | "files" | "chat"

type CheckpointChange = { kind: "files" | "chat"; label: string; detail?: string }

type Checkpoint = {
  id: string
  label: string
  /** Already formatted, such as "2:14 PM". */
  time: string
  /** Snapshots do not last for ever. An expired one stays in the list as history. */
  expired?: boolean
  /** Left behind by an earlier restore. It is kept, and can be restored too. */
  abandoned?: boolean
  /** What restoring this point brings back. */
  returns?: CheckpointChange[]
  /** What has already left the workspace and no restore can take back, such as a sent email. */
  stays?: string[]
}

type CheckpointTimelineProps = Omit<RunCardProps, "morph" | "announce" | "children" | "title"> & {
  /** Newest first. */
  checkpoints: Checkpoint[]
  currentId: string
  title?: string
  /** The point being restored right now. */
  restoringId?: string
  /** Set after a restore to say so and offer the way back. */
  restored?: { label: string; scope: RestoreScope }
  onRestore: (id: string, scope: RestoreScope) => void
  onUndoRestore?: () => void
  /** The checkpoint whose preview starts open. */
  defaultOpenId?: string
}

const SCOPES: { value: RestoreScope; label: string }[] = [
  { value: "both", label: "Everything" },
  { value: "files", label: "Files" },
  { value: "chat", label: "Chat" },
]

const SCOPE_IS: Record<RestoreScope, string> = { both: "Files and chat are", files: "Files are", chat: "The chat is" }

function Preview({ point, busy, onCancel, onRestore }: { point: Checkpoint; busy: boolean; onCancel: () => void; onRestore: (scope: RestoreScope) => void }) {
  const [scope, setScope] = React.useState<RestoreScope>("both")
  const returns = (point.returns ?? []).filter((change) => scope === "both" || change.kind === scope)
  return (
    <div className="mr-2 mb-1 ml-8.5 flex min-w-0 flex-col gap-3 rounded-sm bg-wash-faint p-3">
      <ToggleGroup
        aria-label="What to restore"
        value={[scope]}
        onValueChange={(next: string[]) => next[0] && setScope(next[0] as RestoreScope)}
        size="sm"
      >
        {SCOPES.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value}>
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex flex-col gap-1.5">
        <p className="text-caption font-medium text-muted-foreground">Goes back</p>
        {returns.length === 0 && <p className="text-ui font-normal text-muted-foreground">Nothing changed here since this point.</p>}
        <ul className="flex flex-col gap-1 empty:hidden">
          {returns.map((change) => (
            <li key={change.label} className="flex min-w-0 items-start gap-2 text-ui font-normal">
              <RotateCcwIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-ink-3" />
              <span className="min-w-0 flex-1 wrap-break-word">{change.label}</span>
              {change.detail && <span className="shrink-0 text-caption leading-[17px] text-muted-foreground tabular-nums">{change.detail}</span>}
            </li>
          ))}
        </ul>
      </div>
      {point.stays && point.stays.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-caption font-medium text-muted-foreground">Cannot be taken back</p>
          <ul className="flex flex-col gap-1">
            {point.stays.map((item) => (
              <li key={item} className="flex min-w-0 items-start gap-2 text-ui font-normal">
                <LockIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-ink-3" />
                <span className="min-w-0 flex-1 wrap-break-word">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" size="sm" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" loading={busy} onClick={() => onRestore(scope)}>
          Restore
        </Button>
      </div>
    </div>
  )
}

// The line runs from dot to dot, so it stops at the first and last row of the card.
function Rail({ up, down, tall }: { up: boolean; down: boolean; tall?: boolean }) {
  return (
    <>
      {up && <span aria-hidden className={cn("absolute top-0 left-[15.5px] w-px bg-rule", tall ? "h-3" : "h-1.5")} />}
      {down && <span aria-hidden className={cn("absolute bottom-0 left-[15.5px] w-px bg-rule", tall ? "top-8" : "top-6")} />}
    </>
  )
}

type PointProps = {
  point: Checkpoint
  current: boolean
  restoring: boolean
  locked: boolean
  open: boolean
  up: boolean
  down: boolean
  onOpen: (open: boolean) => void
  onRestore: (scope: RestoreScope) => void
}

function Point({ point, current, restoring, locked, open, up, down, onOpen, onRestore }: PointProps) {
  const trigger = React.useRef<HTMLButtonElement>(null)
  const panelId = React.useId()
  return (
    <li
      className="relative"
      aria-current={current ? "step" : undefined}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open || restoring) return
        event.stopPropagation()
        onOpen(false)
        trigger.current?.focus()
      }}
    >
      <Rail up={up} down={down} />
      <RunRow
        className="items-start"
        icon={
          restoring ? (
            <StatusIcon aria-hidden status="running" />
          ) : (
            <span
              aria-hidden
              className={cn(
                "size-2.5 rounded-full",
                current ? "bg-foreground" : point.expired ? "bg-rule" : "shadow-[inset_0_0_0_2px_var(--color-ink-52)]"
              )}
            />
          )
        }
        title={<span className={cn((point.expired || point.abandoned) && "text-muted-foreground")}>{point.label}</span>}
        detail={
          <span className="tabular-nums">
            {point.time}
            {current && ", you are here"}
            {point.expired && ", snapshot expired"}
            {restoring && ", restoring"}
          </span>
        }
        actions={
          !current &&
          !point.expired &&
          (open || !restoring) && (
            <Button
              ref={trigger}
              variant="ghost"
              size="sm"
              disabled={locked && !restoring}
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={`Restore ${point.label}, ${point.time}`}
              onClick={() => onOpen(!open)}
            >
              Restore
              <ChevronDownIcon data-icon="inline-end" aria-hidden className={cn("transition-[rotate] duration-[220ms] ease-out-soft motion-reduce:transition-none", open && "rotate-180")} />
            </Button>
          )
        }
      />
      <Collapsible open={open}>
        <CollapsibleContent id={panelId}>
          <Preview
            point={point}
            busy={restoring}
            onCancel={() => {
              onOpen(false)
              trigger.current?.focus()
            }}
            onRestore={onRestore}
          />
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

type Entry = { type: "point"; point: Checkpoint } | { type: "attempt"; points: Checkpoint[] }

function entriesOf(checkpoints: Checkpoint[]) {
  const entries: Entry[] = []
  for (const point of checkpoints) {
    const last = entries.at(-1)
    if (!point.abandoned) entries.push({ type: "point", point })
    else if (last?.type === "attempt") last.points.push(point)
    else entries.push({ type: "attempt", points: [point] })
  }
  return entries
}

function CheckpointTimeline({
  checkpoints,
  currentId,
  title = "Checkpoints",
  restoringId,
  restored,
  onRestore,
  onUndoRestore,
  defaultOpenId,
  className,
  ...props
}: CheckpointTimelineProps) {
  const [openId, setOpenId] = React.useState<string | null>(defaultOpenId ?? null)
  // The preview belongs to a restorable point. Once that point is current, there is nothing left to preview.
  if (openId === currentId) setOpenId(null)
  const entries = entriesOf(checkpoints)
  const restorable = checkpoints.filter((point) => !point.expired && point.id !== currentId).length

  const pointProps = (point: Checkpoint) => ({
    point,
    current: point.id === currentId,
    restoring: point.id === restoringId,
    locked: restoringId !== undefined,
    open: openId === point.id,
    onOpen: (open: boolean) => setOpenId(open ? point.id : null),
    onRestore: (scope: RestoreScope) => onRestore(point.id, scope),
  })

  return (
    <RunCard
      data-slot="checkpoint-timeline"
      aria-label={title}
      announce={restoringId ? "Restoring" : restored ? `${SCOPE_IS[restored.scope]} back at "${restored.label}"` : ""}
      className={className}
      {...props}
    >
      {restored ? (
        <RunCardHead
          icon={<StatusIcon aria-hidden status="done" />}
          title="Restored to an earlier point"
          detail={`${SCOPE_IS[restored.scope]} back at "${restored.label}". Newer work is kept below.`}
          actions={
            onUndoRestore && (
              <Button variant="secondary" size="sm" onClick={onUndoRestore}>
                <Undo2Icon data-icon="inline-start" aria-hidden />
                Undo
              </Button>
            )
          }
        />
      ) : (
        <RunCardHead icon={<HistoryIcon aria-hidden className="size-4 text-ink-3" />} title={title} meta={restorable > 0 ? `${restorable} to go back to` : undefined} />
      )}
      <ol className="flex flex-col">
        {entries.map((entry, index) => {
          const up = index > 0
          const down = index < entries.length - 1
          if (entry.type === "point") return <Point key={entry.point.id} {...pointProps(entry.point)} up={up} down={down} />
          return (
            <li key={`attempt-${entry.points[0].id}`} className="relative">
              <Rail up={up} down={down} tall />
              <Collapsible defaultOpen={entry.points.some((point) => point.id === defaultOpenId)}>
                <CollapsibleTrigger className="group/attempt flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-sm px-2 text-left hover:bg-wash-faint motion-safe:active:not-data-disabled:scale-100">
                  <GitBranchIcon aria-hidden className="relative size-4 shrink-0 text-ink-3" />
                  <span className="min-w-0 flex-1 truncate text-ui font-medium text-muted-foreground">Earlier attempt, {count(entry.points.length, "checkpoint")} kept</span>
                  <ChevronDownIcon aria-hidden className="mr-2 size-3.5 shrink-0 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft group-data-panel-open/attempt:rotate-180 motion-reduce:transition-none" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <ol className="ml-6.5 flex flex-col">
                    {entry.points.map((point, at) => (
                      <Point key={point.id} {...pointProps(point)} up={at > 0} down={at < entry.points.length - 1} />
                    ))}
                  </ol>
                </CollapsibleContent>
              </Collapsible>
            </li>
          )
        })}
      </ol>
    </RunCard>
  )
}

export { CheckpointTimeline }
export type { CheckpointTimelineProps, Checkpoint, CheckpointChange, RestoreScope }
