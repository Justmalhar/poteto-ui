"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, SearchIcon, SearchXIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DataTableColumnMenu,
  DataTableDensityToggle,
  DataTablePagination,
  DataTableSelectionBar,
  type DataTableDensity,
} from "@/components/dashboard/data-table-controls"
import { cn } from "@/lib/utils"

type DataTableColumn<T> = {
  id: string
  header: string
  /** Raw value used to sort and to match the search. */
  value?: (row: T) => string | number
  /** Renders the cell. Falls back to the raw value. */
  cell?: (row: T) => React.ReactNode
  sortable?: boolean
  align?: "left" | "right" | "center"
  width?: number | string
  /** Whether the column menu can hide it. Defaults to true. */
  hideable?: boolean
  defaultHidden?: boolean
}

type DataTableSort = { id: string; desc: boolean } | null

type DataTableProps<T> = Omit<React.ComponentProps<"div">, "children"> & {
  columns: DataTableColumn<T>[]
  data: T[]
  getRowId: (row: T) => string
  /** Names the table for assistive tech. */
  label: string
  loading?: boolean
  selectable?: boolean
  /** Bulk actions shown in the selection bar. */
  bulkActions?: (selected: T[], clear: () => void) => React.ReactNode
  searchable?: boolean
  searchPlaceholder?: string
  defaultSort?: DataTableSort
  density?: DataTableDensity
  defaultDensity?: DataTableDensity
  onDensityChange?: (density: DataTableDensity) => void
  defaultPageSize?: number
  pageSizes?: number[]
  /** Extra controls on the toolbar, before the column menu. */
  toolbar?: React.ReactNode
  empty?: { title: string; description?: string }
  minWidth?: number
  /** Called when a row is clicked outside its own controls. Keep a focusable control in the row for keyboard users. */
  onRowClick?: (row: T) => void
}

const ALIGN = { left: "text-left", right: "text-right", center: "text-center" } as const
const SORT_LABEL = { asc: "ascending", desc: "descending" } as const

function DataTable<T>({
  columns,
  data,
  getRowId,
  label,
  loading = false,
  selectable = false,
  bulkActions,
  searchable = true,
  searchPlaceholder = "Search",
  defaultSort = null,
  density: densityProp,
  defaultDensity = "comfortable",
  onDensityChange,
  defaultPageSize = 10,
  pageSizes = [10, 25, 50],
  toolbar,
  onRowClick,
  empty = { title: "Nothing here yet", description: "Rows appear here as soon as there is data." },
  minWidth = 640,
  className,
  ...props
}: DataTableProps<T>) {
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<DataTableSort>(defaultSort)
  const [hidden, setHidden] = React.useState(() => new Set(columns.filter((c) => c.hideable !== false && c.defaultHidden).map((c) => c.id)))
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set())
  const [page, setPage] = React.useState(0)
  const [pageSize, setPageSize] = React.useState(defaultPageSize)
  const [densityState, setDensityState] = React.useState(defaultDensity)
  const density = densityProp ?? densityState

  const shownColumns = columns.filter((c) => c.hideable === false || !hidden.has(c.id))
  const visible = shownColumns.length ? shownColumns : columns.slice(0, 1)
  const hiddenColumns = new Set(hidden)
  for (const column of visible) hiddenColumns.delete(column.id)
  const q = query.trim().toLowerCase()
  const filtered = q
    ? data.filter((row) => columns.some((c) => c.value && String(c.value(row)).toLowerCase().includes(q)))
    : data
  const sortCol = sort && columns.find((c) => c.id === sort.id)
  const rows = sortCol?.value
    ? [...filtered].sort((a, b) => {
        const x = sortCol.value!(a)
        const y = sortCol.value!(b)
        const d = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "en-US")
        return sort?.desc ? -d : d
      })
    : filtered
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, pages - 1)
  const pageRows = rows.slice(current * pageSize, (current + 1) * pageSize)
  const pageIds = pageRows.map(getRowId)
  const pageSelected = pageIds.filter((id) => selected.has(id)).length
  const selectedRows = data.filter((r) => selected.has(getRowId(r)))

  const setDensity = (d: DataTableDensity) => {
    setDensityState(d)
    onDensityChange?.(d)
  }
  const toggleSort = (id: string) =>
    setSort((s) => (s?.id !== id ? { id, desc: false } : s.desc ? null : { id, desc: true }))
  const toggleRow = (id: string, on: boolean) =>
    setSelected((s) => {
      const next = new Set(s)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  const togglePage = (on: boolean) =>
    setSelected((s) => {
      const next = new Set(s)
      for (const id of pageIds) {
        if (on) next.add(id)
        else next.delete(id)
      }
      return next
    })
  const clear = () => setSelected(new Set())
  const colSpan = Math.max(1, visible.length + (selectable ? 1 : 0))
  const cellPad = density === "compact" ? "h-8 py-1" : "h-11 py-2"

  return (
    <div data-slot="data-table" data-density={density} className={cn("@container/table flex min-w-0 flex-col gap-3", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2">
        {searchable && (
          <InputGroup className="h-8 min-w-0 flex-1 basis-40 @lg/table:max-w-64">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(0)
              }}
              className="text-ui md:text-ui [&::-webkit-search-cancel-button]:hidden"
            />
          </InputGroup>
        )}
        {toolbar}
        <div className="ml-auto flex items-center gap-1.5 self-start">
          <DataTableColumnMenu
            columns={columns.filter((c) => c.hideable !== false)}
            hidden={hiddenColumns}
            lockedColumn={visible.length === 1 ? visible[0].id : undefined}
            onToggle={(id, show) =>
              setHidden((h) => {
                const next = new Set(h)
                if (show) next.delete(id)
                else next.add(id)
                return next
              })
            }
          />
          <DataTableDensityToggle value={density} onValueChange={setDensity} />
        </div>
      </div>

      {selectable && (
        <DataTableSelectionBar count={selectedRows.length} onClear={clear}>
          {bulkActions?.(selectedRows, clear)}
        </DataTableSelectionBar>
      )}

      <div className="min-w-0 overflow-hidden rounded-sm shadow-ring">
        <Table aria-label={label} aria-busy={loading || undefined} style={{ minWidth }} className={cn(density === "compact" && "text-caption")}>
          <TableHeader>
            <TableRow>
              {selectable && (
                <TableHead className="w-10 pl-3">
                  <Checkbox
                    aria-label="Select all rows on this page"
                    checked={pageRows.length > 0 && pageSelected === pageRows.length}
                    indeterminate={pageSelected > 0 && pageSelected < pageRows.length}
                    disabled={loading || pageRows.length === 0}
                    onCheckedChange={(on) => togglePage(on)}
                  />
                </TableHead>
              )}
              {visible.map((c) => {
                const dir = sort?.id === c.id ? (sort.desc ? "desc" : "asc") : null
                const Icon = dir === "asc" ? ArrowUpIcon : dir === "desc" ? ArrowDownIcon : ArrowUpDownIcon
                return (
                  <TableHead
                    key={c.id}
                    aria-sort={c.sortable ? (dir ? SORT_LABEL[dir] : "none") : undefined}
                    style={{ width: c.width }}
                    className={cn(ALIGN[c.align ?? "left"], c.sortable && "px-1.5")}
                  >
                    {c.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(c.id)}
                        className={cn(
                          "group/sort focus-ring inline-flex h-7 items-center gap-1 rounded-full px-1.5 outline-none transition-colors duration-[160ms] hover:bg-wash hover:text-foreground",
                          dir && "text-foreground",
                          c.align === "right" && "flex-row-reverse"
                        )}
                      >
                        {c.header}
                        <Icon aria-hidden className={cn("size-3.5", dir ? "text-foreground" : "text-ink-52 group-hover/sort:text-ink-3")} />
                      </button>
                    ) : (
                      c.header
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading &&
              Array.from({ length: Math.min(pageSize, 6) }, (_, i) => (
                <TableRow key={i} className="hover:bg-transparent">
                  {selectable && (
                    <TableCell className={cn(cellPad, "pr-0 pl-3")}>
                      <Skeleton className="size-[18px] rounded-xs" />
                    </TableCell>
                  )}
                  {visible.map((c, j) => (
                    <TableCell key={c.id} className={cellPad}>
                      <Skeleton className={cn("h-3 rounded-full", c.align === "right" && "ml-auto", "max-w-28", ["w-3/5", "w-4/5", "w-2/3", "w-full"][(i + j) % 4])} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            {!loading &&
              pageRows.map((row) => {
                const id = getRowId(row)
                const on = selected.has(id)
                return (
                  <TableRow
                    key={id}
                    data-state={on ? "selected" : undefined}
                    className={cn(onRowClick && "cursor-pointer")}
                    onClick={
                      onRowClick &&
                      ((e) => {
                        if ((e.target as HTMLElement).closest("button, a, input, label, [role=checkbox], [role=menuitem]")) return
                        onRowClick(row)
                      })
                    }
                  >
                    {selectable && (
                      <TableCell className={cn(cellPad, "pl-3")}>
                        <Checkbox aria-label={`Select row ${id}`} checked={on} onCheckedChange={(v) => toggleRow(id, v)} />
                      </TableCell>
                    )}
                    {visible.map((c) => (
                      <TableCell key={c.id} className={cn(cellPad, ALIGN[c.align ?? "left"], c.align === "right" && "tabular-nums")}>
                        {c.cell ? c.cell(row) : c.value ? String(c.value(row)) : null}
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })}
            {!loading && pageRows.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={colSpan} className="p-0">
                  <Empty className="sticky left-0 w-[min(100cqw,100%)] p-8">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <SearchXIcon />
                      </EmptyMedia>
                      <EmptyTitle>{q ? "No matching rows" : empty.title}</EmptyTitle>
                      <EmptyDescription>{q ? `Nothing matches "${query.trim()}".` : empty.description}</EmptyDescription>
                    </EmptyHeader>
                    {q && (
                      <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
                        Clear search
                      </Button>
                    )}
                  </Empty>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination
        page={current}
        pageSize={pageSize}
        pageSizes={pageSizes}
        total={rows.length}
        loading={loading}
        onPageChange={setPage}
        onPageSizeChange={(s) => {
          setPageSize(s)
          setPage(0)
        }}
      />
    </div>
  )
}

export { DataTable }
export type { DataTableColumn, DataTableDensity, DataTableProps, DataTableSort }
