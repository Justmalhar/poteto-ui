"use client"

import * as React from "react"
import { ActivityIcon, BotIcon, CpuIcon } from "lucide-react"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { EMPTY_FILTER, FilterBar, countBy, type FilterFacet, type FilterValue } from "@/components/dashboard/filter-bar"
import { AGENT_RUNS, RUN_AGENTS, RUN_MODELS, STATUS_BADGE, type RunStatus } from "@/components/dashboard/data-table-data"

const status = countBy(AGENT_RUNS, (r) => r.status)
const agent = countBy(AGENT_RUNS, (r) => r.agent)
const model = countBy(AGENT_RUNS, (r) => r.model)

const FACETS: FilterFacet[] = [
  { id: "status", label: "Status", icon: ActivityIcon, options: (Object.keys(STATUS_BADGE) as RunStatus[]).map((s) => ({ value: s, label: STATUS_BADGE[s].label, count: status[s] ?? 0 })) },
  { id: "agent", label: "Agent", icon: BotIcon, options: RUN_AGENTS.map((a) => ({ value: a, label: a, count: agent[a] ?? 0 })) },
  { id: "model", label: "Model", icon: CpuIcon, options: RUN_MODELS.map((m) => ({ value: m, label: m, count: model[m] ?? 0 })) },
]

export default function FilterBarFacets() {
  const [value, setValue] = React.useState<FilterValue>(EMPTY_FILTER)
  return (
    <DashboardPanel title="Filters" description="Open a facet, search inside it and tick a few options" className="w-full max-w-[720px]">
      <FilterBar facets={FACETS} value={value} onValueChange={setValue} searchPlaceholder="Search runs" />
    </DashboardPanel>
  )
}
