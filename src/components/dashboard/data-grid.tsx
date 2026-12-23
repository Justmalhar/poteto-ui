"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { DownloadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTitle } from "@/components/ui/popover"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { DataGridAddColumn, type NewColumn } from "@/components/dashboard/data-grid-add-column"
import { DataGridFooter, DataGridRunLine, plural } from "@/components/dashboard/data-grid-bars"
import { DataGridEditContext, DataGridRow, type CommitKey } from "@/components/dashboard/data-grid-cell"
import { DataGridAnswer, DataGridRowSheet, type AnswerAction } from "@/components/dashboard/data-grid-detail"
import { DataGridHeaderCell, MIN_WIDTH, STEP, type HeaderAction } from "@/components/dashboard/data-grid-header"
import {
  GUTTER_COL,
  HEADER_ROW,
  isMoveKey,
  moveFrom,
  parseTsv,
  pastePlan,
  rangeOf,
  resolveCursor,
  rowWindow,
  scrollFor,
  toCsvText,
  toTsv,
  type Cursor,
  type Place,
} from "@/components/dashboard/data-grid-math"
import {
  answerOf,
  applyChanges,
  changeFor,
  fieldOf,
  formatValue,
  inverseOf,
  isAgent,
  nextToCheck,
  parseValue,
  plainText,
  receiveAnswers,
  runTargets,
  sortRows,
  stillHolds,
  tallyColumn,
  valueOf,
  type AgentColumn,
  type GridCellRef,
  type GridChange,
  type GridColumn,
  type GridRow,
  type GridRun,
  type GridSort,
  type GridValue,
  type Tally,
} from "@/components/dashboard/data-grid-model"
import { DataTableColumnMenu } from "@/components/dashboard/data-table-controls"
import { cn } from "@/lib/utils"

type DataGridProps = Omit<DashboardPanelProps, "children" | "action" | "onPause"> & {
  /** Names the grid for assistive tech and the exported file. */
  label: string
  columns: GridColumn[]
  /** Shown in this order. Each row keeps its identity until one of its cells changes. */
  rows: GridRow[]
  /** Edits, pastes, clears and undos. Apply them with `applyChanges`. Without it the grid is read only. */
  onCellsChange?: (changes: GridChange[]) => void
  /** Width, hidden and frozen changes. */
  onColumnsChange?: (columns: GridColumn[]) => void
  sort?: GridSort
  /** Sort the rows here with `sortRows`. */
  onSortChange?: (sort: NonNullable<GridSort>) => void
  run?: GridRun
  /** Cells to put in the queue. A cell a person edited is only here when they chose to replace it. */
  onRun?: (cells: GridCellRef[]) => void
  onPause?: () => void
  onResume?: () => void
  onAddColumn?: (column: NewColumn) => void
  onDeleteRows?: (rowIds: string[]) => void
  /** Tallest the grid gets, header included. */
  height?: number
}

const HEADER = 36
const GUTTER = 48
const OVERSCAN = 8
/** Below this the row opens as a sheet. It matches `@md/panel`, where the frozen columns let go. */
const NARROW = 448
const DEFAULT_WIDTH = 150

const COARSE = "(pointer: coarse)"
const subscribeCoarse = (notify: () => void) => {
  const query = window.matchMedia(COARSE)
  query.addEventListener("change", notify)
  return () => query.removeEventListener("change", notify)
}

type Mode = { type: "idle" } | { type: "editing"; draft?: string } | { type: "answer" } | { type: "row" }
const IDLE: Mode = { type: "idle" }

const NO_TALLY: Tally = { empty: 0, waiting: 0, working: 0, filled: 0, unsure: 0, "not-found": 0, failed: 0, edited: 0 }

function DataGrid({
  label,
  columns: allColumns,
  rows,
  onCellsChange,
  onColumnsChange,
  sort = null,
  onSortChange,
  run,
  onRun,
  onPause,
  onResume,
  onAddColumn,
  onDeleteRows,
  height = 480,
  className,
  onFocus,
  onBlur,
  ...props
}: DataGridProps) {
  const root = React.useRef<HTMLElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const wantFocus = React.useRef(false)
  const focusInside = React.useRef(false)
  const dragging = React.useRef(false)
  const wasCursor = React.useRef(false)

  const coarse = React.useSyncExternalStore(subscribeCoarse, () => window.matchMedia(COARSE).matches, () => false)
  const rowHeight = coarse ? 44 : 36

  const columns = React.useMemo(() => {
    const [first, ...rest] = allColumns
    const shown = rest.filter((c) => !c.hidden)
    return first ? [first, ...shown.filter((c) => c.frozen), ...shown.filter((c) => !c.frozen)] : []
  }, [allColumns])
  const columnIds = React.useMemo(() => columns.map((c) => c.id), [columns])
  const frozen = 1 + columns.slice(1).filter((c) => c.frozen).length
  const rowIds = React.useMemo(() => rows.map((r) => r.id), [rows])
  const rowAt = React.useMemo(() => new Map(rowIds.map((id, i) => [id, i])), [rowIds])
  const tallies = React.useMemo(() => new Map(allColumns.filter(isAgent).map((c) => [c.id, tallyColumn(rows, c.id)])), [allColumns, rows])
  const total = React.useMemo(() => {
    const sum = { ...NO_TALLY }
    for (const tally of tallies.values()) for (const key of Object.keys(sum) as (keyof Tally)[]) sum[key] += tally[key]
    return sum
  }, [tallies])

  const [scrollRow, setScrollRow] = React.useState(0)
  const [cursorState, setCursor] = React.useState<Cursor>(() => ({ row: rows.length ? 0 : HEADER_ROW, col: 0, rowId: rows[0]?.id ?? "", columnId: allColumns[0]?.id ?? "" }))
  const [anchorState, setAnchor] = React.useState<Cursor | null>(null)
  const [modeState, setMode] = React.useState<Mode>(IDLE)
  const [checked, setChecked] = React.useState<ReadonlySet<string>>(() => new Set())
  const [notice, setNotice] = React.useState<{ text: string; problem?: boolean } | null>(null)
  const [undo, setUndo] = React.useState<{ made: GridChange[]; back: GridChange[] } | null>(null)
  const [resizing, setResizing] = React.useState<{ id: string; width: number } | null>(null)

  // The cursor follows its cell. Storing the resolved place keeps the fallback right when that cell is deleted later.
  const cursor = resolveCursor(cursorState, rowIds, rowAt, columnIds)
  const moved = cursor.rowId !== cursorState.rowId || cursor.columnId !== cursorState.columnId
  if (cursor !== cursorState) {
    setCursor(cursor)
    if (moved) {
      setMode(IDLE)
      setAnchor(null)
    }
  }
  const mode = moved ? IDLE : modeState
  const anchor = anchorState && !moved ? resolveCursor(anchorState, rowIds, rowAt, columnIds) : null

  const range = rangeOf(anchor ?? cursor, cursor)
  const spans = anchor !== null && cursor.row >= 0 && (range.bottom > range.top || range.right > range.left)
  const cursorRow = rows[cursor.row] as GridRow | undefined
  const cursorColumn = columns[cursor.col] as GridColumn | undefined
  const chosen = React.useMemo(() => (checked.size ? rows.filter((r) => checked.has(r.id)) : []), [rows, checked])
  const editable = onCellsChange !== undefined

  const widthOf = (column: GridColumn) => (resizing?.id === column.id ? resizing.width : (column.width ?? DEFAULT_WIDTH))
  // On a narrow grid the first column leaves room for the others.
  const tracks = columns.map((c, i) => (i === 0 ? `min(${widthOf(c)}px, 45cqw)` : `${widthOf(c)}px`))
  const vars: Record<string, string> = { "--cols": `${GUTTER}px ${tracks.join(" ")} minmax(0,1fr)`, "--grid-pick": "color-mix(in srgb, var(--pt-pick) 78%, var(--foreground))" }
  for (let i = 1; i < frozen; i++) vars[`--l${i}`] = `calc(${GUTTER}px + ${tracks.slice(0, i).join(" + ")})`

  const bodyHeight = height - HEADER
  const mounted = rowWindow({ scrollTop: scrollRow * rowHeight, height: bodyHeight, rowHeight, count: rows.length, overscan: OVERSCAN, keep: cursor.row })

  // Runs after every commit on purpose: a sort, a delete or a finished button can each take the focused element away.
  React.useLayoutEffect(() => {
    const view = scroller.current
    if (!view) return
    const lost = focusInside.current && document.activeElement === document.body
    if (!wantFocus.current && !lost) return
    const target = view.querySelector<HTMLElement>("[data-cursor]")
    if (!target || view.querySelector("[data-editor]")) return
    const follow = wantFocus.current
    wantFocus.current = false
    target.focus({ preventScroll: true })
    if (!follow) return
    if (cursor.row >= 0) view.scrollTop = scrollFor(view.scrollTop, view.clientHeight, HEADER, HEADER + cursor.row * rowHeight, rowHeight)
    const cell = target.closest<HTMLElement>("[data-col]")
    if (!cell || getComputedStyle(cell).position === "sticky") return
    let covered = 0
    for (const el of cell.parentElement?.querySelectorAll<HTMLElement>("[data-sticky]") ?? []) if (getComputedStyle(el).position === "sticky") covered += el.offsetWidth
    view.scrollLeft = scrollFor(view.scrollLeft, view.clientWidth, covered, cell.offsetLeft, cell.offsetWidth)
  })

  const placeAt = ({ row, col }: Place): Cursor => ({ row, col, rowId: rowIds[row] ?? "", columnId: columnIds[col] ?? "" })
  const moveTo = (place: Place, extend = false) => {
    const next = placeAt(extend ? { row: Math.max(0, place.row), col: Math.max(0, place.col) } : place)
    if (extend && rows.length && cursor.row >= 0 && cursor.col >= 0) setAnchor(anchor ?? cursor)
    else setAnchor(null)
    setCursor(next)
    setMode(IDLE)
    wantFocus.current = true
  }
  const backToGrid = () => {
    setMode(IDLE)
    wantFocus.current = true
  }

  const write = (changes: GridChange[], text: string) => {
    if (!onCellsChange || !changes.length) return
    const byId = new Map(rows.map((r) => [r.id, r]))
    setUndo({ made: changes, back: changes.map((change) => inverseOf(byId, change)) })
    setNotice({ text })
    onCellsChange(changes)
  }
  const nameOf = (row: GridRow) => formatValue(fieldOf(columns[0]), valueOf(row, columns[0])) || "this row"
  const writeValue = (row: GridRow, column: GridColumn, value: GridValue) => {
    if (value !== valueOf(row, column)) write([changeFor(row, column, value)], `Changed ${column.label} for ${nameOf(row)}`)
  }
  const undoLast = () => {
    if (!undo || !onCellsChange) return
    const back = undo.back.filter((_, i) => stillHolds(rows[rowAt.get(undo.made[i].rowId) ?? -1], undo.made[i]))
    if (back.length) onCellsChange(back)
    setUndo(null)
    setNotice({ text: back.length ? `Put back ${plural(back.length, "cell")}` : "Those cells have changed since, so nothing was put back", problem: !back.length })
    backToGrid()
  }
  const say = (text: string) => {
    setNotice({ text, problem: true })
    setUndo(null)
  }

  const cellsInRange = () => rows.slice(range.top, range.bottom + 1).flatMap((row) => columns.slice(range.left, range.right + 1).map((column) => ({ row, column })))
  const clearCells = () => {
    const full = cellsInRange().filter(({ row, column }) => valueOf(row, column) !== null || (isAgent(column) && ["not-found", "failed"].includes(answerOf(row, column.id).status)))
    write(full.map(({ row, column }) => changeFor(row, column, null)), `Cleared ${plural(full.length, "cell")}`)
  }
  const copyCells = (event: React.ClipboardEvent) => {
    event.clipboardData.setData("text/plain", toTsv(rows.slice(range.top, range.bottom + 1).map((row) => columns.slice(range.left, range.right + 1).map((column) => plainText(valueOf(row, column))))))
    event.preventDefault()
  }
  const pasteCells = (text: string) => {
    const plan = pastePlan(parseTsv(text), range, rows.length, columns.length)
    const changes: GridChange[] = []
    let refused = plan.cut
    for (const { row, col, text: raw } of plan.cells) {
      const parsed = parseValue(fieldOf(columns[col]), raw)
      if (!parsed.ok) refused++
      else if (parsed.value !== valueOf(rows[row], columns[col])) changes.push(changeFor(rows[row], columns[col], parsed.value))
    }
    const skipped = refused ? `, skipped ${plural(refused, "value")} that did not fit` : ""
    if (changes.length) write(changes, `Pasted ${plural(changes.length, "cell")}${skipped}`)
    else say(refused ? `Nothing pasted${skipped}` : "Those cells already hold these values")
    if (plan.cells.length > 1) {
      setAnchor(placeAt({ row: plan.range.bottom, col: plan.range.right }))
      setCursor(placeAt({ row: plan.range.top, col: plan.range.left }))
    }
  }

  const askToRun = (cells: GridCellRef[]) => {
    if (cells.length) onRun?.(cells)
  }
  const exportCsv = (which: GridRow[]) => {
    const text = toCsvText([columns.map((c) => c.label), ...which.map((row) => columns.map((column) => valueOf(row, column)))])
    // The mark at the start tells spreadsheets that the file is UTF-8.
    const url = URL.createObjectURL(new Blob(["\ufeff", text], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `${label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "grid"}.csv`
    link.click()
    // Revoking in the same task cancels the download in some browsers.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice({ text: `Exported ${plural(which.length, "row")}` })
    setUndo(null)
  }

  const setColumn = (id: string, patch: Partial<Pick<GridColumn, "width" | "hidden" | "frozen">>) => onColumnsChange?.(allColumns.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  const resize = (column: GridColumn, width: number, done: boolean) => {
    setResizing(done ? null : { id: column.id, width })
    if (done) setColumn(column.id, { width })
  }
  const onHeader = (column: GridColumn, action: HeaderAction) => {
    if (action === "sort-up" || action === "sort-down") {
      setAnchor(null)
      return onSortChange?.({ columnId: column.id, desc: action === "sort-down" })
    }
    if (action === "freeze") return setColumn(column.id, { frozen: !column.frozen })
    if (action === "hide") return setColumn(column.id, { hidden: true })
    if (action === "run-sample") return askToRun(runTargets(rows, [column], "empty").slice(0, 5))
    askToRun(runTargets(rows, [column], action === "run-empty" ? "empty" : action === "run-all" ? "all" : "all-and-edits"))
  }

  const toggleRows = (ids: string[], on?: boolean) =>
    setChecked((now) => {
      const next = new Set(now)
      const add = on ?? !ids.every((id) => now.has(id))
      for (const id of ids) {
        if (add) next.add(id)
        else next.delete(id)
      }
      return next
    })
  const allChecked = rows.length > 0 && chosen.length === rows.length

  /** What Enter, or a click on the focused cell, does. */
  const open = (place: Place) => {
    const row = rows[place.row]
    const column = columns[place.col]
    if (!row || !column) return
    if (isAgent(column)) setMode({ type: "answer" })
    else if (editable && column.type === "checkbox") writeValue(row, column, valueOf(row, column) !== true)
    else if (editable) setMode({ type: "editing" })
  }

  const placeOf = (target: EventTarget): Place | null => {
    const cell = (target as HTMLElement).closest<HTMLElement>("[data-col]")
    if (!cell || !scroller.current?.contains(cell)) return null
    return { row: Number(cell.closest<HTMLElement>("[data-row]")?.dataset.row ?? HEADER_ROW), col: Number(cell.dataset.col) }
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement
    if (!placeOf(target) || target.closest("[data-editor]") || event.nativeEvent.isComposing) return
    const { key, shiftKey, altKey } = event
    const command = event.metaKey || event.ctrlKey
    const handled = () => {
      event.preventDefault()
      event.stopPropagation()
    }
    const inHeader = cursor.row === HEADER_ROW

    if (altKey && inHeader && cursorColumn && (key === "ArrowLeft" || key === "ArrowRight")) {
      handled()
      return resize(cursorColumn, Math.max(MIN_WIDTH, widthOf(cursorColumn) + (key === "ArrowRight" ? STEP : -STEP)), true)
    }
    if (isMoveKey(key) && !altKey) {
      handled()
      const page = Math.max(1, Math.floor(bodyHeight / rowHeight) - 1)
      return moveTo(moveFrom(cursor, key, command, { rows: rows.length, cols: columns.length, page, minCol: GUTTER_COL }), shiftKey && !inHeader)
    }
    if (command && !altKey) {
      if (key.toLowerCase() === "a" && rows.length) {
        handled()
        setAnchor(placeAt({ row: rows.length - 1, col: columns.length - 1 }))
        setCursor(placeAt({ row: 0, col: 0 }))
        setMode(IDLE)
        wantFocus.current = true
      } else if (key.toLowerCase() === "z" && !shiftKey) {
        handled()
        undoLast()
      } else if (key === "Enter" && cursorColumn) {
        handled()
        target.closest("[data-col]")?.querySelector("a")?.click()
      }
      return
    }
    if (key === "Escape") {
      if (!spans && !checked.size) return
      handled()
      setAnchor(null)
      setChecked(new Set())
      return
    }
    // The header button and the row checkbox answer Enter and Space themselves.
    if (inHeader || !cursorRow) return
    if (key === " " && shiftKey) {
      handled()
      return toggleRows(rowIds.slice(range.top, range.bottom + 1))
    }
    if (!cursorColumn) {
      if (key !== "Enter") return
      handled()
      return toggleRows([cursorRow.id])
    }
    if (key === "Enter" || (key === " " && (isAgent(cursorColumn) || cursorColumn.type === "checkbox"))) {
      handled()
      return open(cursor)
    }
    if (!editable) return
    if (key === "Delete" || key === "Backspace") {
      handled()
      return clearCells()
    }
    const typed = [...key].length === 1 && !altKey && key !== " "
    if (key === "F2" || (typed && fieldOf(cursorColumn).type !== "checkbox")) {
      handled()
      const takesText = !["date", "choice"].includes(fieldOf(cursorColumn).type)
      setAnchor(null)
      setMode({ type: "editing", draft: typed && takesText ? key : undefined })
    }
  }

  const edit = {
    onCommit: (value: GridValue, key: CommitKey) => {
      if (cursorRow && cursorColumn) writeValue(cursorRow, cursorColumn, value)
      if (key === "blur") return setMode(IDLE)
      moveTo(moveFrom(cursor, key === "enter" ? "ArrowDown" : key === "tab" ? "ArrowRight" : "ArrowLeft", false, { rows: rows.length, cols: columns.length, page: 1, minCol: 0 }))
    },
    onCancel: backToGrid,
    onProblem: say,
  }

  const onAnswer = (row: GridRow, column: AgentColumn, action: AnswerAction) => {
    const cell = answerOf(row, column.id)
    const at = { rowId: row.id, columnId: column.id }
    const place = `${column.label} for ${nameOf(row)}`
    if (action === "rerun") onRun?.([at])
    if (action === "accept" && cell.status === "unsure") write([{ ...at, answer: { ...cell, status: "filled" } }], `Accepted ${place}`)
    if (action === "restore" && cell.status === "edited" && cell.was) write([{ ...at, answer: cell.was }], `${place} is the agent's answer again`)
    if (mode.type === "answer") backToGrid()
  }

  const { top, bottom, left, right } = range
  const selection = React.useMemo(() => {
    if (!chosen.length && !spans) return null
    const inside = chosen.length ? chosen : rows.slice(top, bottom + 1)
    const across = chosen.length ? columns : columns.slice(left, right + 1)
    const runnable = runTargets(inside, across, "all")
    const edits = runTargets(inside, across, "all-and-edits").length - runnable.length
    return { rows: chosen.length, cells: inside.length * across.length, run: runnable, keptEdits: edits }
  }, [chosen, spans, rows, columns, top, bottom, left, right])

  const answerCell = mode.type === "answer" && cursorRow && cursorColumn && isAgent(cursorColumn) ? { row: cursorRow, column: cursorColumn } : null
  // Keep the last answer on screen while its panel closes.
  const [shownAnswer, setShownAnswer] = React.useState(answerCell)
  if (answerCell && (answerCell.row !== shownAnswer?.row || answerCell.column !== shownAnswer?.column)) setShownAnswer(answerCell)
  const panel = answerCell ?? shownAnswer
  const popup = React.useRef<HTMLDivElement>(null)

  const runText = run ? (run.status === "running" ? "Filling cells" : run.status === "paused" ? `Paused after ${plural(run.done, "cell")}` : `Finished ${plural(run.done, "cell")}`) : ""

  return (
    <DashboardPanel
      ref={root}
      data-grid=""
      className={cn("relative overflow-clip pb-0!", className)}
      action={
        <>
          <DataTableColumnMenu
            columns={allColumns.slice(1).map((c) => ({ id: c.id, header: c.label }))}
            hidden={new Set(allColumns.filter((c) => c.hidden).map((c) => c.id))}
            onToggle={(id, visible) => setColumn(id, { hidden: !visible })}
          />
          <Button variant="secondary" size="sm" className="h-8" aria-label="Export CSV" onClick={() => exportCsv(rows)}>
            <DownloadIcon aria-hidden data-icon="inline-start" className="@max-lg/panel:-mx-0.5" />
            <span className="hidden @lg/panel:inline">Export</span>
          </Button>
          {onAddColumn && <DataGridAddColumn onAdd={onAddColumn} />}
        </>
      }
      onFocus={(event) => {
        focusInside.current = true
        onFocus?.(event)
      }}
      onBlur={(event) => {
        focusInside.current = event.relatedTarget !== null
        onBlur?.(event)
      }}
      {...props}
    >
      {tallies.size > 0 && (
        <DataGridRunLine
          run={run}
          tally={total}
          total={rows.length * tallies.size}
          onPause={onPause}
          onResume={onResume}
          onRunEmpty={onRun && (() => askToRun(runTargets(rows, allColumns, "empty")))}
          onRetryFailed={onRun && (() => askToRun(runTargets(rows, allColumns, "failed")))}
        />
      )}
      <p role="status" className="sr-only">
        {runText}
      </p>
      <div className="-mx-4 @md/panel:-mx-5">
        <DataGridEditContext value={edit}>
          <div
            ref={scroller}
            role="grid"
            aria-label={label}
            aria-rowcount={rows.length + 1}
            aria-colcount={columns.length + 1}
            aria-multiselectable
            aria-readonly={!editable || undefined}
            data-open={mode.type === "answer" || undefined}
            style={{ ...vars, height: Math.min(height, HEADER + Math.max(rows.length, 2) * rowHeight) } as React.CSSProperties}
            className="group/grid relative isolate overflow-auto overscroll-x-contain shadow-[0_-1px_0_var(--border)] outline-none select-none [scrollbar-width:thin]"
            onScroll={(event) => {
              // Steps of four rows keep most scroll events free. flushSync puts the rows in before the frame is drawn.
              const next = Math.floor(event.currentTarget.scrollTop / rowHeight / 4) * 4
              if (next !== scrollRow) flushSync(() => setScrollRow(next))
            }}
            onKeyDownCapture={onKeyDown}
            onFocus={(event) => {
              const place = placeOf(event.target)
              if (place && (place.row !== cursor.row || place.col !== cursor.col)) {
                setCursor(placeAt(place))
                setAnchor(null)
                setMode(IDLE)
              }
            }}
            onMouseDown={(event) => {
              const place = placeOf(event.target)
              const target = event.target as HTMLElement
              if (!place || place.row === HEADER_ROW || event.button !== 0 || target.closest("[data-editor], a")) return
              wasCursor.current = place.row === cursor.row && place.col === cursor.col && !spans
              // Leaving an open editor saves it, and this move would remove it before it could.
              if (mode.type === "editing") (document.activeElement as HTMLElement | null)?.blur()
              event.preventDefault()
              dragging.current = place.col !== GUTTER_COL
              moveTo(place, event.shiftKey && place.col !== GUTTER_COL)
            }}
            onMouseOver={(event) => {
              if (!dragging.current) return
              const place = event.buttons === 1 ? placeOf(event.target) : null
              if (!place) return void (dragging.current = event.buttons === 1)
              if (place.row >= 0 && place.col >= 0 && (place.row !== cursor.row || place.col !== cursor.col)) moveTo(place, true)
            }}
            onMouseUp={() => (dragging.current = false)}
            onClick={(event) => {
              const target = event.target as HTMLElement
              const place = placeOf(target)
              // A checkbox passes its click on to a hidden input, which arrives here as a second click.
              if (target.matches("input[type=checkbox]")) return
              if (!place || event.shiftKey || target.closest("[data-editor], a")) return
              if (place.col === GUTTER_COL) return place.row === HEADER_ROW ? toggleRows(rowIds, !allChecked) : toggleRows([rowIds[place.row]])
              if (place.row === HEADER_ROW || spans) return
              if ((root.current?.offsetWidth ?? NARROW) < NARROW) return setMode({ type: "row" })
              const column = columns[place.col]
              if (target.closest("[data-mark], [data-toggle]") || (wasCursor.current && (isAgent(column) || coarse))) open(place)
            }}
            onDoubleClick={(event) => {
              const place = placeOf(event.target)
              if (!place || place.row < 0 || place.col < 0 || mode.type !== "idle") return
              if (!isAgent(columns[place.col]) && columns[place.col].type !== "checkbox") open(place)
            }}
            onCopy={(event) => {
              if (mode.type === "editing" || cursor.row < 0 || cursor.col < 0) return
              copyCells(event)
              setNotice({ text: `Copied ${plural((range.bottom - range.top + 1) * (range.right - range.left + 1), "cell")}` })
              setUndo(null)
            }}
            onCut={(event) => {
              if (mode.type === "editing" || cursor.row < 0 || cursor.col < 0 || !editable) return
              copyCells(event)
              clearCells()
            }}
            onPaste={(event) => {
              if (mode.type === "editing" || cursor.row < 0 || cursor.col < 0 || !editable) return
              event.preventDefault()
              // A picture or a file has no text, and pasting "" would empty the selected cells.
              if (!event.clipboardData.types.includes("text/plain")) return say("Nothing pasted, because the clipboard holds no text")
              pasteCells(event.clipboardData.getData("text/plain"))
            }}
          >
            <div role="rowgroup" className="sticky top-0 z-20 w-max min-w-full">
              <div role="row" aria-rowindex={1} className="grid grid-cols-(--cols)" style={{ height: HEADER }}>
                <div
                  role="columnheader"
                  aria-colindex={1}
                  aria-label="Select"
                  data-col={GUTTER_COL}
                  data-sticky
                  className="relative flex items-center bg-card pl-4 shadow-[inset_0_-1px_0_var(--border)] @md/panel:sticky @md/panel:left-0 @md/panel:z-10 @md/panel:pl-5"
                >
                  <Checkbox
                    data-cursor={(cursor.row === HEADER_ROW && cursor.col === GUTTER_COL) || undefined}
                    tabIndex={cursor.row === HEADER_ROW && cursor.col === GUTTER_COL ? 0 : -1}
                    aria-label="Select all rows"
                    checked={allChecked}
                    indeterminate={chosen.length > 0 && !allChecked}
                    disabled={!rows.length}
                  />
                </div>
                {columns.map((column, col) => (
                  <DataGridHeaderCell
                    key={column.id}
                    column={column}
                    col={col}
                    frozen={frozen}
                    width={widthOf(column)}
                    cursor={cursor.row === HEADER_ROW && cursor.col === col}
                    sorted={sort?.columnId === column.id ? (sort.desc ? "down" : "up") : null}
                    tally={onRun ? tallies.get(column.id) : undefined}
                    onAction={(action) => onHeader(column, action)}
                    onResize={(width, done) => resize(column, width, done)}
                  />
                ))}
                <div aria-hidden className="bg-card shadow-[inset_0_-1px_0_var(--border)]" />
              </div>
            </div>
            <div role="rowgroup" className="relative w-max min-w-full" style={{ height: rows.length * rowHeight }}>
              {/* Gives the body the width of the header. The rows are out of the flow. */}
              <div aria-hidden className="grid h-0 grid-cols-(--cols)" />
              {mounted.map((index) => {
                const row = rows[index]
                const here = index === cursor.row
                const inside = spans && index >= range.top && index <= range.bottom
                return (
                  <DataGridRow
                    key={row.id}
                    row={row}
                    index={index}
                    height={rowHeight}
                    columns={columns}
                    frozen={frozen}
                    cursorCol={here ? cursor.col : undefined}
                    rangeLeft={inside ? range.left : undefined}
                    rangeRight={inside ? range.right : undefined}
                    editing={here && mode.type === "editing" ? mode : null}
                    checked={checked.has(row.id)}
                  />
                )
              })}
            </div>
            {!rows.length && <p className="sticky left-0 grid h-[72px] w-[100cqw] place-items-center text-ui text-muted-foreground">No rows yet</p>}
          </div>
        </DataGridEditContext>
        <DataGridFooter
          rowCount={rows.length}
          toCheck={total.unsure + total.failed}
          onNext={() => {
            const next = nextToCheck(rows, columns, cursor)
            if (!next) return say("The cells to check are in a hidden column")
            moveTo(next)
            setMode({ type: "answer" })
          }}
          notice={notice}
          onUndo={undo ? undoLast : undefined}
          selection={selection}
          onRun={onRun && askToRun}
          onExport={() => exportCsv(chosen)}
          onDelete={onDeleteRows && (() => {
            onDeleteRows(chosen.map((r) => r.id))
            setChecked(new Set())
            setAnchor(null)
            setUndo(null)
            setNotice({ text: `Deleted ${plural(chosen.length, "row")}` })
            wantFocus.current = true
          })}
          onClear={() => {
            setChecked(new Set())
            setAnchor(null)
            wantFocus.current = true
          }}
        />
      </div>
      <Popover open={answerCell !== null} onOpenChange={(next) => !next && mode.type === "answer" && setMode(IDLE)}>
        {panel && (
          <PopoverContent
            ref={popup}
            anchor={() => scroller.current?.querySelector("[data-cursor]")?.closest("[data-col]") ?? null}
            align="start"
            className="w-80"
            initialFocus={() => popup.current?.querySelector<HTMLElement>("[data-primary]") ?? popup.current ?? true}
            finalFocus={() => scroller.current?.querySelector<HTMLElement>("[data-editor]") ?? scroller.current?.querySelector<HTMLElement>("[data-cursor]") ?? true}
          >
            <PopoverTitle className="text-caption text-muted-foreground">
              {panel.column.label} for {nameOf(panel.row)}
            </PopoverTitle>
            <DataGridAnswer
              column={panel.column}
              cell={answerOf(panel.row, panel.column.id)}
              onEdit={editable ? () => setMode({ type: "editing" }) : undefined}
              canRun={onRun !== undefined}
              onAction={(action) => onAnswer(panel.row, panel.column, action)}
            />
          </PopoverContent>
        )}
      </Popover>
      <DataGridRowSheet
        row={mode.type === "row" ? (cursorRow ?? null) : null}
        columns={columns}
        container={root}
        editable={editable}
        onClose={() => setMode(IDLE)}
        onCommit={(column, value) => cursorRow && writeValue(cursorRow, column, value)}
        onProblem={say}
        canRun={onRun !== undefined}
        onAction={(column, action) => cursorRow && onAnswer(cursorRow, column, action)}
      />
    </DashboardPanel>
  )
}

export { DataGrid, applyChanges, receiveAnswers, sortRows }
export type { DataGridProps }
export type {
  AgentCell,
  GridCellRef,
  GridChange,
  GridColumn,
  GridField,
  GridRow,
  GridRun,
  GridSort,
  GridSource,
  GridValue,
} from "@/components/dashboard/data-grid-model"
