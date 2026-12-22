"use client"

import * as React from "react"
import { Bar, BarChart, BarStack, CartesianGrid, XAxis } from "recharts"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartStackSegment,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import type { ComposerAttachment } from "@/components/ai/attachments"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader } from "@/components/dashboard/dashboard-shell"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import type { DashboardRange } from "@/components/dashboard/usage-dashboard-data"
import { PlatformSidebar, RangeToggle, SearchField } from "@/components/dashboard/usage-dashboard-nav"
import { CONNECTORS, DOCUMENTS, queriesFor, type Connector, type KbDocument } from "@/components/dashboard/knowledge-base-data"
import { SourcesPanel, StoragePanel } from "@/components/dashboard/knowledge-base-sources"
import { DocumentsPanel } from "@/components/dashboard/knowledge-base-documents"
import { RetrievalTestPanel } from "@/components/dashboard/knowledge-base-retrieval"

const chartConfig = {
  answered: { label: "Answered", color: "var(--chart-1)" },
  unanswered: { label: "No answer", color: "var(--chart-3)" },
} satisfies ChartConfig

const TICK_MS = 240
let uploadSeq = 0

type IngestState = { uploads: ComposerAttachment[]; documents: KbDocument[]; connectors: Connector[]; syncTicks: Record<string, number> }
type IngestAction =
  | { type: "tick" }
  | { type: "add"; files: ComposerAttachment[] }
  | { type: "cancel"; id: string }
  | { type: "retry"; id: string }
  | { type: "sync"; id: Connector["id"] }

function indexStep(d: KbDocument): KbDocument {
  if (d.status !== "indexing") return d
  const progress = (d.progress ?? 0) + 0.035
  if (progress < 1) return { ...d, progress }
  // Sizes come from the name so a finished upload always reports the same counts.
  const weight = d.name.length * 37
  return { ...d, status: "ready", progress: undefined, chunks: 6 + (weight % 40), tokens: 2400 + weight * 11, updated: "Just now" }
}

function ingestReducer(state: IngestState, action: IngestAction): IngestState {
  switch (action.type) {
    case "tick": {
      const done = state.uploads.filter((u) => (u.progress ?? 0) + 0.12 >= 1)
      const fresh = done.map<KbDocument>((u) => ({ id: u.id, name: u.name, source: "upload", status: "indexing", progress: 0, chunks: 0, tokens: 0, updated: "Just now" }))
      const syncTicks: Record<string, number> = {}
      const finished = new Set<string>()
      for (const [id, left] of Object.entries(state.syncTicks)) {
        if (left > 1) syncTicks[id] = left - 1
        else finished.add(id)
      }
      return {
        uploads: state.uploads.filter((u) => !done.includes(u)).map((u) => ({ ...u, progress: (u.progress ?? 0) + 0.12 })),
        documents: [...fresh, ...state.documents.map(indexStep)],
        connectors: state.connectors.map((c) => (finished.has(c.id) ? { ...c, state: "synced", lastSync: "Just now", error: undefined } : c)),
        syncTicks,
      }
    }
    case "add":
      return { ...state, uploads: [...state.uploads, ...action.files] }
    case "cancel":
      return { ...state, uploads: state.uploads.filter((u) => u.id !== action.id) }
    case "retry":
      return { ...state, documents: state.documents.map((d) => (d.id === action.id ? { ...d, status: "indexing", progress: 0, error: undefined } : d)) }
    case "sync":
      return {
        ...state,
        connectors: state.connectors.map((c) => (c.id === action.id ? { ...c, state: "syncing", lastSync: "Syncing now" } : c)),
        syncTicks: { ...state.syncTicks, [action.id]: 10 },
      }
  }
}

/** One interval drives uploads, indexing and connector syncs, and only while something is in flight. */
function useIngest() {
  const [state, dispatch] = React.useReducer(ingestReducer, { uploads: [], documents: DOCUMENTS, connectors: CONNECTORS, syncTicks: { drive: 40 } })
  const busy = state.uploads.length > 0 || state.documents.some((d) => d.status === "indexing") || Object.keys(state.syncTicks).length > 0

  React.useEffect(() => {
    if (!busy) return
    const timer = setInterval(() => dispatch({ type: "tick" }), TICK_MS)
    return () => clearInterval(timer)
  }, [busy])

  return {
    ...state,
    addFiles: (files: File[]) => dispatch({ type: "add", files: files.map((f) => ({ id: `u${++uploadSeq}`, name: f.name, size: f.size, progress: 0 })) }),
    cancelUpload: (id: string) => dispatch({ type: "cancel", id }),
    retryDoc: (id: string) => dispatch({ type: "retry", id }),
    sync: (id: Connector["id"]) => dispatch({ type: "sync", id }),
  }
}

type KnowledgeBaseProps = React.ComponentProps<"div"> & {
  defaultRange?: DashboardRange
  defaultQuery?: string
}

function KnowledgeBase({ defaultRange = "7d", defaultQuery, ...props }: KnowledgeBaseProps) {
  const [range, setRange] = React.useState<DashboardRange>(defaultRange)
  const [query, setQuery] = React.useState("")
  const [nav, setNav] = React.useState("knowledge")
  const ingest = useIngest()
  const queries = React.useMemo(() => queriesFor(range), [range])
  const ready = ingest.documents.filter((d) => d.status === "ready")
  const chunks = ready.reduce((s, d) => s + d.chunks, 0)
  const uploadedGb = ingest.documents.filter((d) => d.id.startsWith("u") && d.status === "ready").length * 0.004

  return (
    <DashboardShell sidebar={<PlatformSidebar active={nav} onActiveChange={setNav} />} {...props}>
      <DashboardShellHeader crumbs={["Acme AI", "Support copilot", "Knowledge base"]} />
      <DashboardShellContent>
        <DashboardPageHeader
          title="Knowledge base"
          description="Sources the support copilot retrieves from, with a live retrieval test."
          toolbar={
            <>
              <SearchField value={query} onValueChange={setQuery} placeholder="Filter documents" />
              <RangeToggle value={range} onValueChange={setRange} />
            </>
          }
        />
        <StatGrid className="grid-cols-2">
          <StatCard label="Documents ready" value={ready.length} delta={0.042} />
          <StatCard label="Chunks indexed" value={chunks} delta={0.057} />
          <StatCard label="Retrieval queries" value={queries.total} format="compact" delta={queries.deltas.queries} />
          <StatCard label="Answer rate" value={queries.answered} format="percent" delta={queries.deltas.answered} />
        </StatGrid>
        <div className="grid gap-3 @4xl/shell:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <SourcesPanel connectors={ingest.connectors} uploads={ingest.uploads} onFiles={ingest.addFiles} onCancel={ingest.cancelUpload} onSync={ingest.sync} />
          <StoragePanel extraGb={uploadedGb} />
        </div>
        <DocumentsPanel documents={ingest.documents} query={query} onRetry={ingest.retryDoc} />
        <div className="grid items-start gap-3 @4xl/shell:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <RetrievalTestPanel defaultQuery={defaultQuery} />
          <DashboardPanel title="Retrieval queries" description="Questions the copilot sent to this index">
            <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full">
              <BarChart data={queries.series} margin={{ left: 0, right: 0, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={20} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <BarStack radius={[3, 3, 0, 0]}>
                  <Bar dataKey="answered" shape={ChartStackSegment} fill="var(--color-answered)" />
                  <Bar dataKey="unanswered" shape={ChartStackSegment} fill="var(--color-unanswered)" />
                </BarStack>
              </BarChart>
            </ChartContainer>
          </DashboardPanel>
        </div>
      </DashboardShellContent>
    </DashboardShell>
  )
}

export { KnowledgeBase }
export type { KnowledgeBaseProps }
