"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, ChartNoAxesColumnIcon, TableIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { BENCHMARK_METRICS, BENCHMARK_MODELS, bestScore, formatScore, type BenchmarkMetric, type BenchmarkModel, type BenchmarkResult } from "@/components/sections/benchmark-section-data"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type BenchmarkView = "chart" | "table"

type BenchmarkSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  models?: BenchmarkModel[]
  metrics?: BenchmarkMetric[]
  defaultMetric?: string
  defaultView?: BenchmarkView
  /** A line under the figures. The built in example data always says that it is invented. */
  note?: React.ReactNode
}

const EXAMPLE_NOTE = "Example data. These models, tests and figures are invented."

function SourceLine({ result }: { result: BenchmarkResult }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-caption">
      <dt className="text-muted-foreground">Source</dt>
      <dd className="truncate text-foreground">
        {result.source.href ? (
          <a href={result.source.href} className="focus-ring hit-area rounded-xs underline decoration-rule underline-offset-4 hover:decoration-foreground">
            {result.source.label}
          </a>
        ) : (
          result.source.label
        )}
      </dd>
      <dt className="text-muted-foreground">Date</dt>
      <dd>{result.date}</dd>
      <dt className="text-muted-foreground">Settings</dt>
      <dd className="text-pretty">{result.settings}</dd>
    </dl>
  )
}

function ResultCard({ metric, result, models }: { metric: BenchmarkMetric; result: BenchmarkResult; models: BenchmarkModel[] }) {
  const id = React.useId()
  const best = bestScore(metric, result)
  return (
    <li className="flex min-w-0 flex-col gap-5 rounded-lg bg-card p-5">
      <div className="flex flex-col gap-1">
        <h3 id={id} className="text-title font-medium">{result.name}</h3>
        <p className="text-ui font-normal text-pretty text-muted-foreground">{result.description}</p>
      </div>
      <div>
        <ul aria-labelledby={id} className="flex flex-col gap-3.5">
          {models.map((model) => {
            const score = result.scores[model.id] ?? null
            return (
              <li key={model.id} className="flex flex-col gap-1.5">
                <span className="flex items-baseline gap-2 text-ui">
                  <span className={cn("min-w-0 truncate", model.own ? "font-medium text-foreground" : "font-normal text-ink-64")}>{model.name}</span>
                  {model.own && <span className="shrink-0 text-caption text-muted-foreground">{model.detail ?? "Ours"}</span>}
                  {score !== null && score === best && <span className="ms-auto shrink-0 text-caption text-muted-foreground">Best</span>}
                  <span className={cn("shrink-0 tabular-nums", score === null || score !== best ? "ms-auto" : "", score === null ? "font-normal text-muted-foreground" : "font-medium")}>
                    {score === null ? "No result" : formatScore(metric, score)}
                  </span>
                </span>
                {score === null ? (
                  // An outline, so a missing score never looks like a zero.
                  <span aria-hidden className="h-2.5 rounded-full outline-1 -outline-offset-1 outline-ink-36 outline-dashed" />
                ) : (
                  <span aria-hidden className="h-2.5 overflow-hidden rounded-full bg-track">
                    <span
                      className={cn("block h-full rounded-full transition-[width] duration-[420ms] ease-out-soft motion-reduce:transition-none", model.own ? "bg-chart-1" : "bg-ink-36")}
                      style={{ width: `${Math.min(100, (score / metric.max) * 100)}%` }}
                    />
                  </span>
                )}
              </li>
            )
          })}
        </ul>
        <p aria-hidden className="mt-2 flex justify-between text-meta text-muted-foreground tabular-nums">
          <span>{formatScore({ ...metric, decimals: 0 }, 0)}</span>
          <span>{formatScore({ ...metric, decimals: 0 }, metric.max)}</span>
        </p>
      </div>
      <div className="mt-auto pt-4 shadow-[0_-1px_0_var(--border)]">
        <SourceLine result={result} />
      </div>
    </li>
  )
}

function ResultTable({ metric, models }: { metric: BenchmarkMetric; models: BenchmarkModel[] }) {
  return (
    <div className="rounded-lg bg-card p-2">
      <Table>
        <caption className="sr-only">{metric.label} by model and test</caption>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-36">Test</TableHead>
            {models.map((model) => (
              <TableHead key={model.id} className={cn("text-right whitespace-nowrap", model.own && "text-foreground")}>
                {model.name}
              </TableHead>
            ))}
            <TableHead className="min-w-56 ps-6">Source and settings</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {metric.results.map((result) => {
            const best = bestScore(metric, result)
            return (
              <TableRow key={result.id}>
                <th scope="row" className="px-3 py-2 text-left align-top font-medium">{result.name}</th>
                {models.map((model) => {
                  const score = result.scores[model.id] ?? null
                  return (
                    <TableCell key={model.id} className={cn("text-right align-top tabular-nums", score === null ? "whitespace-nowrap text-muted-foreground" : model.own && "font-medium")}>
                      {score === null ? "No result" : formatScore(metric, score)}
                      {score !== null && score === best && <span className="block text-caption font-normal text-muted-foreground">Best</span>}
                    </TableCell>
                  )
                })}
                <TableCell className="ps-6 align-top whitespace-normal">
                  <SourceLine result={result} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

function BenchmarkSection({
  eyebrow = "Results",
  title = "Tested in the open.",
  description = "Every figure has a source, a date and the settings behind it. So do the tests we lost.",
  models = BENCHMARK_MODELS,
  metrics = BENCHMARK_METRICS,
  defaultMetric = metrics[0]?.id,
  defaultView = "chart",
  note,
  className,
  ...props
}: BenchmarkSectionProps) {
  const id = React.useId()
  const [view, setView] = React.useState<BenchmarkView>(defaultView)
  const example = metrics.some((metric) => BENCHMARK_METRICS.includes(metric))
  return (
    <section data-slot="benchmark-section" aria-labelledby={id} className={cn("@container w-full bg-background text-foreground", className)} {...props}>
      <div className={cn(SECTION_COLUMN, SECTION_PAD)}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />
        <Tabs defaultValue={defaultMetric} className="mt-12 gap-0 rounded-xl bg-stage p-2 @3xl:mt-16">
          {/* Controls sit on a card, because a wash pill disappears on the stage. */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card p-2">
            {metrics.length > 1 && (
              <TabsList aria-label="Metric">
                {metrics.map((metric) => (
                  <TabsTrigger key={metric.id} value={metric.id}>
                    {metric.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            )}
            <ToggleGroup aria-label="View" value={[view]} onValueChange={([next]) => next && setView(next as BenchmarkView)} className="ms-auto">
              <ToggleGroupItem value="chart" aria-label="Chart">
                <ChartNoAxesColumnIcon />
              </ToggleGroupItem>
              <ToggleGroupItem value="table" aria-label="Table">
                <TableIcon />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          {metrics.map((metric) => {
            const Arrow = metric.better === "higher" ? ArrowUpIcon : ArrowDownIcon
            return (
              <TabsContent key={metric.id} value={metric.id} className="rounded-lg">
                {view === "chart" ? (
                  <ul className={cn("grid gap-2", metric.results.length > 1 && "@2xl:grid-cols-2", metric.results.length > 2 && "@2xl:@max-4xl:[&>li:last-child:nth-child(odd)]:col-span-2 @4xl:grid-cols-3")}>
                    {metric.results.map((result) => (
                      <ResultCard key={result.id} metric={metric} result={result} models={models} />
                    ))}
                  </ul>
                ) : (
                  <ResultTable metric={metric} models={models} />
                )}
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 pt-4 pb-2 text-caption text-ink-64">
                  <span className="flex items-center gap-1.5">
                    <Arrow aria-hidden className="size-3.5" />
                    {metric.better === "higher" ? "Higher is better" : "Lower is better"}
                  </span>
                  {note && <span>{note}</span>}
                  {example && <Badge variant="outline" className="h-auto min-h-5 shrink rounded-xs text-left whitespace-normal">{EXAMPLE_NOTE}</Badge>}
                </div>
              </TabsContent>
            )
          })}
        </Tabs>
      </div>
    </section>
  )
}

export { BenchmarkSection, BENCHMARK_MODELS, BENCHMARK_METRICS }
export type { BenchmarkSectionProps, BenchmarkModel, BenchmarkMetric, BenchmarkResult, BenchmarkView }
