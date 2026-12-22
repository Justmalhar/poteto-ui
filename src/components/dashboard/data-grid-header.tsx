"use client"

import * as React from "react"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CalendarIcon,
  ChevronDownIcon,
  CircleChevronDownIcon,
  EyeOffIcon,
  FlaskConicalIcon,
  HashIcon,
  LinkIcon,
  PinIcon,
  PinOffIcon,
  PlayIcon,
  RotateCcwIcon,
  SparklesIcon,
  SquareCheckIcon,
  UnfoldHorizontalIcon,
  FoldHorizontalIcon,
  TypeIcon,
  UserRoundIcon,
  type LucideIcon,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LINES, stickyClass, stickyProps } from "@/components/dashboard/data-grid-cell"
import { fieldOf, isAgent, type GridColumn, type GridField, type Tally } from "@/components/dashboard/data-grid-model"
import { cn } from "@/lib/utils"

const FIELD_ICON: Record<GridField["type"], LucideIcon> = {
  text: TypeIcon,
  number: HashIcon,
  choice: CircleChevronDownIcon,
  date: CalendarIcon,
  link: LinkIcon,
  person: UserRoundIcon,
  checkbox: SquareCheckIcon,
}

const MIN_WIDTH = 88
const STEP = 16
const count = new Intl.NumberFormat("en-US")
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

type HeaderAction = "run-empty" | "run-sample" | "run-all" | "run-all-and-edits" | "sort-up" | "sort-down" | "freeze" | "hide"

type DataGridHeaderCellProps = {
  column: GridColumn
  col: number
  frozen: number
  width: number
  cursor: boolean
  sorted: "up" | "down" | null
  /** Given for an agent column that can run. */
  tally?: Tally
  onAction: (action: HeaderAction) => void
  onResize: (width: number, done: boolean) => void
}

function RunItems({ tally, cost, onAction }: { tally: Tally; cost?: number; onAction: DataGridHeaderCellProps["onAction"] }) {
  const all = tally.empty + tally.filled + tally.unsure + tally["not-found"] + tally.failed
  const about = (cells: number) => (cost === undefined ? null : <span className="ms-auto ps-4 text-caption text-muted-foreground tabular-nums">{dollars.format(cells * cost)}</span>)
  return (
    <DropdownMenuGroup>
      <DropdownMenuItem disabled={!tally.empty} onClick={() => onAction("run-empty")}>
        <PlayIcon aria-hidden />
        {tally.empty ? `Run ${count.format(tally.empty)} empty` : "No empty cells"}
        {tally.empty > 0 && about(tally.empty)}
      </DropdownMenuItem>
      {tally.empty > 5 && (
        <DropdownMenuItem onClick={() => onAction("run-sample")}>
          <FlaskConicalIcon aria-hidden />
          Try 5 first
          {about(5)}
        </DropdownMenuItem>
      )}
      <DropdownMenuItem disabled={!all} onClick={() => onAction("run-all")}>
        <RotateCcwIcon aria-hidden />
        {tally.edited ? `Run all, keep ${count.format(tally.edited)} ${tally.edited === 1 ? "edit" : "edits"}` : "Run all"}
        {about(all)}
      </DropdownMenuItem>
      {tally.edited > 0 && (
        <DropdownMenuItem variant="destructive" onClick={() => onAction("run-all-and-edits")}>
          <RotateCcwIcon aria-hidden />
          Run all, replace {tally.edited === 1 ? "the edit" : "edits"}
          {about(all + tally.edited)}
        </DropdownMenuItem>
      )}
    </DropdownMenuGroup>
  )
}

function DataGridHeaderCell({ column, col, frozen, width, cursor, sorted, tally, onAction, onResize }: DataGridHeaderCellProps) {
  const agent = isAgent(column)
  const Icon = agent ? SparklesIcon : FIELD_ICON[column.type]
  const SortIcon = sorted === "up" ? ArrowUpIcon : ArrowDownIcon
  const right = fieldOf(column).type === "number"
  const drag = React.useRef<{ x: number; width: number } | null>(null)
  const widthAt = (event: React.PointerEvent) => Math.max(MIN_WIDTH, Math.round((drag.current?.width ?? width) + event.clientX - (drag.current?.x ?? event.clientX)))

  return (
    <div
      role="columnheader"
      aria-colindex={col + 2}
      aria-sort={sorted ? (sorted === "up" ? "ascending" : "descending") : "none"}
      data-col={col}
      {...stickyProps(col, frozen)}
      className={cn("group/head flex min-w-0 bg-card", LINES, stickyClass(col, frozen))}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          data-cursor={cursor || undefined}
          tabIndex={cursor ? 0 : -1}
          className={cn(
            "mr-px mb-px flex min-w-0 flex-1 items-center gap-1.5 px-2.5 text-caption font-medium text-muted-foreground outline-none transition-colors duration-[160ms] hover:text-foreground focus-visible:text-foreground focus-visible:shadow-[inset_0_0_0_2px_var(--grid-pick)] aria-expanded:bg-wash aria-expanded:text-foreground motion-reduce:transition-none",
            right && "flex-row-reverse"
          )}
        >
          <Icon aria-hidden className={cn("size-3.5 shrink-0", agent ? "text-foreground" : "text-ink-3")} />
          <span className="truncate">{column.label}</span>
          {sorted && <SortIcon aria-hidden className="size-3.5 shrink-0 text-foreground" />}
          <ChevronDownIcon
            aria-hidden
            className={cn("absolute box-content size-3.5 bg-card px-1 opacity-0 transition-opacity duration-[160ms] group-hover/head:opacity-100 group-has-focus-visible/head:opacity-100 group-has-aria-expanded/head:bg-wash group-has-aria-expanded/head:opacity-100 motion-reduce:transition-none", right ? "left-1.5" : "right-1.5")}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-72">
          {agent && (
            <>
              <div className="px-2.5 pt-1.5 pb-2">
                <p className="text-caption text-muted-foreground">Question</p>
                <p className="mt-0.5 text-ui text-pretty">{column.question}</p>
              </div>
              {tally && <RunItems tally={tally} cost={column.costPerCell} onAction={onAction} />}
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => onAction("sort-up")}>
              <ArrowUpIcon aria-hidden />
              Sort ascending
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction("sort-down")}>
              <ArrowDownIcon aria-hidden />
              Sort descending
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem closeOnClick={false} onClick={() => onResize(width + STEP, true)}>
              <UnfoldHorizontalIcon aria-hidden />
              Wider
              <DropdownMenuShortcut>Alt →</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem closeOnClick={false} disabled={width <= MIN_WIDTH} onClick={() => onResize(Math.max(MIN_WIDTH, width - STEP), true)}>
              <FoldHorizontalIcon aria-hidden />
              Narrower
              <DropdownMenuShortcut>Alt ←</DropdownMenuShortcut>
            </DropdownMenuItem>
            {col > 0 && (
              <>
                <DropdownMenuItem onClick={() => onAction("freeze")}>
                  {column.frozen ? <PinOffIcon aria-hidden /> : <PinIcon aria-hidden />}
                  {column.frozen ? "Unfreeze" : "Freeze"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onAction("hide")}>
                  <EyeOffIcon aria-hidden />
                  Hide
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <span
        aria-hidden
        className="absolute inset-y-0 right-0 z-10 w-2.5 cursor-col-resize touch-none after:absolute after:inset-y-1.5 after:right-0 after:w-0.5 after:rounded-full after:bg-ink-52 after:opacity-0 after:transition-opacity after:duration-[160ms] hover:after:opacity-100 active:after:opacity-100 motion-reduce:after:transition-none"
        onPointerDown={(event) => {
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
          drag.current = { x: event.clientX, width }
        }}
        onPointerMove={(event) => drag.current && onResize(widthAt(event), false)}
        onPointerUp={(event) => {
          if (drag.current) onResize(widthAt(event), true)
          drag.current = null
        }}
        onPointerCancel={() => {
          if (drag.current) onResize(drag.current.width, true)
          drag.current = null
        }}
      />
    </div>
  )
}

export { DataGridHeaderCell, FIELD_ICON, MIN_WIDTH, STEP }
export type { HeaderAction }
