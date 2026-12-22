"use client"

import * as React from "react"
import { ChevronDownIcon, EqualIcon, EqualNotIcon, SplitIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { StatusIcon } from "@/components/ui/status-icon"
import { diffWords } from "@/components/ai/inline-diff"
import { formatDuration } from "@/components/ai/tool-call"
import type { CompareRow, CompareRun, CompareStep } from "@/components/dashboard/run-compare-align"

type Side = "a" | "b"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 3, maximumFractionDigits: 3 })
const COLUMNS = "@2xl/panel:grid-cols-[minmax(0,1fr)_1.25rem_minmax(0,1fr)] @2xl/panel:gap-3"

function RunLetter({ side, className }: { side: Side; className?: string }) {
  return (
    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full text-meta font-medium", side === "a" ? "bg-wash-on text-foreground" : "bg-foreground text-background", className)}>
      {side.toUpperCase()}
    </span>
  )
}

/** The input of one side, with the words the other side does not have marked. */
function MarkedInput({ side, a, b }: { side: Side; a: string; b: string }) {
  const Mark = side === "a" ? "del" : "ins"
  return diffWords(a, b).map((part, i) => {
    if (part.type === "same") return <React.Fragment key={i}>{part.text}</React.Fragment>
    const text = side === "a" ? part.removed : part.added
    return text.trim() ? (
      <Mark key={i} className="rounded-dot bg-foreground/12 px-0.5 font-medium no-underline box-decoration-clone">
        {text.trim()}
      </Mark>
    ) : (
      " "
    )
  })
}

const CODE = "rounded-sm bg-card px-3 py-2 font-mono text-caption font-normal whitespace-pre-wrap wrap-anywhere shadow-ring-inset"

function StepDetail({ side, row }: { side: Side; row: CompareRow }) {
  const step = row[side]
  if (!step) return <span className="hidden @2xl/panel:block" />
  const marked = row.type === "changed" && row.a?.input && row.b?.input && row.a.input !== row.b.input
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="flex items-center gap-2 text-caption font-medium text-muted-foreground tabular-nums">
        <RunLetter side={side} className="@2xl/panel:hidden" />
        {[step.tokens ? `${step.tokens.toLocaleString("en-US")} tokens` : null, step.cost ? usd.format(step.cost) : null].filter(Boolean).join(", ") || (step.status === "running" ? "Still running" : "No model use")}
      </p>
      {step.input && <pre className={CODE}>{marked ? <MarkedInput side={side} a={row.a!.input!} b={row.b!.input!} /> : step.input}</pre>}
      {step.output && (
        <pre className={cn(CODE, step.status === "failed" && "bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] shadow-none")}>{step.output}</pre>
      )}
    </div>
  )
}

function StepCell({ side, step, missing }: { side: Side; step?: CompareStep; missing: string }) {
  return (
    <span className="flex min-h-6 min-w-0 items-center gap-2">
      <RunLetter side={side} className="@2xl/panel:hidden" />
      {step ? (
        <>
          <span className="max-w-3/5 shrink-0 truncate">{step.name}</span>
          <span className="min-w-0 flex-1 truncate font-mono text-caption font-normal text-muted-foreground">{step.input?.split("\n")[0]}</span>
          {step.status === "failed" && (
            <span className="flex shrink-0 items-center gap-1 text-caption text-destructive-ink">
              <StatusIcon aria-hidden status="failed" className="size-3.5" />
              Failed
            </span>
          )}
          {step.status === "running" && <StatusIcon status="running" className="size-3.5" />}
          <span className="shrink-0 text-caption text-ink-3 tabular-nums">{formatDuration(step.duration)}</span>
        </>
      ) : (
        <span className="truncate text-caption text-ink-3">{missing}</span>
      )}
    </span>
  )
}

const AHEAD = "Not there yet"

type StepRowProps = { row: CompareRow; missing: Record<Side, string>; defaultOpen?: boolean }

function StepRow({ row, missing, defaultOpen }: StepRowProps) {
  const same = row.type === "same"
  // The running side has not come this far, so the row is neither equal nor different.
  const ahead = (!row.a && missing.a === AHEAD) || (!row.b && missing.b === AHEAD)
  const Icon = same ? EqualIcon : EqualNotIcon
  return (
    <Collapsible defaultOpen={defaultOpen} className={cn("rounded-md", same || ahead ? "bg-transparent" : "bg-wash")}>
      <CollapsibleTrigger className={cn("group/row grid min-h-10 w-full cursor-pointer grid-cols-[minmax(0,1fr)] items-center gap-1 rounded-md px-3 py-2 text-start text-ui font-medium motion-safe:active:not-data-disabled:scale-100 hover:bg-wash", COLUMNS)}>
        <StepCell side="a" step={row.a} missing={missing.a} />
        <span className="hidden place-items-center text-ink-3 @2xl/panel:grid">
          <Icon aria-hidden className={cn("size-4 transition-opacity duration-[160ms] group-hover/row:opacity-0 group-aria-expanded/row:opacity-0 motion-reduce:transition-none [grid-area:1/1]", ahead && "opacity-0")} />
          <ChevronDownIcon aria-hidden className="size-4 opacity-0 transition-[opacity,rotate] duration-[220ms] ease-out-soft [grid-area:1/1] group-hover/row:opacity-100 group-aria-expanded/row:rotate-180 group-aria-expanded/row:opacity-100 motion-reduce:transition-none" />
          <span className="sr-only">{ahead ? "" : same ? "same as" : row.type === "changed" ? "changed to" : "in place of"}</span>
        </span>
        <StepCell side="b" step={row.b} missing={missing.b} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-3 px-3 pt-1 pb-3", COLUMNS)}>
          <StepDetail side="a" row={row} />
          <span className="hidden @2xl/panel:block" />
          <StepDetail side="b" row={row} />
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

const sum = (rows: CompareRow[], side: Side) => rows.reduce((total, row) => total + (row[side]?.duration ?? 0), 0)

function SameSteps({ rows, missing }: { rows: CompareRow[]; missing: StepRowProps["missing"] }) {
  return (
    <Collapsible>
      <CollapsibleTrigger className={cn("group/same grid min-h-10 w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md px-3 text-start text-ui font-medium motion-safe:active:not-data-disabled:scale-100 hover:bg-wash", COLUMNS)}>
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate">{rows.length} same steps</span>
          <span className="hidden min-w-0 flex-1 truncate font-mono text-caption font-normal text-muted-foreground @2xl/panel:block">{rows.map((r) => r.a!.name).join(", ")}</span>
          <span className="shrink-0 text-caption text-ink-3 tabular-nums">
            <span className="sr-only">Run A </span>
            {formatDuration(sum(rows, "a"))}
            <span className="@2xl/panel:hidden"> and {formatDuration(sum(rows, "b"))}</span>
          </span>
        </span>
        <ChevronDownIcon aria-hidden className="mx-auto size-4 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft group-aria-expanded/same:rotate-180 motion-reduce:transition-none" />
        <span className="hidden text-end text-caption text-ink-3 tabular-nums @2xl/panel:block">
          <span className="sr-only">Run B </span>
          {formatDuration(sum(rows, "b"))}
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col gap-1">
          {rows.map((row) => (
            <StepRow key={row.a!.id} row={row} missing={missing} />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

/** Says in words what happened at the first difference. */
function partingReason(row: CompareRow, a: CompareRun, b: CompareRun, ended: Record<Side, boolean>) {
  if (row.type === "changed" && row.a && row.b) {
    if (row.a.input !== row.b.input) return `Both ran ${row.a.name}, with different input.`
    const [won, lost] = row.a.status === "failed" ? [b, a] : [a, b]
    return `Both ran ${row.a.name}. It worked in ${won.label} and failed in ${lost.label}.`
  }
  if (row.a && row.b) return `${a.label} ran ${row.a.name}. ${b.label} ran ${row.b.name}.`
  const [ran, other, step, stopped] = row.a ? [a, b, row.a, ended.b] : [b, a, row.b!, ended.a]
  return `${ran.label} ran ${step.name}. ${other.label} ${stopped ? "had already ended" : "did not"}.`
}

type CompareStepsProps = { a: CompareRun; b: CompareRun; rows: CompareRow[]; parting: number }

function CompareSteps({ a, b, rows, parting }: CompareStepsProps) {
  const last = { a: rows.findLastIndex((r) => r.a), b: rows.findLastIndex((r) => r.b) }
  const missingAt = (i: number, side: Side) => {
    if (i < last[side]) return "No such step"
    const run = side === "a" ? a : b
    return run.status === "running" ? AHEAD : run.status === "failed" ? "Stopped before this" : "Already finished"
  }

  const blocks: { from: number; rows: CompareRow[] }[] = []
  rows.forEach((row, i) => {
    const block = blocks.at(-1)
    if (block && row.type === "same" && block.rows[0].type === "same") block.rows.push(row)
    else blocks.push({ from: i, rows: [row] })
  })

  return (
    <div className="flex min-w-0 flex-col gap-1">
      {blocks.map(({ from, rows: group }) => {
        const missing = { a: missingAt(from, "a"), b: missingAt(from, "b") }
        // Keyed by its steps, so a live run adds rows without closing the open ones.
        const key = `${group[0].a?.id ?? ""}|${group[0].b?.id ?? ""}`
        return (
          <React.Fragment key={key}>
            {from === parting && (
              <div className="flex min-w-0 items-start gap-2.5 px-3 pt-3 pb-1.5">
                <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                  <SplitIcon className="size-3.5 rotate-180" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-label font-medium">{from === 0 ? "The runs differ from the first step" : `The runs part at step ${from + 1}`}</h3>
                  <p className="text-ui font-normal text-pretty text-muted-foreground">{partingReason(group[0], a, b, { a: from > last.a, b: from > last.b })}</p>
                </div>
              </div>
            )}
            {group.length > 1 ? <SameSteps rows={group} missing={missing} /> : <StepRow row={group[0]} missing={missing} defaultOpen={from === parting} />}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export { COLUMNS, CompareSteps, RunLetter, usd }
