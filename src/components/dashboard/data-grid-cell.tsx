"use client"

import * as React from "react"
import {
  CheckIcon,
  CircleDashedIcon,
  CircleHelpIcon,
  CircleXIcon,
  Clock3Icon,
  LoaderCircleIcon,
  PencilIcon,
  SearchXIcon,
  type LucideIcon,
} from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { NativeSelectOption } from "@/components/ui/native-select"
import {
  answerOf,
  fieldOf,
  formatValue,
  hostOf,
  isAgent,
  parseValue,
  plainText,
  safeUrl,
  valueOf,
  type AgentCell,
  type GridColumn,
  type GridField,
  type GridRow,
  type GridValue,
} from "@/components/dashboard/data-grid-model"
import { cn } from "@/lib/utils"

const MARKS: Record<AgentCell["status"], { label: string; icon: LucideIcon; tone: string }> = {
  empty: { label: "No answer yet", icon: CircleDashedIcon, tone: "text-ink-36" },
  waiting: { label: "Waiting", icon: Clock3Icon, tone: "text-ink-3" },
  working: { label: "Working", icon: LoaderCircleIcon, tone: "text-foreground motion-safe:animate-spin" },
  filled: { label: "Filled", icon: CheckIcon, tone: "text-ink-3" },
  unsure: { label: "Low confidence", icon: CircleHelpIcon, tone: "text-warn" },
  "not-found": { label: "Not found", icon: SearchXIcon, tone: "text-ink-3" },
  failed: { label: "Failed", icon: CircleXIcon, tone: "text-destructive" },
  edited: { label: "Edited by a person", icon: PencilIcon, tone: "text-ink-3" },
}

function AnswerMark({ status, className }: { status: AgentCell["status"]; className?: string }) {
  const { icon: Icon, tone } = MARKS[status]
  return <Icon aria-hidden className={cn("size-3.5 shrink-0", tone, className)} />
}

const initials = (name: string) => {
  const words = name.trim().split(/\s+/)
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1][0] : ""}`
}

/** One value, drawn for its kind. `full` lets long text wrap, for the panel and the row sheet. */
function GridValueView({ field, value, full }: { field: GridField; value: GridValue; full?: boolean }) {
  const fit = full ? "min-w-0 break-words" : "min-w-0 truncate"
  if (value === null) return null
  if (field.type === "choice") return <Badge variant="wash" className="min-w-0 shrink group-hover/row:bg-wash-firm group-data-checked/row:bg-wash-firm"><span className="truncate">{value}</span></Badge>
  if (field.type === "person")
    return (
      <span className="flex min-w-0 items-center gap-1.5">
        <Avatar size="xs" aria-hidden>
          <AvatarFallback className="text-[9px]/none">{initials(String(value))}</AvatarFallback>
        </Avatar>
        <span className={fit}>{value}</span>
      </span>
    )
  if (field.type === "link") {
    const url = safeUrl(String(value))
    if (!url) return <span className={fit}>{value}</span>
    return (
      <a
        href={url.href}
        target="_blank"
        rel="noreferrer"
        tabIndex={full ? undefined : -1}
        dir="rtl"
        className="block w-fit max-w-full min-w-0 truncate rounded-xs underline decoration-rule underline-offset-4 outline-none hover:decoration-current focus-visible:shadow-focus"
      >
        <bdi dir="ltr">{hostOf(url.href)}</bdi>
      </a>
    )
  }
  return <span className={cn(fit, field.type === "number" && "tabular-nums")}>{formatValue(field, value)}</span>
}

type CommitKey = "enter" | "tab" | "shift-tab" | "blur"

type DataGridInputProps = {
  field: GridField
  value: GridValue
  /** The character that started the edit. It replaces the value. */
  draft?: string
  label: string
  /** Takes the focus as soon as it appears. */
  focused?: boolean
  className?: string
  onCommit: (value: GridValue, key: CommitKey) => void
  onCancel?: () => void
  onProblem: (problem: string) => void
}

function DataGridInput({ field, value, draft, label, focused, className, onCommit, onCancel, onProblem }: DataGridInputProps) {
  const ref = React.useRef<HTMLInputElement & HTMLSelectElement>(null)
  const [invalid, setInvalid] = React.useState(false)
  const start = draft ?? plainText(value)

  React.useLayoutEffect(() => {
    const input = ref.current
    if (!focused || !input) return
    input.focus({ preventScroll: true })
    if (draft === undefined && field.type !== "choice" && field.type !== "date") input.select()
  }, [focused, draft, field])

  const commit = (key: CommitKey) => {
    const input = ref.current
    if (!input) return
    const parsed = input.validity.badInput ? ({ ok: false, problem: "Needs a full date" } as const) : parseValue(field, input.value)
    if (parsed.ok) return onCommit(parsed.value, key)
    if (key === "blur") {
      input.value = plainText(value)
      setInvalid(false)
      onProblem(`${parsed.problem}. The old value is back.`)
      onCancel?.()
      return
    }
    setInvalid(true)
    onProblem(parsed.problem)
  }

  const shared = {
    ref,
    "aria-label": label,
    "aria-invalid": invalid || undefined,
    "data-editor": "",
    defaultValue: field.type === "choice" ? plainText(value) : start,
    onBlur: () => commit("blur"),
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.nativeEvent.isComposing) return
      if (event.key === "Enter") {
        event.preventDefault()
        commit("enter")
      } else if (event.key === "Tab" && onCancel) {
        event.preventDefault()
        commit(event.shiftKey ? "shift-tab" : "tab")
      } else if (event.key === "Escape" && onCancel) {
        event.stopPropagation()
        onCancel()
      }
    },
  }

  if (field.type === "choice")
    return (
      <select {...shared} className={cn("dark:scheme-dark", className)} onChange={() => commit("enter")}>
        <NativeSelectOption value="">None</NativeSelectOption>
        {field.options.map((option) => (
          <NativeSelectOption key={option}>{option}</NativeSelectOption>
        ))}
      </select>
    )
  return (
    <input
      {...shared}
      type={field.type === "date" ? "date" : "text"}
      inputMode={field.type === "number" ? "decimal" : field.type === "link" ? "url" : undefined}
      autoComplete="off"
      spellCheck={false}
      onChange={() => setInvalid(false)}
      className={cn("dark:scheme-dark", field.type === "number" && "text-right tabular-nums", className)}
    />
  )
}

type EditContext = Pick<DataGridInputProps, "onCommit" | "onProblem"> & { onCancel: () => void }

/** Only the open editor reads this, so its callbacks can change without rendering a cell. */
const DataGridEditContext = React.createContext<EditContext | null>(null)

function CellEditor(props: Pick<DataGridInputProps, "field" | "value" | "draft" | "label">) {
  const edit = React.useContext(DataGridEditContext)
  if (!edit) return null
  return (
    <DataGridInput
      {...props}
      {...edit}
      focused
      className="absolute inset-0 z-10 size-full bg-card px-2.5 text-title shadow-[inset_0_0_0_2px_var(--grid-pick)] outline-none aria-invalid:shadow-[inset_0_0_0_2px_var(--destructive)] md:text-ui"
    />
  )
}

function AnswerContent({ cell, field, align }: { cell: AgentCell; field: GridField; align?: string }) {
  // The value fades in when it lands, and not when a finished row scrolls into view.
  const [seen, setSeen] = React.useState(cell.status)
  const [landed, setLanded] = React.useState(false)
  if (seen !== cell.status) {
    setSeen(cell.status)
    setLanded(seen === "working")
  }
  const { label } = MARKS[cell.status]
  const quiet = cell.status === "waiting" || cell.status === "not-found" ? label : cell.status === "working" ? (cell.note ?? label) : cell.status === "failed" ? label : null
  return (
    <>
      <span data-mark className="-ml-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-wash-on">
        <AnswerMark status={cell.status} />
      </span>
      {quiet === null && <span className="sr-only">{label}</span>}
      <span
        className={cn(
          "flex min-w-0 flex-1 items-center",
          "value" in cell && align,
          landed && "animate-in duration-[220ms] ease-out-soft fade-in-0 motion-reduce:animate-none"
        )}
      >
        {"value" in cell ? <GridValueView field={field} value={cell.value} /> : <span className="truncate text-muted-foreground">{quiet}</span>}
      </span>
    </>
  )
}

const FIRST = "sticky left-0 z-10 @md/panel:left-12"
const FROZEN = "relative @md/panel:sticky @md/panel:left-(--left) @md/panel:z-10"
/** Where a cell sits when the grid scrolls sideways. `--l<n>` is set on the scroller. */
const stickyProps = (col: number, frozen: number) => ({
  "data-sticky": col < frozen || undefined,
  style: col > 0 && col < frozen ? ({ "--left": `var(--l${col})` } as React.CSSProperties) : undefined,
})
const stickyClass = (col: number, frozen: number) => (col === 0 ? FIRST : col < frozen ? FROZEN : "relative")

type DataGridCellProps = {
  row: GridRow
  column: GridColumn
  col: number
  /** How many leading columns stay in place, the first one included. */
  frozen: number
  /** Names the row for assistive tech. */
  rowLabel: string
  cursor: boolean
  inRange: boolean
  editing: { draft?: string } | null
}

const LINES = "shadow-[inset_-1px_-1px_0_var(--border)]"

const DataGridCell = React.memo(
  function DataGridCell({ row, column, col, frozen, rowLabel, cursor, inRange, editing }: DataGridCellProps) {
    const field = fieldOf(column)
    const value = valueOf(row, column)
    const align = field.type === "number" ? "justify-end text-right" : field.type === "checkbox" ? "justify-center" : undefined
    return (
      <div
        role={col === 0 ? "rowheader" : "gridcell"}
        aria-colindex={col + 2}
        aria-selected={inRange}
        data-col={col}
        data-cursor={cursor || undefined}
        tabIndex={cursor ? 0 : -1}
        {...stickyProps(col, frozen)}
        className={cn(
          "flex min-w-0 items-center gap-1 px-2.5 text-ui outline-none after:pointer-events-none after:absolute after:inset-0 after:opacity-0 after:shadow-[inset_0_0_0_2px_var(--grid-pick)]",
          LINES,
          stickyClass(col, frozen),
          "bg-card group-hover/row:bg-wash-faint group-data-checked/row:bg-wash",
          inRange && "bg-[color-mix(in_srgb,var(--pt-pick)_12%,var(--card))]! forced-colors:bg-[Highlight]!",
          cursor && "group-focus-within/grid:after:opacity-100 group-data-open/grid:after:opacity-100 forced-colors:focus:outline-2 forced-colors:focus:-outline-offset-2",
          col === 0 && "font-medium",
          !isAgent(column) && align
        )}
      >
        {isAgent(column) ? (
          <AnswerContent cell={answerOf(row, column.id)} field={field} align={align} />
        ) : field.type === "checkbox" ? (
          <Checkbox data-toggle tabIndex={-1} aria-label={column.label} checked={value === true} className="after:hidden" />
        ) : (
          <GridValueView field={field} value={value} />
        )}
        {editing && <CellEditor field={field} value={value} draft={editing.draft} label={`${column.label} for ${rowLabel}`} />}
      </div>
    )
  },
  // A row gets a new identity when any of its cells changes, so compare what this cell shows.
  (a, b) =>
    a.column === b.column &&
    a.col === b.col &&
    a.frozen === b.frozen &&
    a.cursor === b.cursor &&
    a.inRange === b.inRange &&
    a.editing === b.editing &&
    a.rowLabel === b.rowLabel &&
    a.row.id === b.row.id &&
    (isAgent(a.column) ? answerOf(a.row, a.column.id) === answerOf(b.row, a.column.id) : valueOf(a.row, a.column) === valueOf(b.row, a.column))
)

type DataGridRowProps = {
  row: GridRow
  index: number
  height: number
  columns: GridColumn[]
  frozen: number
  /** Column of the focused cell when it is in this row, -1 for the checkbox. */
  cursorCol?: number
  /** Selected columns in this row. */
  rangeLeft?: number
  rangeRight?: number
  editing: { draft?: string } | null
  checked: boolean
}

const DataGridRow = React.memo(function DataGridRow({ row, index, height, columns, frozen, cursorCol, rangeLeft, rangeRight, editing, checked }: DataGridRowProps) {
  const label = formatValue(fieldOf(columns[0]), valueOf(row, columns[0])) || `row ${index + 1}`
  return (
    <div
      role="row"
      aria-rowindex={index + 2}
      data-row={index}
      data-checked={checked || undefined}
      className="group/row absolute left-0 grid w-max min-w-full grid-cols-(--cols)"
      style={{ top: index * height, height }}
    >
      <div
        role="gridcell"
        aria-colindex={1}
        aria-selected={checked}
        data-col={-1}
        data-sticky
        className="relative flex items-center bg-card pl-4 shadow-[inset_0_-1px_0_var(--border)] group-hover/row:bg-wash-faint group-data-checked/row:bg-wash @md/panel:sticky @md/panel:left-0 @md/panel:z-10 @md/panel:pl-5"
      >
        <Checkbox data-toggle data-cursor={cursorCol === -1 || undefined} tabIndex={cursorCol === -1 ? 0 : -1} aria-label={`Select ${label}`} checked={checked} />
      </div>
      {columns.map((column, col) => (
        <DataGridCell
          key={column.id}
          row={row}
          column={column}
          col={col}
          frozen={frozen}
          rowLabel={label}
          cursor={cursorCol === col}
          inRange={rangeLeft !== undefined && rangeRight !== undefined && col >= rangeLeft && col <= rangeRight}
          editing={cursorCol === col ? editing : null}
        />
      ))}
      <div aria-hidden className="bg-card shadow-[inset_0_-1px_0_var(--border)] group-hover/row:bg-wash-faint group-data-checked/row:bg-wash" />
    </div>
  )
})

export { AnswerMark, DataGridEditContext, DataGridInput, DataGridRow, GridValueView, LINES, MARKS, stickyClass, stickyProps }
export type { CommitKey }
