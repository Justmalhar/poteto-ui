import { ActivityFeed } from "@/components/dashboard/activity-feed"
import { ACTIVITY_EVENTS } from "@/components/dashboard/activity-feed-data"

export default function ActivityFeedDemo() {
  return (
    <div className="w-full max-w-[560px]">
      <ActivityFeed events={ACTIVITY_EVENTS} description="Agents and people across the workspace" />
    </div>
  )
}
