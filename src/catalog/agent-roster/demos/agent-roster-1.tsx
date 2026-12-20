import { CodeXmlIcon, ListChecksIcon, SearchIcon, ShieldCheckIcon, PenLineIcon } from "lucide-react"
import { AgentRoster, type RosterAgent } from "@/components/ai/agent-roster"

const AGENTS: RosterAgent[] = [
  { id: "planner", name: "Planner", role: "Breaks the task into steps", icon: <ListChecksIcon />, status: "done" },
  { id: "researcher", name: "Researcher", role: "Reads docs and traces", icon: <SearchIcon />, status: "done" },
  { id: "coder", name: "Coder", role: "Writes the change", icon: <CodeXmlIcon />, status: "working" },
  { id: "reviewer", name: "Reviewer", role: "Checks and signs off", icon: <ShieldCheckIcon />, status: "waiting" },
  { id: "writer", name: "Writer", role: "Drafts release notes", icon: <PenLineIcon />, status: "idle" },
]

export default function AgentRosterPanel() {
  return (
    <div className="w-full max-w-[320px] overflow-hidden rounded-xl bg-card p-1.5 [&>aside]:rounded-lg">
      <AgentRoster agents={AGENTS} className="w-full" />
    </div>
  )
}
