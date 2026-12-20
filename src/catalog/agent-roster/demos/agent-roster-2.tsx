import { BotIcon, DatabaseIcon, GlobeIcon, MailIcon } from "lucide-react"
import { AgentStack, type RosterAgent } from "@/components/ai/agent-roster"

const AGENTS: RosterAgent[] = [
  { id: "web", name: "Browser", icon: <GlobeIcon />, status: "working" },
  { id: "db", name: "Analyst", icon: <DatabaseIcon />, status: "waiting" },
  { id: "mail", name: "Inbox", icon: <MailIcon />, status: "paused" },
  { id: "bot", name: "Helper", icon: <BotIcon />, status: "done" },
  { id: "idle", name: "Scout", status: "idle" },
]

export default function AgentRosterStack() {
  return (
    <div className="flex w-full max-w-[420px] items-center gap-3 rounded-lg bg-card px-4 py-3">
      <AgentStack agents={AGENTS} />
      <p className="min-w-0 flex-1 truncate text-ui font-medium text-foreground">Market scan</p>
      <AgentStack agents={AGENTS.slice(0, 3)} size="default" />
    </div>
  )
}
