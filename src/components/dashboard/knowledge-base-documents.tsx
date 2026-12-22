"use client"

import * as React from "react"
import { FileTextIcon, RotateCcwIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { SOURCE_LABEL, type KbDocument } from "@/components/dashboard/knowledge-base-data"

const num = new Intl.NumberFormat("en-US")

function DocStatusCell({ doc, onRetry }: { doc: KbDocument; onRetry: (id: string) => void }) {
  if (doc.status === "indexing") {
    const pct = Math.round((doc.progress ?? 0) * 100)
    return (
      <span className="flex items-center gap-2">
        <span
          role="progressbar"
          aria-label={`Indexing ${doc.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-1.5 w-16 overflow-hidden rounded-full bg-track"
        >
          <span className="block h-full rounded-full bg-chart-1 transition-[width] duration-[260ms] ease-out-soft motion-reduce:transition-none" style={{ width: `${pct}%` }} />
        </span>
        <span className="text-caption text-muted-foreground tabular-nums">Indexing {pct}%</span>
      </span>
    )
  }
  if (doc.status === "failed") {
    return (
      <span className="flex items-center gap-2">
        <Badge variant="destructive" title={doc.error}>
          Failed
        </Badge>
        <Button size="xs" variant="secondary" onClick={() => onRetry(doc.id)} aria-label={`Retry indexing ${doc.name}`}>
          <RotateCcwIcon data-icon="inline-start" aria-hidden />
          Retry
        </Button>
      </span>
    )
  }
  return <Badge variant="ok">Ready</Badge>
}

function DocumentsPanel({ documents, query, onRetry }: { documents: KbDocument[]; query: string; onRetry: (id: string) => void }) {
  const q = query.trim().toLowerCase()
  const shown = q ? documents.filter((d) => d.name.toLowerCase().includes(q) || SOURCE_LABEL[d.source].toLowerCase().includes(q)) : documents
  const indexing = documents.filter((d) => d.status === "indexing").length
  return (
    <DashboardPanel title="Documents" description={`${documents.length} documents${indexing ? `, ${indexing} indexing` : ""}`}>
      <div className="-mx-3">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Chunks</TableHead>
              <TableHead className="text-right">Tokens</TableHead>
              <TableHead className="text-right">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="max-w-60">
                  <span className="flex min-w-0 items-center gap-2">
                    <FileTextIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
                    <span className="truncate font-medium">{d.name}</span>
                  </span>
                  {d.status === "failed" && <span className="mt-0.5 block truncate pl-5.5 text-caption text-destructive">{d.error}</span>}
                </TableCell>
                <TableCell className="text-muted-foreground">{SOURCE_LABEL[d.source]}</TableCell>
                <TableCell>
                  <DocStatusCell doc={d} onRetry={onRetry} />
                </TableCell>
                <TableCell className="text-right tabular-nums">{d.status === "ready" ? num.format(d.chunks) : <span className="text-muted-foreground">0</span>}</TableCell>
                <TableCell className="text-right tabular-nums">{d.status === "ready" ? num.format(d.tokens) : <span className="text-muted-foreground">0</span>}</TableCell>
                <TableCell className="text-right text-muted-foreground tabular-nums">{d.updated}</TableCell>
              </TableRow>
            ))}
            {shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-6 text-center text-muted-foreground">
                  No documents match &ldquo;{query}&rdquo;
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </DashboardPanel>
  )
}

export { DocumentsPanel }
