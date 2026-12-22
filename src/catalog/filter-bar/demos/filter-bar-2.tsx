"use client"

import * as React from "react"
import { ActivityIcon, BotIcon, CpuIcon } from "lucide-react"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DataTable } from "@/components/dashboard/data-table"
import { FilterBar, countBy, type FilterFacet, type FilterValue } from "@/components/dashboard/filter-bar"
import { AGENT_RUNS, RUN_AGENTS, RUN_COLUMNS, RUN_MODELS, STATUS_BADGE, type AgentRunRow, type RunStatus } from "@/components/dashboard/data-table-data"

const KEYS: Record<string, (r: AgentRunRow) => string> = { status: (r) => r.status, agent: (r) => r.agent, model: (r) => r.model }

function facetsFor(rows: AgentRunRow[]): FilterFacet[] {
  const status = countBy(rows, KEYS.status)
  const agent = countBy(rows, KEYS.agent)
  const model = countBy(rows, KEYS.model)
  return [
    { id: "status", label: "Status", icon: ActivityIcon, options: (Object.keys(STATUS_BADGE) as RunStatus[]).map((s) => ({ value: s, label: STATUS_BADGE[s].label, count: status[s] ?? 0 })) },
    { id: "agent", label: "Agent", icon: BotIcon, options: RUN_AGENTS.map((a) => ({ value: a, label: a, count: agent[a] ?? 0 })) },
    { id: "model", label: "Model", icon: CpuIcon, options: RUN_MODELS.map((m) => ({ value: m, label: m, count: model[m] ?? 0 })) },
  ]
}

export default function FilterBarWithTable() {
  const [value, setValue] = React.useState<FilterValue>({ query: "", facets: { status: ["failed", "running"] } })
  const q = value.query.trim().toLowerCase()
  const rows = AGENT_RUNS.filter(
    (r) =>
      Object.entries(value.facets).every(([id, picked]) => picked.length === 0 || picked.includes(KEYS[id](r))) &&
      (!q || r.id.includes(q) || r.agent.includes(q) || r.model.includes(q))
  )
  return (
    <DashboardPanel title="Agent runs" description={`${rows.length} of ${AGENT_RUNS.length} runs`} className="w-full max-w-[880px]">
      <DataTable
        label="Filtered agent runs"
        columns={RUN_COLUMNS}
        data={rows}
        getRowId={(r) => r.id}
        searchable={false}
        minWidth={720}
        empty={{ title: "No matching runs", description: "Loosen a filter to see more." }}
        toolbar={<FilterBar facets={facetsFor(AGENT_RUNS)} value={value} onValueChange={setValue} searchPlaceholder="Search runs" className="flex-1 basis-80" />}
      />
    </DashboardPanel>
  )
}
