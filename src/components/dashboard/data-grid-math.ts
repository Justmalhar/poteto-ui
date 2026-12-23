type Place = { row: number; col: number }
/** Inclusive on all four sides. */
type Range = { top: number; bottom: number; left: number; right: number }

const HEADER_ROW = -1
const GUTTER_COL = -1

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

/** The rows to mount. `keep` stays mounted wherever it is, so the focused cell never leaves the page. */
function rowWindow({ scrollTop, height, rowHeight, count, overscan, keep }: { scrollTop: number; height: number; rowHeight: number; count: number; overscan: number; keep: number }): number[] {
  const first = clamp(Math.floor(scrollTop / rowHeight) - overscan, 0, Math.max(0, count - 1))
  const last = Math.min(count - 1, Math.ceil((scrollTop + height) / rowHeight) - 1 + overscan)
  const rows = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i)
  if (keep >= 0 && keep < count && keep < first) rows.unshift(keep)
  if (keep >= 0 && keep < count && keep > last) rows.push(keep)
  return rows
}

function rangeOf(a: Place, b: Place): Range {
  return {
    top: Math.max(0, Math.min(a.row, b.row)),
    bottom: Math.max(a.row, b.row),
    left: Math.max(0, Math.min(a.col, b.col)),
    right: Math.max(a.col, b.col),
  }
}

type MoveKey = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "Home" | "End" | "PageUp" | "PageDown"
type Bounds = { rows: number; cols: number; page: number; /** The first column a move can reach. */ minCol: number }

const MOVE_KEYS: readonly string[] = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"] satisfies MoveKey[]
const isMoveKey = (key: string): key is MoveKey => MOVE_KEYS.includes(key)

/** Where a key goes. With `jump` (Command or Control) arrows go to the edge, and Home and End to the first and last cell. */
function moveFrom({ row, col }: Place, key: MoveKey, jump: boolean, { rows, cols, page, minCol }: Bounds): Place {
  const lastRow = rows - 1
  const lastCol = cols - 1
  const to = {
    ArrowUp: { row: jump && row > 0 ? 0 : row - 1, col },
    ArrowDown: { row: jump ? lastRow : row + 1, col },
    ArrowLeft: { row, col: jump ? 0 : col - 1 },
    ArrowRight: { row, col: jump ? lastCol : col + 1 },
    Home: { row: jump ? 0 : row, col: 0 },
    End: { row: jump ? lastRow : row, col: lastCol },
    PageUp: { row: Math.max(Math.min(row, 0), row - page), col },
    PageDown: { row: row + page, col },
  }[key]
  return { row: clamp(to.row, HEADER_ROW, lastRow), col: clamp(to.col, minCol, lastCol) }
}

/** Reads tab separated text the way spreadsheets write it: a quoted field may hold tabs, line breaks and doubled quotes. */
function parseTsv(text: string): string[][] {
  const rows: string[][] = [[]]
  let field = ""
  let quoted = false
  const endField = () => {
    rows[rows.length - 1].push(field)
    field = ""
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') field += c
      else if (text[i + 1] === '"') field += text[i++]
      else quoted = false
    } else if (c === '"' && field === "" && closes(text, i)) quoted = true
    else if (c === "\t") endField()
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++
      endField()
      rows.push([])
    } else field += c
  }
  endField()
  // Spreadsheets end a copied block with a line break. It is not another row.
  const last = rows[rows.length - 1]
  if (rows.length > 1 && last.length === 1 && last[0] === "") rows.pop()
  return rows.map((row) => row.map(unmark))
}

/** A quote only opens a field when a closing quote ends that field. Otherwise it is an ordinary character. */
function closes(text: string, open: number) {
  for (let i = open + 1; i < text.length; i++) {
    if (text[i] !== '"') continue
    if (text[i + 1] === '"') i++
    else return i + 1 === text.length || "\t\n\r".includes(text[i + 1])
  }
  return false
}

const quote = (text: string) => `"${text.replaceAll('"', '""')}"`
/**
 * Text that a spreadsheet would run as a formula, such as =IMPORTXML(...), which an agent may have found on a page.
 * Narrower than the CSV rule, because copied cells also go into mail and chat, where '+1 555 0100 would look broken.
 */
const isCall = (text: string) => /^[\s\u200b\ufeff]*[=+\-@＝＋－＠][^]*(\w\(|\|)/.test(text)
/** Undoes the mark that toTsv adds, so a copy inside the grid changes nothing. */
const unmark = (text: string) => (text[0] === "'" && isCall(text.slice(1)) ? text.slice(1) : text)
const tsvField = (text: string) => (/[\t\n\r]|^"/.test(text) ? quote(text) : text)
const toTsv = (block: string[][]) => block.map((line) => line.map((text) => tsvField(isCall(text) ? `'${text}` : text)).join("\t")).join("\n")

/**
 * Spreadsheets run text that starts like a formula, so it gets a leading apostrophe.
 * Real numbers do not: a number cannot carry a formula, and -5 should stay -5.
 */
function csvField(value: string | number | boolean | null): string {
  if (value === null) return ""
  const text = String(value)
  const safe = typeof value === "string" && /^[\s\u200b\ufeff]*[=+\-@＝＋－＠]|^[\t\r\n]/.test(text) ? `'${text}` : text
  return /[",\r\n]/.test(safe) ? quote(safe) : safe
}

const toCsvText = (lines: (string | number | boolean | null)[][]) => lines.map((line) => line.map(csvField).join(",")).join("\r\n")

/**
 * Where each pasted value lands. One value, or a block that divides the selection evenly, repeats to fill it.
 * Any other block starts at the top left of the selection. `cut` counts values that fall outside the grid.
 */
function pastePlan(block: string[][], range: Range, rows: number, cols: number): { cells: (Place & { text: string })[]; cut: number; range: Range } {
  const high = block.length
  const wide = Math.max(...block.map((line) => line.length))
  const spanRows = range.bottom - range.top + 1
  const spanCols = range.right - range.left + 1
  const fills = spanRows % high === 0 && spanCols % wide === 0
  const cells: (Place & { text: string })[] = []
  let cut = 0
  for (let r = 0; r < (fills ? spanRows : high); r++) {
    for (let c = 0; c < (fills ? spanCols : wide); c++) {
      const row = range.top + r
      const col = range.left + c
      if (row >= rows || col >= cols) cut++
      else cells.push({ row, col, text: block[r % high][c % wide] ?? "" })
    }
  }
  return {
    cells,
    cut,
    range: {
      top: range.top,
      left: range.left,
      bottom: Math.min(rows, range.top + (fills ? spanRows : high)) - 1,
      right: Math.min(cols, range.left + (fills ? spanCols : wide)) - 1,
    },
  }
}

/** How far to scroll so that a span is fully in view, given the part of the view that sticky cells cover. */
function scrollFor(scroll: number, view: number, covered: number, start: number, size: number): number {
  if (start < scroll + covered) return Math.max(0, start - covered)
  if (start + size > scroll + view) return Math.min(start - covered, start + size - view)
  return scroll
}

/** The focused cell. The ids say which cell it is, and the numbers say where to go when that cell is gone. */
type Cursor = Place & { rowId: string; columnId: string }

/** Follows the cell when rows or columns move. When it was deleted or hidden, takes the one now in its place. */
function resolveCursor(cursor: Cursor, rowIds: readonly string[], rowAt: ReadonlyMap<string, number>, columnIds: readonly string[]): Cursor {
  const row = cursor.row === HEADER_ROW ? HEADER_ROW : (rowAt.get(cursor.rowId) ?? clamp(cursor.row, Math.min(0, rowIds.length - 1), rowIds.length - 1))
  const found = columnIds.indexOf(cursor.columnId)
  const col = cursor.col === GUTTER_COL ? GUTTER_COL : found >= 0 ? found : clamp(cursor.col, 0, columnIds.length - 1)
  const rowId = rowIds[row] ?? ""
  const columnId = columnIds[col] ?? ""
  return row === cursor.row && col === cursor.col && rowId === cursor.rowId && columnId === cursor.columnId ? cursor : { row, col, rowId, columnId }
}

export { GUTTER_COL, HEADER_ROW, clamp, isMoveKey, moveFrom, parseTsv, pastePlan, rangeOf, resolveCursor, rowWindow, scrollFor, toCsvText, toTsv }
export type { Cursor, Place, Range }
