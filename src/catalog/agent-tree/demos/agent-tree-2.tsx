import { AgentTree } from "@/components/dashboard/agent-tree"
import { AGENT_TREE } from "@/components/dashboard/agent-tree-data"

export default function AgentTreeNarrow() {
  return (
    <div className="w-full max-w-[380px]">
      <AgentTree root={AGENT_TREE} defaultCollapsed={["research"]} title="Launch run" />
    </div>
  )
}
