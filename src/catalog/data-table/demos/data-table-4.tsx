import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DataTable } from "@/components/dashboard/data-table"
import { AGENT_RUNS, RUN_COLUMNS } from "@/components/dashboard/data-table-data"

export default function DataTableCompact() {
  return (
    <DashboardPanel title="Run log" description="Compact rows fit a full day on one screen" className="w-full max-w-[880px]">
      <DataTable
        label="Run log"
        columns={RUN_COLUMNS}
        data={AGENT_RUNS}
        getRowId={(r) => r.id}
        defaultDensity="compact"
        defaultPageSize={25}
        searchPlaceholder="Search runs"
        minWidth={720}
      />
    </DashboardPanel>
  )
}
