"use client"

import * as React from "react"
import { CodeXmlIcon, ListChecksIcon, SearchIcon, ShieldCheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import {
  AgentAvatar as BaseAgentAvatar,
  AgentRoster as BaseAgentRoster,
  AgentStack as BaseAgentStack,
  type AgentPresence,
  type RosterAgent,
} from "@/components/ai/agent-roster"
import { AGENTS, type Agent, type AgentId } from "@/components/templates/multi-agent-chat-data"
import type { AgentRun, AgentStatus } from "@/components/templates/multi-agent-chat-run"

const ICONS: Record<AgentId, React.ComponentType<{ className?: string }>> = {
  planner: ListChecksIcon,
  researcher: SearchIcon,
  coder: CodeXmlIcon,
  reviewer: ShieldCheckIcon,
}

const icon = (agent: Agent) => {
  const Icon = ICONS[agent.id]
  const color = { planner: "text-chart-1", researcher: "text-chart-2", coder: "text-chart-3", reviewer: "text-ok" }
  return <Icon className={color[agent.id]} />
}

function presence(run: AgentRun, status: AgentStatus): AgentPresence {
  if (status === "working" && run.active?.status === "paused") return "paused"
  return status
}

const rosterAgents = (run: AgentRun): RosterAgent[] =>
  AGENTS.map((agent) => ({ id: agent.id, name: agent.name, role: agent.role, icon: icon(agent), status: presence(run, run.statusOf(agent.id)) }))

function AgentAvatar({ agent, ...props }: { agent: Agent; size?: "default" | "sm" | "xs"; className?: string; children?: React.ReactNode }) {
  return <BaseAgentAvatar agent={{ name: agent.name, icon: icon(agent) }} {...props} />
}

function AgentRoster({ run, className }: { run: AgentRun; className?: string }) {
  return <BaseAgentRoster agents={rosterAgents(run)} className={className} />
}

function AgentStack({ run }: { run: AgentRun }) {
  return <BaseAgentStack agents={rosterAgents(run)} />
}

function AgentProgressStrip({ run }: { run: AgentRun }) {
  return (
    <div className="@container">
      <ol aria-label="Progress by agent" className="mx-auto grid w-full max-w-[720px] grid-cols-4 gap-3 px-4 pb-3 @3xl:px-6">
        {AGENTS.map((agent) => {
          const progress = run.progressOf(agent.id)
          const status = run.statusOf(agent.id)
          return (
            <li key={agent.id} data-status={status} className="flex min-w-0 flex-col gap-1.5">
              <span
                className={cn(
                  "truncate text-meta font-medium text-muted-foreground transition-colors duration-[260ms]",
                  status === "working" && "text-foreground"
                )}
              >
                {agent.name}
              </span>
              <Progress value={progress * 100} aria-label={`${agent.name}, ${Math.round(progress * 100)} percent`} />
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export { AgentAvatar, AgentRoster, AgentStack, AgentProgressStrip }
