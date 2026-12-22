"use client"

import * as React from "react"
import { ChevronDownIcon, EyeIcon, LockIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { RunCard, RunCardHead, RunConfirm, RunRow, count, type RunCardProps } from "@/components/ai/run-card"

type EffectState =
  /** Can be undone. until is the deadline, already formatted, such as "5:40 PM". */
  | { type: "undoable"; until?: string }
  | { type: "undoing" }
  | { type: "undone" }
  | { type: "undo-failed"; reason: string }
  /** The deadline has passed. */
  | { type: "expired"; at?: string }
  | { type: "permanent"; reason?: string }
  /** The run meant to do this and could not. */
  | { type: "not-done"; reason: string }

type RunEffect = {
  id: string
  /** The app or place that was changed. Effects group by it. */
  app: string
  label: string
  state: EffectState
}

type RunRead = { app: string; label: string }

type RunReceiptProps = Omit<RunCardProps, "morph" | "announce" | "children"> & {
  effects: RunEffect[]
  /** What the run only looked at. Folded, because it changed nothing. */
  reads?: RunRead[]
  onUndo: (id: string) => void
  /** Gets the ids that can still be undone. Without it, onUndo runs once for each. */
  onUndoAll?: (ids: string[]) => void
  /** Try something again that was not done. */
  onRetry?: (id: string) => void
  /** Icons by app name. */
  icons?: Record<string, React.ReactNode>
}

// Changes that are locked in get a lock instead of a status.
const STATUS: Record<Exclude<EffectState["type"], "expired" | "permanent">, Status> = {
  undoable: "done",
  undoing: "running",
  undone: "cancelled",
  "undo-failed": "warning",
  "not-done": "failed",
}

const canUndo = (effect: RunEffect) => effect.state.type === "undoable" || effect.state.type === "undo-failed"

function detailOf(state: EffectState) {
  switch (state.type) {
    case "undoable":
      return state.until ? `Undo until ${state.until}` : "Undo at any time"
    case "undoing":
      return "Undoing"
    case "undone":
      return "Undone"
    case "undo-failed":
      return `Still in place. ${state.reason}`
    case "expired":
      return state.at ? `Undo ended at ${state.at}` : "Undo has ended"
    case "permanent":
      return state.reason ?? "Cannot be undone"
    case "not-done":
      return `Not done. ${state.reason}`
  }
}

function EffectRow({ effect, onUndo, onRetry }: { effect: RunEffect; onUndo: () => void; onRetry?: () => void }) {
  const { type } = effect.state
  return (
    <RunRow
      icon={type === "expired" || type === "permanent" ? <LockIcon aria-hidden className="size-4 text-ink-3" /> : <StatusIcon aria-hidden status={STATUS[type]} />}
      title={<span className={type === "undone" ? "text-muted-foreground" : undefined}>{effect.label}</span>}
      detail={<span className="tabular-nums">{detailOf(effect.state)}</span>}
      actions={
        canUndo(effect) ? (
          <Button variant={type === "undo-failed" ? "secondary" : "ghost"} size="sm" aria-label={`${type === "undo-failed" ? "Try to undo again" : "Undo"}: ${effect.label}`} onClick={onUndo}>
            {type === "undo-failed" ? "Try again" : "Undo"}
          </Button>
        ) : type === "not-done" && onRetry ? (
          <Button variant="secondary" size="sm" aria-label={`Retry: ${effect.label}`} onClick={onRetry}>
            Retry
          </Button>
        ) : undefined
      }
    />
  )
}

function headOf(effects: RunEffect[]) {
  const missed = effects.filter((effect) => effect.state.type === "not-done").length
  const undone = effects.filter((effect) => effect.state.type === "undone").length
  const made = effects.length - missed
  const apps = new Set(effects.filter((effect) => effect.state.type !== "not-done").map((effect) => effect.app)).size
  if (effects.length === 0) return { status: "done", title: "Nothing was changed", detail: "This run only read things." } as const
  if (made > 0 && undone === made) return { status: "cancelled", title: "Every change was undone", detail: missed ? `${count(missed, "change")} never happened.` : undefined } as const
  return {
    status: missed ? "warning" : "done",
    title: `${count(made, "change")} in ${count(apps, "app")}`,
    detail: [missed && `${missed} not done`, undone && `${undone} undone`].filter(Boolean).join(", ") || undefined,
  } as const
}

function RunReceipt({ effects, reads = [], onUndo, onUndoAll, onRetry, icons = {}, className, ...props }: RunReceiptProps) {
  const head = headOf(effects)
  const undoable = effects.filter(canUndo)
  const fixed = effects.filter((effect) => effect.state.type === "permanent" || effect.state.type === "expired").length
  const apps = [...new Set(effects.map((effect) => effect.app))]
  const readApps = new Set(reads.map((read) => read.app)).size
  const failed = effects.filter((effect) => effect.state.type === "undo-failed")
  const undone = effects.findLast((effect) => effect.state.type === "undone")

  return (
    <RunCard
      data-slot="run-receipt"
      aria-label="What this run changed"
      announce={failed.length > 0 ? `Could not undo ${failed[failed.length - 1].label}` : undone ? `Undone: ${undone.label}` : ""}
      className={className}
      {...props}
    >
      <RunCardHead icon={<StatusIcon aria-hidden status={head.status} />} title={head.title} detail={head.detail} />
      {apps.map((app) => (
        <section key={app} aria-label={app} className="pt-1">
          <h3 className="flex items-center gap-2.5 px-2 py-1.5 text-caption font-medium text-muted-foreground [&_svg]:size-4">
            {icons[app] && <span aria-hidden className="flex w-4 shrink-0 justify-center text-ink-3">{icons[app]}</span>}
            {app}
          </h3>
          <ul className="flex flex-col">
            {effects
              .filter((effect) => effect.app === app)
              .map((effect) => (
                <li key={effect.id}>
                  <EffectRow effect={effect} onUndo={() => onUndo(effect.id)} onRetry={onRetry && (() => onRetry(effect.id))} />
                </li>
              ))}
          </ul>
        </section>
      ))}
      {reads.length > 0 && (
        <Collapsible className="pt-1">
          <CollapsibleTrigger className="group/reads flex min-h-11 w-full min-w-0 items-center gap-2.5 px-2 text-left hover:bg-wash-faint motion-safe:active:not-data-disabled:scale-100">
            <EyeIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
            <span className="min-w-0 flex-1 truncate text-ui font-medium text-muted-foreground">
              Only read {count(reads.length, "thing")} in {count(readApps, "app")}
            </span>
            <ChevronDownIcon aria-hidden className="mr-2 size-3.5 shrink-0 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft group-data-panel-open/reads:rotate-180 motion-reduce:transition-none" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="flex flex-col gap-1.5 pt-1 pr-2 pb-2 pl-8.5">
              {reads.map((read) => (
                <li key={`${read.app}-${read.label}`} className="flex min-w-0 justify-between gap-3 text-caption">
                  <span className="min-w-0 wrap-break-word">{read.label}</span>
                  <span className="shrink-0 text-muted-foreground">{read.app}</span>
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      )}
      {undoable.length > 1 && (
        <RunConfirm
          label={`Undo all ${undoable.length}`}
          variant="secondary"
          note={`${undoable.length} can be undone${fixed > 0 ? `, ${fixed} cannot` : ""}`}
          question={`Undo ${count(undoable.length, "change")}?${fixed > 0 ? ` ${fixed} will stay, because ${fixed === 1 ? "it" : "they"} cannot be undone.` : ""}`}
          keepLabel="Keep them"
          confirmLabel="Undo all"
          onConfirm={() => {
            const ids = undoable.map((effect) => effect.id)
            if (onUndoAll) onUndoAll(ids)
            else ids.forEach(onUndo)
          }}
        />
      )}
    </RunCard>
  )
}

export { RunReceipt }
export type { RunReceiptProps, RunEffect, EffectState, RunRead }
