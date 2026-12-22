"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CodeBlock } from "@/components/ai/code-block"
import { useDashboardRoot } from "@/components/dashboard/dashboard-shell"
import { LogStatusBadge, formatCost, formatLatency } from "@/components/dashboard/log-stream"
import type { SampleLogEntry } from "@/components/dashboard/log-stream-data"
import { logDetail, type LogPhase } from "@/components/dashboard/logs-explorer-data"

const num = new Intl.NumberFormat("en-US")
const PHASE_BAR: Record<LogPhase["tone"], string> = { edge: "bg-ink-36", wait: "bg-chart-4", model: "bg-chart-1" }

function Headers({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-caption text-muted-foreground">{title}</h3>
      <dl className="flex flex-col overflow-hidden rounded-sm font-mono text-caption shadow-ring">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-3 px-3 py-2 not-first:shadow-[inset_0_1px_0_var(--border)]">
            <dt className="truncate text-muted-foreground">{k}</dt>
            <dd className="break-all">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Timing({ phases, failed }: { phases: LogPhase[]; failed: boolean }) {
  const total = Math.max(...phases.map((p) => p.start + p.duration))
  return (
    <ol aria-label="Timing breakdown" className="flex flex-col gap-1">
      {phases.map((p, i) => {
        const bad = failed && i === phases.length - 2
        return (
          <li key={p.name} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_4rem] items-center gap-3 py-1.5">
            <span className="truncate text-caption">{p.name}</span>
            <span aria-hidden className="relative h-2 rounded-full bg-track">
              <span
                className={cn("absolute inset-y-0 rounded-full", bad ? "bg-destructive" : PHASE_BAR[p.tone])}
                style={{ left: `min(${(p.start / total) * 100}%, 100% - 3px)`, width: `max(3px, ${(p.duration / total) * 100}%)` }}
              />
            </span>
            <span className="text-right text-caption tabular-nums">{formatLatency(p.duration)}</span>
          </li>
        )
      })}
      <li className="flex items-center justify-between pt-2 text-caption text-muted-foreground shadow-[inset_0_1px_0_var(--border)]">
        <span>Total</span>
        <span className="font-medium text-foreground tabular-nums">{formatLatency(total)}</span>
      </li>
    </ol>
  )
}

type LogsExplorerSheetProps = { entry: SampleLogEntry | null; onOpenChange: (open: boolean) => void }

function LogsExplorerSheet({ entry, onOpenChange }: LogsExplorerSheetProps) {
  const root = useDashboardRoot()
  // Keep the last request on screen while the sheet slides out.
  const [shown, setShown] = React.useState(entry)
  if (entry && entry !== shown) setShown(entry)
  const e = entry ?? shown
  const detail = e && logDetail(e)

  return (
    <Sheet open={entry !== null} onOpenChange={onOpenChange}>
      <SheetContent container={root} side="right" className="gap-0 p-0 data-[side=right]:w-[calc(100%-1rem)] data-[side=right]:@sm/shell:max-w-lg">
        {e && detail && (
          <>
            <SheetHeader className="gap-2 p-5 pb-4">
              <div className="flex min-w-0 items-center gap-2 pr-8">
                <SheetTitle className="truncate font-mono text-label">
                  <span className="text-muted-foreground">{e.method}</span> {e.route}
                </SheetTitle>
                <LogStatusBadge status={e.status} />
              </div>
              <SheetDescription>
                <span className="font-mono">{e.id}</span> on {e.model}, Dec 20 at {e.time} UTC
              </SheetDescription>
            </SheetHeader>
            <dl className="mx-2 grid shrink-0 grid-cols-3 gap-px overflow-hidden rounded-md bg-wash text-caption">
              {[
                ["Latency", formatLatency(e.latency)],
                ["Tokens", num.format(e.tokens)],
                ["Cost", formatCost(e.cost)],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-0.5 bg-card px-3 py-2.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-label font-medium tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
            {e.message && e.level !== "info" && (
              <p
                className={cn(
                  "mx-5 mt-3 rounded-sm px-3 py-2 text-caption",
                  e.level === "error" ? "bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))]" : "bg-[color-mix(in_srgb,var(--pt-warn)_14%,var(--card))]",
                )}
              >
                {e.message}
              </p>
            )}
            <Tabs key={e.id} defaultValue="request" className="min-h-0 flex-1 gap-0 pt-4">
              <TabsList variant="line" className="mr-5 ml-3.5 shrink-0">
                <TabsTrigger value="request">Request</TabsTrigger>
                <TabsTrigger value="response">Response</TabsTrigger>
                <TabsTrigger value="headers">Headers</TabsTrigger>
                <TabsTrigger value="timing">Timing</TabsTrigger>
              </TabsList>
              <div className="min-h-0 flex-1 overflow-y-auto p-5 pt-4">
                <TabsContent value="request">
                  <CodeBlock code={detail.request} language="json" filename="request.json" wrap />
                </TabsContent>
                <TabsContent value="response">
                  <CodeBlock code={detail.response} language="json" filename="response.json" wrap />
                </TabsContent>
                <TabsContent value="headers" className="flex flex-col gap-4">
                  <Headers title="Request" rows={detail.requestHeaders} />
                  <Headers title="Response" rows={detail.responseHeaders} />
                </TabsContent>
                <TabsContent value="timing">
                  <Timing phases={detail.phases} failed={e.status === 500} />
                </TabsContent>
              </div>
            </Tabs>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export { LogsExplorerSheet }
