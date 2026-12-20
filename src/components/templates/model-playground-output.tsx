"use client"

import * as React from "react"
import { PlusIcon, TimerIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { MarkdownText } from "@/components/ai/markdown-text"
import { ModelPicker } from "@/components/ai/model-picker"
import { PLAYGROUND_MODELS, type RunStats } from "@/components/templates/model-playground-data"

/** A reply on its way in: delay counts ticks before the first token and step is words per tick, so faster models visibly stream faster. */
type Stream = { text: string; shown: number; stats: RunStats; status: "streaming" | "done" | "stopped"; delay: number; step: number }

const num = new Intl.NumberFormat("en-US")
const secs = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 })

const FINISH: Record<Exclude<RunStats["finish"], "end">, string> = { length: "Hit max tokens", stop: "Stop sequence" }

const modelName = (id?: string) => PLAYGROUND_MODELS.find((m) => m.id === id)?.name ?? id

function RunStatsRow({ stats, model, best, className }: { stats: RunStats; model?: string; best?: { latency: boolean; cost: boolean }; className?: string }) {
  return (
    <dl aria-label="Run stats" className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted-foreground", className)}>
      {model && (
        <div>
          <dt className="sr-only">Model</dt>
          <dd className="text-foreground">{modelName(model)}</dd>
        </div>
      )}
      <div className="flex items-center gap-1">
        <dt className="sr-only">Tokens</dt>
        <dd className="tabular-nums">
          {num.format(stats.inputTokens)} in, {num.format(stats.outputTokens)} out
        </dd>
      </div>
      <div className="flex items-center gap-1">
        <dt>
          <TimerIcon aria-hidden className="size-3.5 text-ink-3" />
          <span className="sr-only">Latency</span>
        </dt>
        <dd className={cn("tabular-nums", best?.latency && "text-ok")}>
          {secs.format(stats.latency / 1000)}s{best?.latency && <span className="sr-only"> (fastest)</span>}
        </dd>
      </div>
      <div className="flex items-center gap-1">
        <dt className="sr-only">Cost</dt>
        <dd className={cn("tabular-nums", best?.cost && "text-ok")}>
          {usd.format(stats.cost)}
          {best?.cost && <span className="sr-only"> (cheapest)</span>}
        </dd>
      </div>
      {stats.finish !== "end" && (
        <div>
          <dt className="sr-only">Finish reason</dt>
          <dd>
            <Badge variant="warn">{FINISH[stats.finish]}</Badge>
          </dd>
        </div>
      )}
    </dl>
  )
}

/** One streamed reply: a thinking row until the first words land, then text with a caret, then its stats. */
function StreamedReply({ stream, model, best }: { stream: Stream | undefined; model?: string; best?: { latency: boolean; cost: boolean } }) {
  if (!stream) return <p className="text-ui text-muted-foreground">Run to see this model&apos;s reply.</p>
  const streaming = stream.status === "streaming"
  return (
    <div className="flex min-w-0 flex-col gap-3" aria-live="polite" aria-busy={streaming}>
      {streaming && stream.shown === 0 ? (
        <AgentThinking label={`${modelName(model)} is thinking`} />
      ) : (
        <MarkdownText text={stream.text.slice(0, stream.shown)} streaming={streaming} className="text-prose" />
      )}
      {stream.status === "stopped" && <p className="text-caption text-muted-foreground">Stopped by you.</p>}
      {stream.status === "done" && (
        <div className="animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
          <RunStatsRow stats={stream.stats} best={best} />
        </div>
      )}
    </div>
  )
}

type CompareColumn = { id: string; model: string }

type ModelPlaygroundCompareProps = {
  columns: CompareColumn[]
  streams: Record<string, Stream>
  onModelChange: (id: string, model: string) => void
  onAdd: () => void
  onRemove: (id: string) => void
  max: number
}

function ModelPlaygroundCompare({ columns, streams, onModelChange, onAdd, onRemove, max }: ModelPlaygroundCompareProps) {
  const done = columns.map((c) => streams[c.id]).filter((s) => s?.status === "done")
  const fastest = done.length > 1 ? Math.min(...done.map((s) => s.stats.latency)) : -1
  const cheapest = done.length > 1 ? Math.min(...done.map((s) => s.stats.cost)) : -1

  return (
    <section aria-label="Compare models" className="@container/compare flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-label font-medium text-foreground">Responses</h2>
        {columns.length < max && (
          <Button variant="secondary" size="sm" onClick={onAdd}>
            <PlusIcon aria-hidden data-icon="inline-start" />
            Add model
          </Button>
        )}
      </div>
      <div className={cn("grid gap-3", columns.length === 2 ? "@sm/compare:grid-cols-2" : "@sm/compare:grid-cols-2 @2xl/compare:grid-cols-3")}>
        {columns.map((column, index) => {
          const stream = streams[column.id]
          return (
            <article key={column.id} aria-label={`Column ${index + 1}, ${modelName(column.model)}`} className="flex min-w-0 flex-col gap-3 rounded-lg bg-card p-3 shadow-ring">
              <header className="flex items-center justify-between gap-2">
                <ModelPicker models={PLAYGROUND_MODELS} value={column.model} onValueChange={(model) => onModelChange(column.id, model)} side="bottom" />
                {columns.length > 2 && (
                  <Button variant="ghost" size="icon-sm" aria-label={`Remove ${modelName(column.model)} column`} onClick={() => onRemove(column.id)} className="text-ink-3 hover:text-foreground">
                    <XIcon aria-hidden />
                  </Button>
                )}
              </header>
              <StreamedReply
                stream={stream}
                model={column.model}
                best={stream?.status === "done" ? { latency: stream.stats.latency === fastest, cost: stream.stats.cost === cheapest } : undefined}
              />
            </article>
          )
        })}
      </div>
    </section>
  )
}

export { ModelPlaygroundCompare, RunStatsRow, StreamedReply, modelName }
export type { CompareColumn, Stream }
