import { AgentFunnel } from "@/components/dashboard/agent-funnel"
import { CHANNELS } from "@/components/dashboard/agent-funnel-data"

export default function AgentFunnelChannels() {
  return (
    <div className="w-full max-w-[820px]">
      <AgentFunnel title="From question to resolution" description="Support agent, Dec 7 to Dec 13" segments={CHANNELS} />
    </div>
  )
}
