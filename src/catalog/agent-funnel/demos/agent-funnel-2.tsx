import { AgentFunnel } from "@/components/dashboard/agent-funnel"
import { VOICE } from "@/components/dashboard/agent-funnel-data"

export default function AgentFunnelZero() {
  return (
    <div className="w-full max-w-[820px]">
      <AgentFunnel title="Phone bookings" description="First day of the voice agent" segments={VOICE} noun={["call", "calls"]} />
    </div>
  )
}
