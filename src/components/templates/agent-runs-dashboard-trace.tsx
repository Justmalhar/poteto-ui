"use client"

import * as React from "react"
import { DatabaseIcon, SparklesIcon, WrenchIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import { TraceDescription, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace"
import { ErrorState } from "@/components/ai/error-state"
import { ToolCall, formatDuration } from "@/components/ai/tool-call"
import type { AgentRun, RunStatus, StepKind } from "@/components/templates/agent-runs-dashboard-data"
import { DashboardRoot } from "@/components/templates/usage-dashboard-shell"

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

const KIND_ICON: Record<StepKind, React.ComponentType<{ className?: string }>> = {
  llm: SparklesIcon,
  tool: WrenchIcon,
  retrieval: DatabaseIcon,
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 })
const num = new Intl.NumberFormat("en-US")

function Waterfall({ run }: { run: AgentRun }) {
  const total = Math.max(run.duration, ...run.steps.map((s) => s.start + s.duration))
  return (
    <ol aria-label="Steps" className="flex flex-col gap-2">
      {run.steps.map((step, i) => {
        const Icon = KIND_ICON[step.kind]
        const running = run.status === "running" && i === run.steps.length - 1
        const status = step.error ? "error" : running ? "running" : undefined
        return (
          <li key={step.name} className="flex flex-col gap-1">
            <TraceLine status={status} className="w-full">
              <TraceIcon>{running ? <Spinner className="size-3.5" /> : <Icon />}</TraceIcon>
              <TraceTitle className={cn(!status && "text-foreground", step.kind !== "llm" && "font-mono text-caption")}>{step.name}</TraceTitle>
              <TraceDescription className="ml-auto">{running ? "running" : formatDuration(step.duration)}</TraceDescription>
            </TraceLine>
            <div className="relative ml-6 h-1.5 rounded-full bg-track" aria-hidden>
              <div
                className={cn(
                  "absolute inset-y-0 rounded-full",
                  step.error ? "bg-destructive" : running ? "animate-pulse bg-chart-1 motion-reduce:animate-none" : step.kind === "llm" ? "bg-chart-1" : step.kind === "tool" ? "bg-chart-3" : "bg-chart-5"
                )}
                style={{ left: `${(step.start / total) * 100}%`, width: `max(4px, ${(step.duration / total) * 100}%)` }}
              />
            </div>
          </li>
        )
      })}
    </ol>
  )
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
  const tools = r?.steps.filter((s) => s.kind !== "llm") ?? []
  const root = React.useContext(DashboardRoot)

  return (
    <Sheet open={run !== null} onOpenChange={onOpenChange}>
      <SheetContent container={root} side="right" className="gap-0 p-0 data-[side=right]:w-[calc(100%-1rem)] data-[side=right]:sm:max-w-md">
        {r && (
          <>
            <SheetHeader className="gap-2 p-5 pb-4">
              <div className="flex items-center gap-2 pr-8">
                <SheetTitle className="truncate font-mono text-label">{r.id}</SheetTitle>
                <RunStatusBadge status={r.status} />
              </div>
              <SheetDescription>
                {r.agent}, triggered by {r.trigger.toLowerCase()} on {r.started}
              </SheetDescription>
            </SheetHeader>
            <dl className="mx-5 grid grid-cols-3 gap-px overflow-hidden rounded-md bg-wash text-caption">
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
              <section className="flex flex-col gap-3">
                <h3 className="text-label font-medium">Trace</h3>
                <Waterfall run={r} />
              </section>
              {tools.length > 0 && (
                <section className="flex flex-col gap-2">
                  <h3 className="text-label font-medium">Tool calls</h3>
                  {tools.map((step) => (
                    <ToolCall
                      key={`${r.id}-${step.name}-${step.error ? "error" : "ok"}`}
                      name={step.name}
                      icon={React.createElement(KIND_ICON[step.kind])}
                      status={step.error ? "error" : "done"}
                      duration={step.duration}
                      args={step.args}
                      result={step.result}
                      error={step.error}
                      defaultOpen={Boolean(step.error)}
                    />
                  ))}
                </section>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export { RunStatusBadge, RunTraceSheet }
