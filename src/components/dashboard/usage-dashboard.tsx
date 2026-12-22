"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader } from "@/components/dashboard/dashboard-shell"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import { RATE_LIMITS, usageFor, type DashboardRange } from "@/components/dashboard/usage-dashboard-data"
import { PlatformSidebar, RangeToggle, SearchField } from "@/components/dashboard/usage-dashboard-nav"
import { SpendByModelChart, TokensByModelChart } from "@/components/dashboard/usage-dashboard-charts"
import { ApiKeysPanel } from "@/components/dashboard/usage-dashboard-keys"

const RANGE_TEXT: Record<DashboardRange, string> = { "24h": "last 24 hours", "7d": "last 7 days", "30d": "last 30 days" }

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2, minimumFractionDigits: 2 })
const ENV_VARIANT = { Production: "ok", Staging: "warn", Development: "secondary" } as const

function RateLimits() {
  return (
    <DashboardPanel title="Rate limits" description="Tier 3, resets every minute">
      <ul className="flex flex-col gap-4">
        {RATE_LIMITS.map((r) => {
          const pct = r.used / r.limit
          return (
            <li key={r.label} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2 text-caption">
                <span className="truncate text-muted-foreground">{r.label}</span>
                <span className="shrink-0 tabular-nums">
                  {r.unit}
                  {compact.format(r.used)} <span className="text-muted-foreground">of {r.unit}{compact.format(r.limit)}</span>
                </span>
              </div>
              <div
                role="meter"
                aria-label={r.label}
                aria-valuemin={0}
                aria-valuemax={r.limit}
                aria-valuenow={r.used}
                className="h-1.5 overflow-hidden rounded-full bg-track"
              >
                <div
                  className={cn("h-full rounded-full transition-[width] duration-[420ms] ease-out-soft motion-reduce:transition-none", pct > 0.8 ? "bg-ember" : "bg-foreground")}
                  style={{ width: `${pct * 100}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </DashboardPanel>
  )
}

type UsageDashboardProps = React.ComponentProps<"div"> & {
  defaultRange?: DashboardRange
}

function UsageDashboard({ defaultRange = "7d", ...props }: UsageDashboardProps) {
  const [range, setRange] = React.useState<DashboardRange>(defaultRange)
  const [query, setQuery] = React.useState("")
  const [nav, setNav] = React.useState("usage")
  const usage = React.useMemo(() => usageFor(range), [range])
  const q = query.trim().toLowerCase()
  const projects = q ? usage.projects.filter((p) => p.name.toLowerCase().includes(q)) : usage.projects

  return (
    <DashboardShell sidebar={<PlatformSidebar active={nav} onActiveChange={setNav} />} {...props}>
      <DashboardShellHeader crumbs={["Acme AI", "Platform", "Usage"]} />
      <DashboardShellContent>
        <DashboardPageHeader
          title="Usage"
          description={`Tokens, spend and latency across every project, ${RANGE_TEXT[range]}.`}
          toolbar={
            <>
              <SearchField value={query} onValueChange={setQuery} placeholder="Filter projects and keys" />
              <RangeToggle value={range} onValueChange={setRange} />
            </>
          }
        />
        <StatGrid className="grid-cols-2">
          <StatCard label="Tokens" value={usage.kpis.tokens} format="compact" delta={usage.deltas.tokens} />
          <StatCard label="Spend" value={usage.kpis.spend} format="currency" delta={usage.deltas.spend} lowerIsBetter />
          <StatCard label="Requests" value={usage.kpis.requests} format="compact" delta={usage.deltas.requests} />
          <StatCard label="p95 latency" value={usage.kpis.latency} format="ms" delta={usage.deltas.latency} lowerIsBetter />
        </StatGrid>
        <div className="grid gap-3 @4xl/shell:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <DashboardPanel title="Tokens by model" description={`Input and output, ${RANGE_TEXT[range]}`}>
            <TokensByModelChart data={usage.series} />
          </DashboardPanel>
          <DashboardPanel title="Spend by model" description={`${usd.format(usage.kpis.spend)} total`}>
            <SpendByModelChart data={usage.byModel} />
          </DashboardPanel>
        </div>
        <div className="grid gap-3 @4xl/shell:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <DashboardPanel title="Top projects" description="Ranked by spend">
            <div className="-mx-3">
              <Table className="min-w-[520px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead className="text-right">Requests</TableHead>
                    <TableHead className="text-right">Tokens</TableHead>
                    <TableHead className="text-right">Spend</TableHead>
                    <TableHead className="w-28">Share</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((p) => (
                    <TableRow key={p.name}>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          <span className="font-medium">{p.name}</span>
                          <Badge variant={ENV_VARIANT[p.env as keyof typeof ENV_VARIANT]}>{p.env}</Badge>
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{compact.format(p.requests)}</TableCell>
                      <TableCell className="text-right tabular-nums">{compact.format(p.tokens)}</TableCell>
                      <TableCell className="text-right tabular-nums">{usd.format(p.spend)}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
                            <span className="block h-full rounded-full bg-chart-1" style={{ width: `${p.share * 100}%` }} />
                          </span>
                          <span className="w-8 text-right text-caption text-muted-foreground tabular-nums">{Math.round(p.share * 100)}%</span>
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                  {projects.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                        No projects match &ldquo;{query}&rdquo;
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </DashboardPanel>
          <RateLimits />
        </div>
        <ApiKeysPanel query={query} />
      </DashboardShellContent>
    </DashboardShell>
  )
}

export { UsageDashboard }
export type { UsageDashboardProps }
