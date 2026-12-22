import { UptimeTracker } from "@/components/dashboard/uptime-tracker"
import { SERVICES } from "@/components/dashboard/uptime-tracker-data"

export default function UptimeTrackerServices() {
  return (
    <div className="w-full max-w-[680px]">
      <UptimeTracker title="Service health" description="Point at a day, or use the arrow keys" services={SERVICES} />
    </div>
  )
}
