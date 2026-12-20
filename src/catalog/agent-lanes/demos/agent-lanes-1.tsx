import { AgentLanes } from "@/components/dashboard/agent-lanes"
import { AGENT_LANES } from "@/components/dashboard/agent-lanes-data"

export default function AgentLanesDemo() {
  return (
    <div className="w-full max-w-[860px]">
      <AgentLanes lanes={AGENT_LANES} now={44} />
    </div>
  )
}
