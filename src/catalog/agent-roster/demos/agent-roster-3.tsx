import { CodeXmlIcon, SearchIcon, ShieldCheckIcon } from "lucide-react"
import { AgentRoster } from "@/components/ai/agent-roster"

export default function AgentRosterPaused() {
  return (
    <div className="w-full max-w-[320px] overflow-hidden rounded-xl bg-card p-1.5 [&>aside]:rounded-lg">
      <AgentRoster
        title="Night shift"
        className="w-full"
        agents={[
          { id: "a", name: "Researcher", role: "Summarising 40 tickets", icon: <SearchIcon />, status: "paused" },
          { id: "b", name: "Coder", role: "Waiting for the summary", icon: <CodeXmlIcon />, status: "idle" },
          { id: "c", name: "Reviewer", role: "Signed off on yesterday's batch", icon: <ShieldCheckIcon />, status: "done" },
        ]}
      />
    </div>
  )
}
