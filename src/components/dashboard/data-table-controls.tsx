"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronLeftIcon, ChevronRightIcon, Columns3Icon, Rows3Icon, Rows4Icon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type DataTableDensity = "comfortable" | "compact"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const num = new Intl.NumberFormat("en-US")

function DataTableColumnMenu({
  columns,
  hidden,
  lockedColumn,
  onToggle,
}: {
  columns: { id: string; header: string }[]
  hidden: Set<string>
  lockedColumn?: string
  onToggle: (id: string, visible: boolean) => void
}) {
  if (columns.length === 0) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" size="sm" className="h-8" aria-label="Choose columns" />}>
        <Columns3Icon data-icon="inline-start" />
        <span className="hidden @lg/table:inline">Columns</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Visible columns</DropdownMenuLabel>
          {columns.map((c) => (
            <DropdownMenuCheckboxItem
              key={c.id}
              checked={!hidden.has(c.id)}
              disabled={c.id === lockedColumn}
              onCheckedChange={(v) => onToggle(c.id, v)}
              closeOnClick={false}
            >
              {c.header}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function DataTableDensityToggle({ value, onValueChange }: { value: DataTableDensity; onValueChange: (v: DataTableDensity) => void }) {
  return (
    <ToggleGroup aria-label="Row density" value={[value]} onValueChange={(v) => v[0] && onValueChange(v[0] as DataTableDensity)}>
      <ToggleGroupItem value="comfortable" size="sm" aria-label="Comfortable rows">
        <Rows3Icon className="size-3.5" />
      </ToggleGroupItem>
      <ToggleGroupItem value="compact" size="sm" aria-label="Compact rows">
        <Rows4Icon className="size-3.5" />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

function DataTablePagination({
  page,
  pageSize,
  pageSizes,
  total,
  loading,
  onPageChange,
  onPageSizeChange,
}: {
  page: number
  pageSize: number
  pageSizes: number[]
  total: number
  loading?: boolean
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : page * pageSize + 1
  const to = Math.min(total, (page + 1) * pageSize)
  const items = pageSizes.map((s) => ({ value: String(s), label: String(s) }))
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-caption text-muted-foreground">
      <div className="flex items-center gap-2">
        <span className="hidden @md/table:inline">Rows per page</span>
        <Select items={items} value={String(pageSize)} onValueChange={(v) => v && onPageSizeChange(Number(v))}>
          <SelectTrigger size="sm" aria-label="Rows per page" className="h-7 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {items.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <span aria-live="polite" className="tabular-nums">
          {loading ? "Loading" : total === 0 ? "No rows" : `${from} to ${to} of ${num.format(total)}`}
        </span>
        <Button variant="ghost" size="icon-sm" aria-label="Previous page" disabled={loading || page === 0} onClick={() => onPageChange(page - 1)}>
          <ChevronLeftIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Next page" disabled={loading || page >= pages - 1} onClick={() => onPageChange(page + 1)}>
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  )
}

function DataTableSelectionBar({ count, onClear, children }: { count: number; onClear: () => void; children?: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <AnimatePresence initial={false}>
      {count > 0 && (
        <motion.div
          // The negative margin cancels the parent gap, so a folded bar takes no height at all.
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0, transition: { duration: reduce ? 0 : 0.16 } }}
          transition={reduce ? { duration: 0 } : SNAPPY}
          role="region"
          aria-label="Selection actions"
          className="-my-1.5 shrink-0 overflow-hidden"
        >
          <div className="my-1.5 flex min-h-10 flex-wrap items-center gap-2 rounded-sm bg-wash px-2 py-1.5">
            <Button variant="ghost" size="icon-sm" aria-label="Clear selection" onClick={onClear}>
              <XIcon />
            </Button>
            <span className="mr-auto text-ui font-medium tabular-nums" aria-live="polite">
              {num.format(count)} selected
            </span>
            <div className="flex flex-wrap items-center gap-1.5">{children}</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export { DataTableColumnMenu, DataTableDensityToggle, DataTablePagination, DataTableSelectionBar }
export type { DataTableDensity }
