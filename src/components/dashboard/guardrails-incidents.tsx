"use client"

import * as React from "react"
import { ArrowUpRightIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Message } from "@/components/ai/message"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { useDashboardRoot } from "@/components/dashboard/dashboard-shell"
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table"
import { POLICIES, type GuardrailIncident, type IncidentSeverity } from "@/components/dashboard/guardrails-data"

const SEVERITY: Record<IncidentSeverity, { label: string; variant: "destructive" | "warn" | "secondary" | "outline"; rank: number }> = {
  critical: { label: "Critical", variant: "destructive", rank: 3 },
  high: { label: "High", variant: "warn", rank: 2 },
  medium: { label: "Medium", variant: "secondary", rank: 1 },
  low: { label: "Low", variant: "outline", rank: 0 },
}
const policyTitle = (id: string) => POLICIES.find((p) => p.id === id)?.title ?? id

/** `text` with the first copy of `match` wrapped in a mark. */
function Highlighted({ text, match }: { text: string; match: string }) {
  const at = text.toLowerCase().indexOf(match.toLowerCase())
  if (at < 0 || !match) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-xs bg-[color-mix(in_srgb,var(--destructive)_18%,var(--card))] px-0.5 text-foreground">
        {text.slice(at, at + match.length)}
        <span className="sr-only"> (matched)</span>
      </mark>
      {text.slice(at + match.length)}
    </>
  )
}

function TranscriptSheet({ incident, onOpenChange }: { incident: GuardrailIncident | null; onOpenChange: (open: boolean) => void }) {
  const root = useDashboardRoot()
  // Keep the last incident on screen while the sheet slides out.
  const [shown, setShown] = React.useState(incident)
  if (incident && incident !== shown) setShown(incident)
  const inc = incident ?? shown

  return (
    <Sheet open={incident !== null} onOpenChange={onOpenChange}>
      <SheetContent container={root} side="right" className="gap-0 p-0 data-[side=right]:w-[calc(100%-1rem)] data-[side=right]:@sm/shell:max-w-md">
        {inc && (
          <>
            <SheetHeader className="gap-2 p-5 pb-4 shadow-[inset_0_-1px_0_var(--border)]">
              <div className="flex min-w-0 items-center gap-2 pr-8">
                <SheetTitle className="truncate font-mono text-label">{inc.conversation}</SheetTitle>
                <Badge variant={SEVERITY[inc.severity].variant}>{SEVERITY[inc.severity].label}</Badge>
              </div>
              <SheetDescription>
                {policyTitle(inc.policy)}, rule {inc.rule}. {inc.action} on {inc.time}.
              </SheetDescription>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
              {inc.turns.map((t, i) => (
                <Message key={i} role={t.role} animate={false} className="[&_[data-slot=message-prose]]:text-ui">
                  <Highlighted text={t.text} match={inc.match} />
                </Message>
              ))}
            </div>
            <dl className="grid shrink-0 grid-cols-2 gap-3 px-5 py-3 text-caption shadow-[inset_0_1px_0_var(--border)]">
              <div>
                <dt className="text-muted-foreground">Sent by</dt>
                <dd className="font-mono">{inc.user}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Incident</dt>
                <dd className="font-mono">{inc.id}</dd>
              </div>
            </dl>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function GuardrailsIncidents({ incidents }: { incidents: GuardrailIncident[] }) {
  const [openId, setOpenId] = React.useState<string | null>(null)
  const columns: DataTableColumn<GuardrailIncident>[] = [
    {
      id: "severity",
      header: "Severity",
      value: (r) => SEVERITY[r.severity].rank,
      cell: (r) => <Badge variant={SEVERITY[r.severity].variant}>{SEVERITY[r.severity].label}</Badge>,
      sortable: true,
      width: 104,
    },
    {
      id: "rule",
      header: "Matched rule",
      value: (r) => `${policyTitle(r.policy)} ${r.rule}`,
      hideable: false,
      cell: (r) => (
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{r.rule}</span>
          <span className="truncate text-caption text-muted-foreground">{policyTitle(r.policy)}</span>
        </span>
      ),
    },
    {
      id: "match",
      header: "Matched text",
      value: (r) => r.match,
      cell: (r) => <span className="block max-w-48 truncate font-mono text-caption">{r.match}</span>,
    },
    { id: "action", header: "Action", value: (r) => r.action, sortable: true, cell: (r) => <span className="text-muted-foreground">{r.action}</span>, width: 96 },
    { id: "time", header: "Time", value: (r) => r.id, sortable: true, cell: (r) => <span className="text-muted-foreground tabular-nums">{r.time}</span>, width: 140 },
    {
      id: "open",
      header: "",
      hideable: false,
      align: "right",
      width: 150,
      cell: (r) => (
        <Button variant="ghost" size="xs" onClick={() => setOpenId(r.id)} aria-label={`View ${r.id} in transcript`} className="text-muted-foreground hover:text-foreground">
          View in transcript
          <ArrowUpRightIcon aria-hidden data-icon="inline-end" />
        </Button>
      ),
    },
  ]

  return (
    <DashboardPanel title="Incidents" description={`${incidents.length} in the last 48 hours`}>
      <DataTable
        label="Guardrail incidents"
        columns={columns}
        data={incidents}
        getRowId={(r) => r.id}
        searchPlaceholder="Search rule or text"
        defaultSort={{ id: "time", desc: true }}
        minWidth={760}
        onRowClick={(r) => setOpenId(r.id)}
        empty={{ title: "No incidents", description: "Nothing tripped a guardrail in this window." }}
      />
      <TranscriptSheet incident={incidents.find((i) => i.id === openId) ?? null} onOpenChange={(open) => !open && setOpenId(null)} />
    </DashboardPanel>
  )
}

export { GuardrailsIncidents }
