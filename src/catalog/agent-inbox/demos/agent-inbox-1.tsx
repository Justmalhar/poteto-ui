import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { AgentInbox } from "@/components/dashboard/agent-inbox"
import { INBOX_ITEMS } from "@/components/dashboard/agent-inbox-data"

export default function AgentInboxDefault() {
  return (
    <DashboardPanel title="Inbox" description="Background tasks waiting on you" className="w-full max-w-[640px]">
      <AgentInbox defaultItems={INBOX_ITEMS} />
    </DashboardPanel>
  )
}
