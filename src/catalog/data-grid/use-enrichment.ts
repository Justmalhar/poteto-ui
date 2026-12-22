"use client"

import * as React from "react"
import { applyChanges, receiveAnswers, sortRows, type AgentCell, type GridCellRef, type GridColumn, type GridRow, type GridRun, type GridSort } from "@/components/dashboard/data-grid"

type Host = { rows: GridRow[]; columns: GridColumn[]; sort: GridSort; run?: GridRun }
type Options = {
  rows: GridRow[]
  columns: GridColumn[]
  run?: GridRun
  /** Stands in for your backend: what the agent finds for one cell. */
  find: (row: GridRow, column: GridColumn) => AgentCell
  /** Cells worked on at once. */
  slots?: number
}

const NOTES = ["Searching", "Reading their site", "Checking a source"]

function cellsWith(host: Host, status: AgentCell["status"], limit = Infinity) {
  const found: { row: GridRow; column: GridColumn }[] = []
  for (const row of host.rows)
    for (const column of host.columns) {
      if (row.answers?.[column.id]?.status !== status) continue
      found.push({ row, column })
      if (found.length >= limit) return found
    }
  return found
}

/** One beat of the scripted run: the oldest cell in work lands, and the next ones in the queue start. */
function beat(host: Host, find: Options["find"], slots: number): Host {
  if (!host.run || host.run.status === "done") return host
  const working = cellsWith(host, "working")
  const landing = working.slice(0, Math.max(1, Math.floor(slots / 2)))
  const free = host.run.status === "running" ? slots - (working.length - landing.length) : 0
  const starting = free > 0 ? cellsWith(host, "waiting", free) : []
  if (!landing.length && !starting.length) return host.run.status === "running" ? { ...host, run: { ...host.run, status: "done", total: host.run.done } } : host
  const at = ({ row, column }: (typeof working)[number]): GridCellRef => ({ rowId: row.id, columnId: column.id })
  const rows = receiveAnswers(receiveAnswers(host.rows, landing.map((c) => ({ ...at(c), answer: find(c.row, c.column) }))), starting.map((c, i) => ({ ...at(c), answer: { status: "working", note: NOTES[i % NOTES.length] } })))
  const spent = landing.reduce((sum, { column }) => sum + (column.type === "agent" ? (column.costPerCell ?? 0) : 0), 0)
  return { ...host, rows, run: { ...host.run, done: host.run.done + landing.length, cost: host.run.cost + spent } }
}

/** Every pending cell counts, so an edit or a deleted row in the queue shortens the run. */
function counted(host: Host): Host {
  if (!host.run || host.run.status === "done") return host
  const total = host.run.done + cellsWith(host, "waiting").length + cellsWith(host, "working").length
  return total === host.run.total ? host : { ...host, run: { ...host.run, total } }
}

/** A host for the grid: it owns the rows, the columns and a scripted run, and hands the grid its props. */
export function useEnrichment({ find, slots = 4, ...start }: Options) {
  const [host, setHost] = React.useState<Host>({ ...start, sort: null })
  const live = host.run !== undefined && host.run.status !== "done"

  React.useEffect(() => {
    if (!live) return
    const timer = window.setInterval(() => setHost((h) => counted(beat(h, find, slots))), 600)
    return () => window.clearInterval(timer)
  }, [live, find, slots])

  const update = (change: (host: Host) => Partial<Host>) => setHost((h) => counted({ ...h, ...change(h) }))
  const setStatus = (status: GridRun["status"]) => update((h) => ({ run: h.run && { ...h.run, status } }))

  return {
    rows: host.rows,
    columns: host.columns,
    sort: host.sort,
    run: host.run,
    onCellsChange: (changes: Parameters<typeof applyChanges>[1]) => update((h) => ({ rows: applyChanges(h.rows, changes) })),
    onColumnsChange: (columns: GridColumn[]) => update(() => ({ columns })),
    onSortChange: (sort: NonNullable<GridSort>) =>
      update((h) => {
        const column = h.columns.find((c) => c.id === sort.columnId)
        return column ? { sort, rows: sortRows(h.rows, column, sort.desc) } : {}
      }),
    onRun: (cells: GridCellRef[]) =>
      update((h) => ({
        rows: applyChanges(h.rows, cells.map((cell) => ({ ...cell, answer: { status: "waiting" } }))),
        run: h.run && h.run.status !== "done" ? { ...h.run, status: "running" } : { status: "running", done: 0, total: cells.length, cost: 0 },
      })),
    onPause: () => setStatus("paused"),
    onResume: () => setStatus("running"),
    onDeleteRows: (ids: string[]) => {
      const gone = new Set(ids)
      update((h) => ({ rows: h.rows.filter((row) => !gone.has(row.id)) }))
    },
    onAddColumn: ({ label, question, answer }: { label: string; question: string; answer: Extract<GridColumn, { type: "agent" }>["answer"] }) =>
      update((h) => ({ columns: [...h.columns, { id: `asked-${h.columns.length}`, label, type: "agent", question, answer, costPerCell: 0.01, width: 150 }] })),
  }
}
