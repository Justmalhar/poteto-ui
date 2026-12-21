"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, ChevronsUpDownIcon, CopyIcon, TableIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type TableAnswerCell = string | number | null

type TableAnswerColumn = {
  key: string
  label: string
  type?: "text" | "number"
  format?: Intl.NumberFormatOptions
}

/** Mirrors a query or data tool output: column definitions and plain rows. */
type TableAnswerData = {
  title: string
  source?: string
  columns: TableAnswerColumn[]
  rows: Record<string, TableAnswerCell>[]
}

type TableAnswerProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: TableAnswerData
    /** Extra footer pills after Copy CSV. */
    actions?: React.ReactNode
  }

type Sort = { key: string; dir: "asc" | "desc" } | null
type CopyState = "idle" | "copied" | "failed"

const COPY_LABEL: Record<CopyState, string> = { idle: "Copy CSV", copied: "Copied", failed: "Copy failed" }

function toCsv(columns: TableAnswerColumn[], rows: Record<string, TableAnswerCell>[]) {
  const escape = (v: TableAnswerCell) => {
    const s = v === null ? "" : String(v)
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [columns.map((c) => escape(c.label)), ...rows.map((r) => columns.map((c) => escape(r[c.key] ?? null)))]
    .map((line) => line.join(","))
    .join("\n")
}

function compare(a: NonNullable<TableAnswerCell>, b: NonNullable<TableAnswerCell>) {
  return typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "en-US")
}

function TableSkeleton() {
  return (
    <div className="flex flex-col">
      <Skeleton className="my-3 h-3 w-full rounded-full" />
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="my-[11px] h-3.5 w-full rounded-full" />
      ))}
    </div>
  )
}

function TableAnswer({ data, actions, state = "ready", ...props }: TableAnswerProps) {
  const [sort, setSort] = React.useState<Sort>(null)
  const [copy, setCopy] = React.useState<CopyState>("idle")

  React.useEffect(() => {
    if (copy === "idle") return
    const timer = window.setTimeout(() => setCopy("idle"), 1600)
    return () => window.clearTimeout(timer)
  }, [copy])

  const rows = React.useMemo(() => {
    if (!data || !sort) return data?.rows ?? []
    const sign = sort.dir === "asc" ? 1 : -1
    return [...data.rows].sort((a, b) => {
      const x = a[sort.key] ?? null
      const y = b[sort.key] ?? null
      // Empty cells sink to the bottom in both directions, so they are handled before the sign.
      if (x === null || y === null) return Number(x === null) - Number(y === null)
      return sign * compare(x, y)
    })
  }, [data, sort])

  const toggle = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null))

  // The clipboard rejects when permission is denied or the page is not focused; show it on the pill instead of throwing.
  const copyCsv = async () => {
    if (!data) return
    try {
      await navigator.clipboard.writeText(toCsv(data.columns, rows))
      setCopy("copied")
    } catch {
      setCopy("failed")
    }
  }
  const CopyStateIcon = copy === "copied" ? CheckIcon : copy === "failed" ? XIcon : CopyIcon

  const display = (col: TableAnswerColumn, value: TableAnswerCell) =>
    value === null ? "" : typeof value === "number" ? new Intl.NumberFormat("en-US", col.format).format(value) : value

  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<TableIcon />}
        title={data?.title ?? "Table"}
        source={data ? [data.source, `${data.rows.length} rows`].filter(Boolean).join(", ") : "Data"}
      />
      <AnswerCardBody skeleton={<TableSkeleton />}>
        {data && (
          <div className="-mx-4 max-h-80 overflow-auto [&_[data-slot=table-container]]:overflow-visible">
            <Table aria-label={data.title}>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  {data.columns.map((col) => {
                    const numeric = col.type === "number"
                    const active = sort?.key === col.key
                    const Icon = !active ? ChevronsUpDownIcon : sort.dir === "asc" ? ArrowUpIcon : ArrowDownIcon
                    return (
                      <TableHead
                        key={col.key}
                        numeric={numeric}
                        aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                        className="first:pl-4 last:pr-4"
                      >
                        <button
                          type="button"
                          onClick={() => toggle(col.key)}
                          className={cn(
                            "-mx-1.5 inline-flex h-6 items-center gap-1 rounded-full px-1.5 outline-none transition-[background-color,color,scale] duration-[160ms] ease-out-soft hover:bg-wash hover:text-foreground focus-visible:shadow-focus active:scale-[0.96] motion-reduce:transition-none",
                            numeric && "flex-row-reverse",
                            active && "text-foreground"
                          )}
                        >
                          {col.label}
                          <Icon aria-hidden className={cn("size-3", !active && "text-ink-52")} />
                        </button>
                      </TableHead>
                    )
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow key={i}>
                    {data.columns.map((col) => (
                      <TableCell
                        key={col.key}
                        numeric={col.type === "number"}
                        className="first:pl-4 last:pr-4 first:font-medium"
                      >
                        {display(col, row[col.key] ?? null)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </AnswerCardBody>
      <AnswerCardFooter>
        <AnswerCardAction onClick={copyCsv} aria-live="polite" data-copy={copy}>
          <CopyStateIcon data-icon="inline-start" aria-hidden />
          {COPY_LABEL[copy]}
        </AnswerCardAction>
        {actions}
      </AnswerCardFooter>
    </AnswerCard>
  )
}

export { TableAnswer, toCsv }
export type { TableAnswerProps, TableAnswerData, TableAnswerColumn, TableAnswerCell }
