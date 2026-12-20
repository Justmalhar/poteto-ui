import { DashboardPanel } from "@/components/dashboard/dashboard-panel"

export default function DashboardPanelGrid() {
  return (
    <div className="@container w-full max-w-[720px]">
      <div className="grid gap-4 @lg:grid-cols-2">
        <DashboardPanel title="Success rate" description="Last 24 hours">
          <p className="text-figure font-medium tabular-nums">97.4%</p>
        </DashboardPanel>
        <DashboardPanel title="Median duration" description="Last 24 hours">
          <p className="text-figure font-medium tabular-nums">18.4s</p>
        </DashboardPanel>
      </div>
    </div>
  )
}
