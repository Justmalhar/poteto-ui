import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { AgentInbox } from "@/components/dashboard/agent-inbox"
import { INBOX_ITEMS } from "@/components/dashboard/agent-inbox-data"

export default function AgentInboxReview() {
  return (
    <DashboardPanel title="Review queue" description="Approve or reject and the task moves on" className="w-full max-w-[400px]">
      <AgentInbox defaultItems={INBOX_ITEMS} defaultFilter="review" />
    </DashboardPanel>
  )
}
