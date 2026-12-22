import { AgentFunnel } from "@/components/dashboard/agent-funnel"
import { CHANNELS } from "@/components/dashboard/agent-funnel-data"

export default function AgentFunnelNarrow() {
  return (
    <div className="w-full max-w-[360px]">
      <AgentFunnel title="Email to resolution" segments={CHANNELS.slice(1)} />
    </div>
  )
}
