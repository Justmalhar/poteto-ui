"use client"

import * as React from "react"
import { CheckIcon, PencilIcon, RotateCcwIcon, Undo2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { AnswerMark, DataGridInput, GridValueView, MARKS } from "@/components/dashboard/data-grid-cell"
import { answerOf, fieldOf, hostOf, isAgent, safeUrl, valueOf, type AgentCell, type AgentColumn, type GridColumn, type GridRow, type GridSource, type GridValue } from "@/components/dashboard/data-grid-model"

type AnswerAction = "accept" | "restore" | "rerun"

const RERUN: Record<AgentCell["status"], string> = {
  empty: "Run",
  waiting: "",
  working: "",
  filled: "Rerun",
  unsure: "Rerun",
  "not-found": "Look again",
  failed: "Try again",
  edited: "Replace with a new answer",
}

function Sources({ sources }: { sources: GridSource[] }) {
  return (
    <ul aria-label="Sources" className="flex flex-col gap-1">
      {sources.map((source) => {
        const url = safeUrl(source.url)
        return (
          <li key={source.url} className="rounded-sm bg-wash-faint px-3 py-2">
            {url ? (
              <a href={url.href} target="_blank" rel="noreferrer" className="mb-1 block w-fit rounded-xs text-ui font-medium underline decoration-rule underline-offset-4 outline-none hover:decoration-current focus-visible:shadow-focus">
                {source.title}
              </a>
            ) : (
              <span className="text-ui font-medium">{source.title}</span>
            )}
            <span dir="rtl" className="block w-fit max-w-full truncate text-caption text-muted-foreground">
              <bdi dir="ltr">{hostOf(source.url)}</bdi>
            </span>
            {source.quote && <q className="mt-1 block text-caption text-pretty text-ink-3">{source.quote}</q>}
          </li>
        )
      })}
    </ul>
  )
}

type AnswerProps = {
  column: AgentColumn
  cell: AgentCell
  canRun: boolean
  /** Left out when the grid is read only. */
  onEdit?: () => void
  onAction: (action: AnswerAction) => void
}

/** The answer, why the agent gave it, where it read it, and what a person can do next. */
function DataGridAnswer({ column, cell, canRun, onEdit, onAction }: AnswerProps) {
  const field = column.answer
  const rerun = canRun ? RERUN[cell.status] : ""
  const primary = cell.status === "unsure" && onEdit ? "accept" : cell.status === "failed" || cell.status === "empty" ? "rerun" : null
  const reason = cell.status === "failed" ? cell.error : cell.status === "working" ? cell.note : "reason" in cell ? cell.reason : undefined
  const sources = "sources" in cell ? cell.sources : undefined
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-col gap-1.5">
        {"value" in cell && (
          <div className="text-title font-medium">
            <GridValueView field={field} value={cell.value} full />
          </div>
        )}
        <p className="flex items-center gap-1.5 text-caption font-medium">
          <AnswerMark status={cell.status} />
          {MARKS[cell.status].label}
        </p>
        {reason && <p className="text-ui font-normal text-pretty text-ink-3">{reason}</p>}
      </div>
      {!!sources?.length && <Sources sources={sources} />}
      {cell.status === "edited" && cell.was && (
        <div className="rounded-sm bg-wash-faint px-3 py-2">
          <p className="text-caption text-muted-foreground">The agent answered</p>
          <div className="mt-0.5 text-ui font-medium">
            <GridValueView field={field} value={cell.was.value} full />
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {cell.status === "unsure" && onEdit && (
          <Button data-primary size="sm" onClick={() => onAction("accept")}>
            <CheckIcon aria-hidden data-icon="inline-start" />
            Accept
          </Button>
        )}
        {cell.status === "edited" && cell.was && onEdit && (
          <Button variant="secondary" size="sm" onClick={() => onAction("restore")}>
            <Undo2Icon aria-hidden data-icon="inline-start" />
            Use the agent&apos;s answer
          </Button>
        )}
        {rerun && (
          <Button data-primary={primary === "rerun" || undefined} variant={primary === "rerun" ? "default" : "secondary"} size="sm" onClick={() => onAction("rerun")}>
            <RotateCcwIcon aria-hidden data-icon="inline-start" />
            {rerun}
          </Button>
        )}
        {onEdit && (
          <Button variant="secondary" size="sm" onClick={onEdit}>
            <PencilIcon aria-hidden data-icon="inline-start" />
            Edit
          </Button>
        )}
      </div>
    </div>
  )
}

const INPUT =
  "h-9 w-full min-w-0 rounded-sm bg-transparent px-3 text-left text-title shadow-ring outline-none focus-visible:shadow-focus aria-invalid:shadow-[0_0_0_1px_var(--destructive)] pointer-coarse:h-11 md:text-label"

type RowSheetProps = {
  row: GridRow | null
  columns: GridColumn[]
  container: React.RefObject<HTMLElement | null>
  editable: boolean
  onClose: () => void
  onCommit: (column: GridColumn, value: GridValue) => void
  onProblem: (problem: string) => void
  canRun: boolean
  onAction: (column: AgentColumn, action: AnswerAction) => void
}

type FieldProps = Omit<RowSheetProps, "row" | "columns" | "container" | "onClose"> & { row: GridRow; column: GridColumn }

function SheetField({ row, column, editable, onCommit, onProblem, canRun, onAction }: FieldProps) {
  const [editing, setEditing] = React.useState(false)
  const editButton = React.useRef<HTMLDivElement>(null)
  const field = fieldOf(column)
  const value = valueOf(row, column)
  const stop = () => {
    setEditing(false)
    // The input goes away, so focus goes to the field it belonged to.
    editButton.current?.focus()
  }
  return (
    <div ref={editButton} role="group" tabIndex={-1} aria-label={column.label} className="flex flex-col gap-1.5 outline-none">
      <span aria-hidden className="text-caption text-muted-foreground">
        {column.label}
      </span>
      {isAgent(column) && !editing ? (
        <DataGridAnswer column={column} cell={answerOf(row, column.id)} canRun={canRun} onAction={(action) => onAction(column, action)} onEdit={editable ? () => setEditing(true) : undefined} />
      ) : field.type === "checkbox" && !isAgent(column) ? (
        <Checkbox aria-label={column.label} checked={value === true} disabled={!editable} onCheckedChange={(on) => onCommit(column, on)} />
      ) : editable ? (
        <DataGridInput
          field={field}
          value={value}
          label={column.label}
          focused={editing}
          className={INPUT}
          onProblem={onProblem}
          onCancel={editing ? stop : undefined}
          onCommit={(next, key) => {
            onCommit(column, next)
            if (editing && key === "blur") setEditing(false)
            else if (editing) stop()
          }}
        />
      ) : (
        <GridValueView field={field} value={value} full />
      )}
    </div>
  )
}

/** One row as a sheet of fields, for a grid too narrow to read across. */
function DataGridRowSheet({ row, columns, container, onClose, ...rest }: RowSheetProps) {
  // Keep the last row on screen while the sheet slides out.
  const [shown, setShown] = React.useState(row)
  if (row && row !== shown) setShown(row)
  const current = row ?? shown
  // Focus starts on the sheet: a focused field would open the phone keyboard over it.
  const popup = React.useRef<HTMLDivElement>(null)
  return (
    <Sheet open={row !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent ref={popup} initialFocus={popup} container={container} side="bottom" className="gap-0 p-0">
        {current && (
          <>
            <SheetHeader className="p-5 pb-4">
              <SheetTitle className="break-words">{String(valueOf(current, columns[0]) ?? "Untitled row")}</SheetTitle>
              <SheetDescription className="sr-only">Every field in this row</SheetDescription>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-5 pt-1 pb-5">
              {columns.map((column) => (
                <SheetField key={`${current.id} ${column.id}`} row={current} column={column} {...rest} />
              ))}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export { DataGridAnswer, DataGridRowSheet }
export type { AnswerAction }
