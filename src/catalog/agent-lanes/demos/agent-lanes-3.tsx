import { AgentLanes } from "@/components/dashboard/agent-lanes"
import { AGENT_LANES } from "@/components/dashboard/agent-lanes-data"

export default function AgentLanesNarrow() {
  return (
    <div className="w-full max-w-[360px]">
      <AgentLanes lanes={AGENT_LANES.slice(0, 3)} now={44} title="Lanes" />
    </div>
  )
}
