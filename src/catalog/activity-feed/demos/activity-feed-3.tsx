import { ActivityFeed } from "@/components/dashboard/activity-feed"
import { ACTIVITY_EVENTS } from "@/components/dashboard/activity-feed-data"

export default function ActivityFeedNarrow() {
  return (
    <div className="w-full max-w-[360px]">
      <ActivityFeed events={ACTIVITY_EVENTS} defaultFilter="agents" pageSize={4} title="Agent activity" />
    </div>
  )
}
