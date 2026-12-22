import { UptimeTracker } from "@/components/dashboard/uptime-tracker"
import { NEW_SERVICE } from "@/components/dashboard/uptime-tracker-data"

export default function UptimeTrackerGaps() {
  return (
    <div className="w-full max-w-[680px]">
      <UptimeTracker title="New services" description="Voice launched on Dec 3 and is down now" services={NEW_SERVICE} />
    </div>
  )
}
