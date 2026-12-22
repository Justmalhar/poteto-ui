"use client"

import * as React from "react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { CostWaterfall } from "@/components/dashboard/cost-waterfall"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { useDashboardRoot } from "@/components/dashboard/dashboard-shell"
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table"
import type { ModelAnalyticsRequest } from "@/components/dashboard/model-analytics-data"

const num = new Intl.NumberFormat("en-US")
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 })
const secs = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 })

function requestColumns(open: (id: string) => void): DataTableColumn<ModelAnalyticsRequest>[] {
  return [
    {
      id: "id",
      header: "Request",
      value: (r) => r.id,
      cell: (r) => (
        <button
          type="button"
          onClick={() => open(r.id)}
          data-request={r.id}
          aria-label={`Open cost breakdown for ${r.id}`}
          className="focus-ring rounded-xs font-mono text-caption underline-offset-4 outline-none hover:underline"
        >
          {r.id}
        </button>
      ),
      hideable: false,
      width: 128,
    },
    { id: "model", header: "Model", value: (r) => r.model, cell: (r) => <span className="font-medium">{r.model}</span>, sortable: true },
    { id: "cost", header: "Cost", value: (r) => r.cost, cell: (r) => usd.format(r.cost), sortable: true, align: "right", width: 84 },
    { id: "tokens", header: "Tokens", value: (r) => r.tokens, cell: (r) => num.format(r.tokens), sortable: true, align: "right", width: 96 },
    { id: "latency", header: "Latency", value: (r) => r.latency, cell: (r) => `${secs.format(r.latency / 1000)}s`, sortable: true, align: "right", width: 92 },
    { id: "project", header: "Project", value: (r) => r.project, cell: (r) => <span className="text-muted-foreground">{r.project}</span>, sortable: true },
    { id: "started", header: "Time", value: (r) => r.day * 10_000 + Number(r.time.replace(":", "")), cell: (r) => <span className="text-muted-foreground">{r.started}</span>, sortable: true, width: 120 },
  ]
}

function ModelAnalyticsRequests({ requests }: { requests: ModelAnalyticsRequest[] }) {
  const root = useDashboardRoot()
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [shown, setShown] = React.useState<ModelAnalyticsRequest | null>(null)
  const open = requests.find((r) => r.id === openId) ?? null
  // Keep the last request on screen while the sheet slides out.
  if (open && open !== shown) setShown(open)

  return (
    <DashboardPanel title="Costliest requests" description="Single calls that cost the most in this range. Open one for its cost by step">
      <DataTable
        label="Costliest requests"
        columns={requestColumns(setOpenId)}
        data={requests}
        getRowId={(r) => r.id}
        searchPlaceholder="Search requests"
        defaultSort={{ id: "cost", desc: true }}
        defaultPageSize={5}
        pageSizes={[5, 10, 25]}
        empty={{ title: "No requests in this range", description: "Widen the date range or clear a filter." }}
        onRowClick={(r) => setOpenId(r.id)}
      />
      <Sheet open={!!open} onOpenChange={(next) => !next && setOpenId(null)}>
        <SheetContent container={root} side="right" className="gap-0 p-0 data-[side=right]:w-[calc(100%-1rem)] data-[side=right]:@sm/shell:max-w-md">
          {shown && (
            <>
              <SheetHeader className="gap-1.5 p-5 pb-4 shadow-[inset_0_-1px_0_var(--border)]">
                <SheetTitle className="font-mono">{shown.id}</SheetTitle>
                <SheetDescription>
                  {shown.model} for {shown.project}, {shown.started}
                </SheetDescription>
              </SheetHeader>
              <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
                <dl className="grid grid-cols-3 gap-3 text-caption">
                  {[
                    ["Cost", usd.format(shown.cost)],
                    ["Tokens", num.format(shown.tokens)],
                    ["Latency", `${secs.format(shown.latency / 1000)}s`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-sm bg-wash-faint p-3">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="mt-0.5 text-label font-medium tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>
                <CostWaterfall title="Cost by step" steps={shown.steps} className="p-0 @md:p-0" />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </DashboardPanel>
  )
}

export { ModelAnalyticsRequests }
