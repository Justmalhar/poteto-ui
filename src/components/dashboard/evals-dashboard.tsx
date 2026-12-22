"use client"

import * as React from "react"
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts"
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  PlayIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader } from "@/components/dashboard/dashboard-shell"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import type { DashboardRange } from "@/components/dashboard/usage-dashboard-data"
import { PlatformSidebar, RangeToggle, SearchField } from "@/components/dashboard/usage-dashboard-nav"
import { SUITES, scoreSeries, suiteScore, type EvalMetric, type EvalSuite } from "@/components/dashboard/evals-dashboard-data"
import { EvalCasesTable, type CasePhase, type CaseResult } from "@/components/dashboard/evals-dashboard-cases"

const STEP_MS = 520
const VOLUME: Record<DashboardRange, { cases: number; spend: number; casesDelta: number; spendDelta: number }> = {
  "24h": { cases: 412, spend: 18.42, casesDelta: 0.083, spendDelta: 0.041 },
  "7d": { cases: 2884, spend: 131.7, casesDelta: 0.212, spendDelta: 0.164 },
  "30d": { cases: 11920, spend: 540.1, casesDelta: 0.47, spendDelta: 0.391 },
}

function initialResults() {
  const out: Record<string, CaseResult> = {}
  for (const s of SUITES) for (const c of s.cases) out[c.id] = { output: c.output, score: c.score, reasoning: c.reasoning }
  return out
}

function formatMetric(m: EvalMetric, v: number) {
  if (m.unit === "ms") return `${Math.round(v).toLocaleString("en-US")}ms`
  if (m.unit === "usd") return `$${v.toFixed(4)}`
  return v.toFixed(2)
}

function isRegression(m: EvalMetric) {
  if (m.higherIsBetter) return m.latest < m.baseline - 0.01
  return m.latest > m.baseline * 1.05
}

function SuiteList({ suites, active, scores, onSelect }: { suites: EvalSuite[]; active: string; scores: Record<string, number>; onSelect: (id: string) => void }) {
  return (
    <DashboardPanel title="Suites" description={`${suites.length} suites, ${suites.reduce((n, s) => n + s.cases.length, 0)} cases`}>
      <ul className="-mx-2 flex flex-col gap-0.5">
        {suites.map((s) => {
          const score = scores[s.id]
          const pass = score >= s.threshold
          return (
            <li key={s.id}>
              <button
                type="button"
                aria-current={s.id === active ? "true" : undefined}
                onClick={() => onSelect(s.id)}
                className={cn(
                  "press flex w-full items-center gap-3 rounded-md px-2 py-2 text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus motion-reduce:transition-none",
                  s.id === active && "bg-wash-on hover:bg-wash-on"
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-ui font-medium">{s.name}</span>
                  <span className="truncate text-caption text-muted-foreground">{s.scorer}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-0.5">
                  <span className="font-mono text-ui tabular-nums">{score.toFixed(2)}</span>
                  <span className={cn("text-meta", pass ? "text-muted-foreground" : "text-destructive")}>{pass ? `above ${s.threshold.toFixed(2)}` : `below ${s.threshold.toFixed(2)}`}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </DashboardPanel>
  )
}

function Comparison({ suite, latestScore }: { suite: EvalSuite; latestScore: number }) {
  const metrics = suite.metrics.map((m, i) => (i === 0 ? { ...m, latest: latestScore } : m))
  const regressions = metrics.filter(isRegression).length
  return (
    <DashboardPanel
      title="Latest run versus baseline"
      description="Baseline is the last run promoted to main"
      action={regressions > 0 ? <Badge variant="destructive">{regressions} regressed</Badge> : <Badge variant="ok">No regressions</Badge>}
    >
      <div className="-mx-3">
        <Table className="min-w-[420px]">
          <TableHeader>
            <TableRow>
              <TableHead>Metric</TableHead>
              <TableHead className="text-right">Baseline</TableHead>
              <TableHead className="text-right">Latest</TableHead>
              <TableHead className="text-right">Change</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {metrics.map((m) => {
              const bad = isRegression(m)
              const diff = m.latest - m.baseline
              const Arrow = diff >= 0 ? ArrowUpRightIcon : ArrowDownRightIcon
              const pct = m.unit ? `${((diff / m.baseline) * 100).toFixed(1)}%` : diff.toFixed(2)
              return (
                <TableRow key={m.name} className={cn(bad && "bg-[color-mix(in_srgb,var(--destructive)_7%,var(--card))] hover:bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))]")}>
                  <TableCell className="font-medium">
                    <span className="flex items-center gap-2">
                      {m.name}
                      {bad && <span className="text-meta text-destructive">Regression</span>}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono text-caption text-muted-foreground tabular-nums">{formatMetric(m, m.baseline)}</TableCell>
                  <TableCell className="text-right font-mono text-caption tabular-nums">{formatMetric(m, m.latest)}</TableCell>
                  <TableCell className="text-right">
                    <span className={cn("inline-flex items-center gap-1 font-mono text-caption tabular-nums", bad ? "text-destructive" : "text-muted-foreground")}>
                      <Arrow aria-hidden className="size-3.5" />
                      {pct.replace("-", "")}
                    </span>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </DashboardPanel>
  )
}

type EvalsDashboardProps = React.ComponentProps<"div"> & {
  defaultRange?: DashboardRange
  defaultSuite?: string
}

function EvalsDashboard({ defaultRange = "7d", defaultSuite = SUITES[0].id, ...props }: EvalsDashboardProps) {
  const [range, setRange] = React.useState<DashboardRange>(defaultRange)
  const [suiteId, setSuiteId] = React.useState(defaultSuite)
  const [query, setQuery] = React.useState("")
  const [nav, setNav] = React.useState("evals")
  const [results, setResults] = React.useState(initialResults)
  const [run, setRun] = React.useState<{ suite: string; index: number } | null>(null)
  const [extra, setExtra] = React.useState<Record<string, number>>({})

  const suite = SUITES.find((s) => s.id === suiteId) ?? SUITES[0]
  const scores = Object.fromEntries(SUITES.map((s) => [s.id, suiteScore(s.cases.map((c) => results[c.id]))]))
  const series = React.useMemo(() => scoreSeries(range), [range])
  const chartData = extra[suite.id] !== undefined ? [...series, { ...series[series.length - 1], label: "Now", [suite.id]: extra[suite.id] }] : series

  // One case per tick, so the table visibly works through the suite before the scores land.
  React.useEffect(() => {
    if (!run) return
    const s = SUITES.find((x) => x.id === run.suite)!
    const timer = setTimeout(() => {
      const c = s.cases[run.index]
      const next = { ...results, [c.id]: c.rerun }
      setResults(next)
      if (run.index + 1 < s.cases.length) setRun({ suite: run.suite, index: run.index + 1 })
      else {
        setRun(null)
        setExtra((e) => ({ ...e, [s.id]: Math.round(suiteScore(s.cases.map((x) => next[x.id])) * 1000) / 1000 }))
      }
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [run, results])

  const phases: Record<string, CasePhase> = {}
  if (run && run.suite === suite.id) suite.cases.forEach((c, i) => (phases[c.id] = i < run.index ? "done" : i === run.index ? "running" : "queued"))

  const q = query.trim().toLowerCase()
  const cases = q ? suite.cases.filter((c) => `${c.input} ${c.expected} ${results[c.id].output}`.toLowerCase().includes(q)) : suite.cases
  const config = { [suite.id]: { label: suite.name, color: "var(--chart-1)" } } satisfies ChartConfig
  const passed = suite.cases.filter((c) => results[c.id].score >= suite.threshold).length
  // The shipped case scores are the last run, so a pass rate delta only exists once this suite has run again.
  const passedBefore = suite.cases.filter((c) => c.score >= suite.threshold).length
  const passDelta = suite.id in extra && passedBefore > 0 ? passed / passedBefore - 1 : undefined

  return (
    <DashboardShell sidebar={<PlatformSidebar active={nav} onActiveChange={setNav} />} {...props}>
      <DashboardShellHeader
        className="pr-3 @md/shell:pr-5"
        crumbs={["Acme AI", "Platform", "Evals"]}
        actions={
          <Button size="sm" loading={run !== null} disabled={run !== null} onClick={() => setRun({ suite: suite.id, index: 0 })}>
            <PlayIcon data-icon="inline-start" aria-hidden />
            Run evals
          </Button>
        }
      />
      <DashboardShellContent>
        <DashboardPageHeader
          title="Evals"
          description="Offline evaluation suites for every agent, scored on each deploy."
          toolbar={
            <>
              <SearchField value={query} onValueChange={setQuery} placeholder="Search cases" />
              <RangeToggle value={range} onValueChange={setRange} />
            </>
          }
        />
        <StatGrid className="grid-cols-2">
          <StatCard label={`${suite.name} score`} value={scores[suite.id]} format="score" delta={(scores[suite.id] - suite.metrics[0].baseline) / suite.metrics[0].baseline} />
          <StatCard label="Pass rate" value={passed / suite.cases.length} format="percent" delta={passDelta} deltaLabel="vs last run" />
          <StatCard label="Cases run" value={VOLUME[range].cases} delta={VOLUME[range].casesDelta} />
          <StatCard label="Eval spend" value={VOLUME[range].spend} format="currency" delta={VOLUME[range].spendDelta} lowerIsBetter />
        </StatGrid>
        <div className="grid gap-3 @4xl/shell:grid-cols-[260px_minmax(0,1fr)]">
          <SuiteList suites={SUITES} active={suite.id} scores={scores} onSelect={setSuiteId} />
          <DashboardPanel
            title={`${suite.name} score`}
            description={`Mean score per run, threshold ${suite.threshold.toFixed(2)}`}
            action={<span className="font-mono text-heading tabular-nums">{scores[suite.id].toFixed(2)}</span>}
          >
            <ChartContainer config={config} className="aspect-auto h-56 w-full">
              <LineChart data={chartData} margin={{ left: 0, right: 12, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={20} />
                <YAxis domain={[0.5, 1]} ticks={[0.5, 0.6, 0.7, 0.8, 0.9, 1]} tickLine={false} axisLine={false} width={36} tickFormatter={(v: number) => v.toFixed(1)} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                <ReferenceLine
                  y={suite.threshold}
                  stroke="var(--destructive)"
                  strokeDasharray="4 4"
                />
                <Line dataKey={suite.id} type="monotone" stroke={`var(--color-${suite.id})`} strokeWidth={2} dot={{ r: 2.5 }} activeDot={{ r: 4 }} animationDuration={820} />
              </LineChart>
            </ChartContainer>
          </DashboardPanel>
        </div>
        <Comparison suite={suite} latestScore={scores[suite.id]} />
        <DashboardPanel
          title="Test cases"
          description={`${passed} of ${suite.cases.length} passing. Open a row for the diff and the judge's reasoning.`}
        >
          {run && run.suite === suite.id && (
            <Progress value={(run.index / suite.cases.length) * 100} aria-live="polite">
              <ProgressLabel>
                Running case {run.index + 1} of {suite.cases.length}
              </ProgressLabel>
              <ProgressValue className="ml-auto text-caption text-muted-foreground tabular-nums" />
            </Progress>
          )}
          <EvalCasesTable cases={cases} results={results} phases={phases} threshold={suite.threshold} />
        </DashboardPanel>
      </DashboardShellContent>
    </DashboardShell>
  )
}

export { EvalsDashboard }
export type { EvalsDashboardProps }
