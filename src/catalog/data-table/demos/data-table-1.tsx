import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DataTable } from "@/components/dashboard/data-table"
import { AGENT_RUNS, RUN_COLUMNS } from "@/components/dashboard/data-table-data"

export default function DataTableAgentRuns() {
  return (
    <DashboardPanel title="Agent runs" description="Every run from the last 24 hours" className="w-full max-w-[880px]">
      <DataTable
        label="Agent runs"
        columns={RUN_COLUMNS}
        data={AGENT_RUNS}
        getRowId={(r) => r.id}
        searchPlaceholder="Search runs"
        defaultSort={{ id: "cost", desc: true }}
        minWidth={720}
      />
    </DashboardPanel>
  )
}
