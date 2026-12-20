import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DataTable } from "@/components/dashboard/data-table"
import { RUN_COLUMNS } from "@/components/dashboard/data-table-data"

export default function DataTableStates() {
  return (
    <div className="grid w-full max-w-[880px] gap-4">
      <DashboardPanel title="Loading" description="Skeleton rows hold the layout while runs load">
        <DataTable label="Runs loading" columns={RUN_COLUMNS} data={[]} getRowId={(r) => r.id} loading selectable minWidth={720} />
      </DashboardPanel>
      <DashboardPanel title="Empty" description="A new project before its first run">
        <DataTable
          label="No runs yet"
          columns={RUN_COLUMNS}
          data={[]}
          getRowId={(r) => r.id}
          minWidth={720}
          empty={{ title: "No runs yet", description: "Trigger an agent and its runs land here." }}
        />
      </DashboardPanel>
    </div>
  )
}
