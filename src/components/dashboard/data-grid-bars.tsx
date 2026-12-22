"use client"

import * as React from "react"
import { ArrowRightIcon, DownloadIcon, PauseIcon, PlayIcon, RotateCcwIcon, Trash2Icon, Undo2Icon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import type { GridCellRef, GridRun, Tally } from "@/components/dashboard/data-grid-model"

const count = new Intl.NumberFormat("en-US")
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const plural = (n: number, one: string, many = `${one}s`) => `${count.format(n)} ${n === 1 ? one : many}`

const RUN: Record<GridRun["status"], { label: string; icon: Status }> = {
  running: { label: "Filling cells", icon: "running" },
  paused: { label: "Paused", icon: "queued" },
  done: { label: "Finished", icon: "done" },
}

type RunLineProps = {
  run?: GridRun
  tally: Tally
  /** Cells in agent columns. */
  total: number
  onRunEmpty?: () => void
  onRetryFailed?: () => void
  onPause?: () => void
  onResume?: () => void
}

/** How far the run is, what it has cost and the one control that matters now. */
function DataGridRunLine({ run, tally, total, onRunEmpty, onRetryFailed, onPause, onResume }: RunLineProps) {
  const active = run?.status === "running" || run?.status === "paused"
  const done = active ? run.done : total - tally.empty - tally.waiting - tally.working
  const all = active ? run.total : total
  const share = all ? done / all : 0
  // One button keeps its place and its focus while its job changes. When it has none, the grid takes the focus.
  const control =
    run?.status === "running"
      ? onPause && { label: "Pause", icon: PauseIcon, onClick: onPause }
      : run?.status === "paused"
        ? onResume && { label: "Resume", icon: PlayIcon, onClick: onResume }
        : tally.empty > 0 && onRunEmpty && { label: `Run ${count.format(tally.empty)} empty`, icon: PlayIcon, onClick: onRunEmpty }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-7 flex-wrap items-center gap-x-3 gap-y-2 text-ui font-medium">
        <span className="flex items-center gap-1.5">
          {run && <StatusIcon aria-hidden status={RUN[run.status].icon} />}
          {run ? RUN[run.status].label : tally.empty ? "Ready to run" : "Answered"}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {count.format(done)} of {count.format(all)}
          <span className="@max-md/panel:sr-only"> {all === 1 ? "cell" : "cells"}</span>
        </span>
        {run && <span className="text-muted-foreground tabular-nums">{dollars.format(run.cost)} {run.status === "done" ? "in all" : "so far"}</span>}
        <span className="ms-auto flex items-center gap-1.5">
          {tally.failed > 0 && onRetryFailed && (
            <Button variant="secondary" size="sm" onClick={onRetryFailed}>
              <RotateCcwIcon aria-hidden data-icon="inline-start" />
              Retry {count.format(tally.failed)} failed
            </Button>
          )}
          {control && (
            <Button variant={active ? "secondary" : "default"} size="sm" onClick={control.onClick} className="tabular-nums">
              <control.icon aria-hidden data-icon="inline-start" />
              {control.label}
            </Button>
          )}
        </span>
      </div>
      <div role="progressbar" aria-label="Cells answered" aria-valuenow={Math.round(share * 100)} aria-valuemin={0} aria-valuemax={100} className="h-1 overflow-hidden rounded-full bg-track">
        <div className="h-full origin-left bg-primary transition-[scale] duration-[420ms] ease-fold motion-reduce:transition-none rtl:origin-right" style={{ scale: `${share} 1` }} />
      </div>
    </div>
  )
}

type FooterProps = {
  rowCount: number
  toCheck: number
  onNext: () => void
  notice: { text: string; problem?: boolean } | null
  onUndo?: () => void
  /** What the person has selected: whole rows, or a block of cells. */
  selection: { rows: number; cells: number; run: GridCellRef[]; keptEdits: number } | null
  onRun?: (cells: GridCellRef[]) => void
  onExport: () => void
  onDelete?: () => void
  onClear: () => void
}

/** Always the same height, so choosing rows never moves the grid. */
function DataGridFooter({ rowCount, toCheck, onNext, notice, onUndo, selection, onRun, onExport, onDelete, onClear }: FooterProps) {
  return (
    <div className="relative flex min-h-12 flex-wrap shadow-[0_-1px_0_var(--border)] items-center gap-x-3 gap-y-1.5 px-4 py-2 text-caption @md/panel:px-5">
      {selection ? (
        <>
          <span className="flex items-center gap-1.5 text-ui font-medium tabular-nums">
            <Button variant="ghost" size="icon-sm" aria-label="Clear selection" onClick={onClear}>
              <XIcon aria-hidden />
            </Button>
            {selection.rows ? plural(selection.rows, "row") : plural(selection.cells, "cell")} selected
          </span>
          {selection.keptEdits > 0 && onRun && <span className="hidden text-muted-foreground tabular-nums @xl/panel:inline">{plural(selection.keptEdits, "edit")} will stay</span>}
        </>
      ) : (
        <>
          <span className="text-muted-foreground tabular-nums">{plural(rowCount, "row")}</span>
          {toCheck > 0 && (
            <Button variant="secondary" size="sm" className="tabular-nums" onClick={onNext}>
              {count.format(toCheck)} to check
              <ArrowRightIcon aria-hidden data-icon="inline-end" />
            </Button>
          )}
        </>
      )}
      <span role="status" className="min-w-0 truncate text-ink-3 empty:hidden">
        {notice?.text}
      </span>
      {onUndo && (
        <Button variant="ghost" size="sm" onClick={onUndo}>
          <Undo2Icon aria-hidden data-icon="inline-start" />
          Undo
        </Button>
      )}
      {selection && (
        <span className="ms-auto flex items-center gap-1.5">
          {onRun && selection.run.length > 0 && (
            <Button variant="secondary" size="sm" className="tabular-nums" onClick={() => onRun(selection.run)}>
              <PlayIcon aria-hidden data-icon="inline-start" />
              Run {plural(selection.run.length, "cell")}
            </Button>
          )}
          {selection.rows > 0 && (
            <Button variant="secondary" size="sm" onClick={onExport}>
              <DownloadIcon aria-hidden data-icon="inline-start" />
              Export
            </Button>
          )}
          {selection.rows > 0 && onDelete && (
            <Button variant="destructive" size="sm" onClick={onDelete}>
              <Trash2Icon aria-hidden data-icon="inline-start" />
              Delete
            </Button>
          )}
        </span>
      )}
    </div>
  )
}

export { DataGridFooter, DataGridRunLine, plural }
