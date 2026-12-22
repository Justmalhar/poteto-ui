"use client"

import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type BreakdownSegment = { key: string; name: string; total: number; share: number; color: string }

const percent = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })

function BreakdownTable({
  segments,
  sliceLabel,
  measureLabel,
  format,
  total,
  active,
  onActiveChange,
}: {
  segments: BreakdownSegment[]
  sliceLabel: string
  measureLabel: string
  format: (value: number) => string
  total: number
  active: string | null
  onActiveChange: (key: string | null) => void
}) {
  return (
    <Table onMouseLeave={() => onActiveChange(null)}>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-0">{sliceLabel}</TableHead>
          <TableHead numeric>{measureLabel}</TableHead>
          <TableHead numeric className="pr-0">
            Share
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {segments.map((s) => (
          <TableRow
            key={s.key}
            tabIndex={0}
            data-active={active === s.key || undefined}
            onMouseEnter={() => onActiveChange(s.key)}
            onFocus={() => onActiveChange(s.key)}
            onBlur={() => onActiveChange(null)}
            className="data-active:bg-wash"
          >
            <TableCell className="w-full max-w-0 pl-0">
              <span className="flex min-w-0 items-center gap-2">
                <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: s.color }} />
                <span className="truncate">{s.name}</span>
              </span>
            </TableCell>
            <TableCell numeric>{format(s.total)}</TableCell>
            <TableCell numeric className="w-20 pr-0">
              {percent.format(s.share)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter className="bg-transparent">
        <TableRow className="hover:bg-transparent">
          <TableCell className="pl-0">Total</TableCell>
          <TableCell numeric>{format(total)}</TableCell>
          <TableCell numeric className="pr-0 text-muted-foreground">
            100%
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

export { BreakdownTable }
export type { BreakdownSegment }
