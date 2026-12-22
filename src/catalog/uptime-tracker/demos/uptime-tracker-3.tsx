import { UptimeTracker } from "@/components/dashboard/uptime-tracker"
import { SERVICES } from "@/components/dashboard/uptime-tracker-data"

export default function UptimeTrackerNarrow() {
  return (
    <div className="w-full max-w-[320px]">
      <UptimeTracker title="Service health" services={SERVICES.slice(0, 1)} />
    </div>
  )
}
