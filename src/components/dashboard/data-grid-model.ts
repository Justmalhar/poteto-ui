type GridValue = string | number | boolean | null

/** What a value is. It decides how the value is drawn, typed, pasted and sorted. */
type GridField =
  | { type: "text" }
  | { type: "number"; format?: Intl.NumberFormatOptions }
  | { type: "choice"; options: string[] }
  /** Stored as YYYY-MM-DD. */
  | { type: "date" }
  | { type: "link" }
  | { type: "person" }
  | { type: "checkbox" }

type GridColumn = {
  id: string
  label: string
  width?: number
  hidden?: boolean
  /** Keeps the column beside the first one while the rest scroll. The first column always stays. */
  frozen?: boolean
} & (
  | GridField
  /** The agent answers `question` once per row. `answer` is the kind of value it gives back. */
  | { type: "agent"; question: string; answer: GridField; /** Dollars, for the estimate beside each run. */ costPerCell?: number }
)

type AgentColumn = Extract<GridColumn, { type: "agent" }>

type GridSource = { title: string; url: string; /** The words on the page that support the value. */ quote?: string }
type Evidence = { reason?: string; sources?: GridSource[] }
type Answered = ({ status: "filled" | "unsure"; value: GridValue }) & Evidence

/** Everything a cell in an agent column can be. A cell without an entry is empty. */
type AgentCell =
  | { status: "empty" }
  | { status: "waiting" }
  | { status: "working"; /** What the agent is doing now, such as "Reading the careers page". */ note?: string }
  | Answered
  | ({ status: "not-found" } & Evidence)
  | { status: "failed"; error: string }
  | { status: "edited"; value: GridValue; /** The answer the person replaced. */ was?: Answered }

type GridRow = {
  id: string
  /** Values in plain columns, by column id. */
  values: Record<string, GridValue>
  /** Cells in agent columns, by column id. */
  answers?: Record<string, AgentCell>
}

type GridSort = { columnId: string; desc: boolean } | null
type GridCellRef = { rowId: string; columnId: string }
type GridChange = GridCellRef & ({ value: GridValue } | { answer: AgentCell })

/** Progress of the current run, as the backend reports it. */
type GridRun = { status: "running" | "paused" | "done"; done: number; total: number; /** Dollars spent so far. */ cost: number }

const EMPTY: AgentCell = { status: "empty" }

const isAgent = (column: GridColumn): column is AgentColumn => column.type === "agent"
const fieldOf = (column: GridColumn): GridField => (column.type === "agent" ? column.answer : column)
const answerOf = (row: GridRow, columnId: string): AgentCell => row.answers?.[columnId] ?? EMPTY
const isPending = (cell: AgentCell) => cell.status === "waiting" || cell.status === "working"

function valueOf(row: GridRow, column: GridColumn): GridValue {
  if (!isAgent(column)) return row.values[column.id] ?? null
  const cell = answerOf(row, column.id)
  return "value" in cell ? cell.value : null
}

/** A cell typed by a person. It remembers the agent's answer, so they can go back to it. */
function editedCell(before: AgentCell, value: GridValue): AgentCell {
  if (value === null) return EMPTY
  const was = before.status === "edited" ? before.was : before.status === "filled" || before.status === "unsure" ? before : undefined
  return { status: "edited", value, was }
}

const changeFor = (row: GridRow, column: GridColumn, value: GridValue): GridChange =>
  isAgent(column)
    ? { rowId: row.id, columnId: column.id, answer: editedCell(answerOf(row, column.id), value) }
    : { rowId: row.id, columnId: column.id, value }

/** The change that puts a cell back. A cell that was waiting goes back to empty, because its place in the queue is gone. */
function inverseOf(rows: ReadonlyMap<string, GridRow>, change: GridChange): GridChange {
  const { rowId, columnId } = change
  const row = rows.get(rowId)
  if (!("answer" in change)) return { rowId, columnId, value: row?.values[columnId] ?? null }
  const before = row ? answerOf(row, columnId) : EMPTY
  return { rowId, columnId, answer: isPending(before) ? EMPTY : before }
}

/** True while the cell still holds what the change wrote, so an undo cannot erase something newer. */
function stillHolds(row: GridRow | undefined, change: GridChange) {
  if (!row) return false
  return "answer" in change ? answerOf(row, change.columnId) === change.answer : (row.values[change.columnId] ?? null) === change.value
}

/** Writes a person's changes. Rows that did not change keep their identity, which is what keeps the grid fast. */
function applyChanges(rows: GridRow[], changes: GridChange[]): GridRow[] {
  const byRow = new Map<string, GridChange[]>()
  for (const change of changes) byRow.set(change.rowId, [...(byRow.get(change.rowId) ?? []), change])
  if (!byRow.size) return rows
  return rows.map((row) => {
    const mine = byRow.get(row.id)
    if (!mine) return row
    const next = { ...row, values: { ...row.values }, answers: { ...row.answers } }
    for (const change of mine) {
      if ("answer" in change) next.answers[change.columnId] = change.answer
      else next.values[change.columnId] = change.value
    }
    return next
  })
}

/** Writes what the agent sends. An answer that arrives after a person typed in the cell, or cleared it, is dropped. */
function receiveAnswers(rows: GridRow[], answers: (GridCellRef & { answer: AgentCell })[]): GridRow[] {
  const wanted = new Set(answers.map((a) => a.rowId))
  const byId = new Map(rows.filter((row) => wanted.has(row.id)).map((row) => [row.id, row]))
  return applyChanges(rows, answers.filter((a) => {
    const row = byId.get(a.rowId)
    return row && isPending(answerOf(row, a.columnId))
  }))
}

type RunScope = "empty" | "all" | "all-and-edits" | "failed"

/** The cells a run covers. Cells already in the queue are left alone, and a person's edit is only covered by "all-and-edits". */
function runTargets(rows: GridRow[], columns: GridColumn[], scope: RunScope): GridCellRef[] {
  const agents = columns.filter(isAgent)
  return rows.flatMap((row) =>
    agents
      .filter((column) => {
        const cell = answerOf(row, column.id)
        if (scope === "empty" || scope === "failed") return cell.status === scope
        return !isPending(cell) && (cell.status !== "edited" || scope === "all-and-edits")
      })
      .map((column) => ({ rowId: row.id, columnId: column.id }))
  )
}

type Tally = Record<AgentCell["status"], number>

function tallyColumn(rows: GridRow[], columnId: string): Tally {
  const tally: Tally = { empty: 0, waiting: 0, working: 0, filled: 0, unsure: 0, "not-found": 0, failed: 0, edited: 0 }
  for (const row of rows) tally[answerOf(row, columnId).status]++
  return tally
}

const needsLook = (cell: AgentCell) => cell.status === "unsure" || cell.status === "failed"

/** The next low confidence or failed cell after a place, in reading order, starting again at the top. */
function nextToCheck(rows: GridRow[], columns: GridColumn[], from: { row: number; col: number }): { row: number; col: number } | null {
  const width = columns.length
  const total = rows.length * width
  const start = Math.max(0, from.row) * width + Math.max(0, from.col)
  for (let step = 1; step <= total; step++) {
    const at = (start + step) % total
    const row = Math.floor(at / width)
    const col = at % width
    if (isAgent(columns[col]) && needsLook(answerOf(rows[row], columns[col].id))) return { row, col }
  }
  return null
}

const collator = new Intl.Collator("en-US", { numeric: true, sensitivity: "base" })

/** Call this from `onSortChange`. The grid shows rows in the order it gets, so rows do not jump while cells fill. */
function sortRows(rows: GridRow[], column: GridColumn, desc: boolean): GridRow[] {
  const sign = desc ? -1 : 1
  return rows
    .map((row) => ({ row, value: valueOf(row, column) }))
    .sort((a, b) => {
      // Blank cells stay at the bottom in both directions.
      if (a.value === null || b.value === null) return Number(a.value === null) - Number(b.value === null)
      return sign * (typeof a.value === "string" ? collator.compare(a.value, String(b.value)) : Number(a.value) - Number(b.value))
    })
    .map((entry) => entry.row)
}

/** A link a person can open, or null. Only http and https pass. */
function safeUrl(value: string): URL | null {
  if (!URL.canParse(value)) return null
  const url = new URL(value)
  return url.protocol === "http:" || url.protocol === "https:" ? url : null
}

const hostOf = (value: string) => safeUrl(value)?.host.replace(/^www\./, "") ?? value

type Parsed = { ok: true; value: GridValue } | { ok: false; problem: string }

const NUMBER = /^-?(\d+|\d{1,3}(,\d{3})+)?(\.\d+)?$/
const YES = ["true", "yes", "1"]
const NO = ["false", "no", "0"]

/** Reads typed or pasted text as the kind of value a column holds. Anything ambiguous is refused, never guessed. */
function parseValue(field: GridField, raw: string): Parsed {
  const text = raw.trim()
  const ok = (value: GridValue): Parsed => ({ ok: true, value })
  if (text === "") return ok(null)
  switch (field.type) {
    case "number": {
      const plain = text.replace(/^(-?)[$€£]/, "$1")
      return NUMBER.test(plain) && /\d/.test(plain) ? ok(Number(plain.replaceAll(",", ""))) : { ok: false, problem: "Needs a number, such as 1,250" }
    }
    case "date": {
      const date = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00:00Z`) : null
      return date && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text) ? ok(text) : { ok: false, problem: "Needs a date, such as 2026-03-12" }
    }
    case "choice": {
      const option = field.options.find((o) => o.toLowerCase() === text.toLowerCase())
      return option ? ok(option) : { ok: false, problem: `Needs one of: ${field.options.join(", ")}` }
    }
    case "checkbox": {
      const word = text.toLowerCase()
      return YES.includes(word) ? ok(true) : NO.includes(word) ? ok(false) : { ok: false, problem: "Needs yes or no" }
    }
    case "link": {
      const url = safeUrl(text) ?? (/^[^\s:/]+\.[^\s:/]+(\/\S*)?$/.test(text) ? safeUrl(`https://${text}`) : null)
      return url ? ok(url.href) : { ok: false, problem: "Needs a web address" }
    }
    default:
      return ok(raw)
  }
}

/** The value as plain text, for copying, exporting and the start of an edit. `parseValue` reads it back. */
const plainText = (value: GridValue) => (value === null ? "" : String(value))

const numbers = new WeakMap<GridField, Intl.NumberFormat>()
const dates = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })

function formatValue(field: GridField, value: GridValue): string {
  if (value === null) return ""
  if (field.type === "number" && typeof value === "number") {
    let format = numbers.get(field)
    if (!format) numbers.set(field, (format = new Intl.NumberFormat("en-US", field.format)))
    return format.format(value)
  }
  if (field.type === "date" && parseValue(field, String(value)).ok) return dates.format(new Date(`${value}T00:00:00Z`))
  if (field.type === "link") return hostOf(String(value))
  if (typeof value === "boolean") return value ? "Yes" : "No"
  return String(value)
}

export {
  answerOf,
  applyChanges,
  changeFor,
  editedCell,
  fieldOf,
  formatValue,
  hostOf,
  inverseOf,
  isAgent,
  isPending,
  needsLook,
  nextToCheck,
  parseValue,
  plainText,
  receiveAnswers,
  runTargets,
  safeUrl,
  sortRows,
  stillHolds,
  tallyColumn,
  valueOf,
}
export type {
  AgentCell,
  AgentColumn,
  Answered,
  GridCellRef,
  GridChange,
  GridColumn,
  GridField,
  GridRow,
  GridRun,
  GridSort,
  GridSource,
  GridValue,
  RunScope,
  Tally,
}
