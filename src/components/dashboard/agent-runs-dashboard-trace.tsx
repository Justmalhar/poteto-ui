"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import { ErrorState } from "@/components/ai/error-state"
import { formatDuration } from "@/components/ai/tool-call"
import type { AgentRun, RunStatus } from "@/components/dashboard/agent-runs-dashboard-data"
import { useDashboardRoot } from "@/components/dashboard/dashboard-shell"
import { TraceWaterfall, type TraceSpan } from "@/components/dashboard/trace-waterfall"

const STATUS: Record<RunStatus, { label: string; variant: "ok" | "destructive" | "secondary" }> = {
  succeeded: { label: "Succeeded", variant: "ok" },
  failed: { label: "Failed", variant: "destructive" },
  running: { label: "Running", variant: "secondary" },
}

function RunStatusBadge({ status }: { status: RunStatus }) {
  const s = STATUS[status]
  return (
    <Badge variant={s.variant}>
      {status === "running" && <Spinner aria-hidden className="size-3" />}
      {s.label}
    </Badge>
  )
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 })
const num = new Intl.NumberFormat("en-US")
const json = (v: unknown) => (v === undefined ? undefined : JSON.stringify(v, null, 2))

/** A run's flat steps as one agent span with a child per step, the shape TraceWaterfall reads. */
function toSpan(run: AgentRun): TraceSpan {
  return {
    id: run.id,
    name: run.agent,
    kind: "agent",
    start: 0,
    duration: run.duration,
    cost: run.cost,
    tokens: run.tokens,
    children: run.steps.map((step, i) => {
      const live = run.status === "running" && i === run.steps.length - 1
      return {
        id: `${i}-${step.name}`,
        name: step.name,
        kind: step.kind === "llm" ? "llm" : "tool",
        start: step.start,
        duration: step.duration,
        tokens: step.tokens,
        input: json(step.args),
        output: live ? "Still running" : json(step.result),
        error: step.error,
      }
    }),
  }
}

function RunTraceSheet({
  run,
  onOpenChange,
  onRetry,
}: {
  run: AgentRun | null
  onOpenChange: (open: boolean) => void
  onRetry: (id: string) => void
}) {
  // Keep the last run on screen while the sheet animates closed.
  const [shown, setShown] = React.useState(run)
  if (run && run !== shown) setShown(run)
  const r = run ?? shown
  const root = useDashboardRoot()
  const span = r && toSpan(r)
  const failed = span?.children?.find((c) => c.error)?.id

  return (
    <Sheet open={run !== null} onOpenChange={onOpenChange}>
      <SheetContent container={root} side="right" className="gap-0 p-0 data-[side=right]:w-[calc(100%-1rem)] data-[side=right]:@sm/shell:max-w-lg">
        {r && (
          <>
            <SheetHeader className="gap-2 p-5 pb-4">
              <div className="flex items-center gap-2 pr-8">
                <SheetTitle className="truncate font-mono text-label">{r.id}</SheetTitle>
                <RunStatusBadge status={r.status} />
              </div>
              <SheetDescription>
                {r.agent}, triggered by {r.trigger === "API" ? "API" : r.trigger.toLowerCase()} on {r.started}
              </SheetDescription>
            </SheetHeader>
            <dl className="mx-2 grid shrink-0 grid-cols-3 gap-px overflow-hidden rounded-md bg-wash text-caption">
              {[
                ["Duration", r.status === "running" ? "Running" : formatDuration(r.duration)],
                ["Tokens", num.format(r.tokens)],
                ["Cost", usd.format(r.cost)],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-0.5 bg-card px-3 py-2.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-label font-medium tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col gap-5 p-5">
              {r.error && <ErrorState reason={r.error} onRetry={() => onRetry(r.id)} retryLabel="Retry run" />}
              {span && (
                <TraceWaterfall
                  key={`${span.id}-${r.status}`}
                  root={span}
                  defaultSelected={failed}
                  className="p-0 @md:p-0"
                />
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export { RunStatusBadge, RunTraceSheet }
