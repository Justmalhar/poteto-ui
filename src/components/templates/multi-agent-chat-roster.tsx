"use client"

import * as React from "react"
import { CodeXmlIcon, ListChecksIcon, SearchIcon, ShieldCheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { StepGlyph } from "@/components/ai/agent-plan"
import { AGENTS, type Agent, type AgentId } from "@/components/templates/multi-agent-chat-data"
import type { AgentRun, AgentStatus } from "@/components/templates/multi-agent-chat-run"

const ICONS: Record<AgentId, React.ComponentType<{ className?: string }>> = {
  planner: ListChecksIcon,
  researcher: SearchIcon,
  coder: CodeXmlIcon,
  reviewer: ShieldCheckIcon,
}

const STATUS_LABEL: Record<AgentStatus, string> = { idle: "Idle", working: "Working", done: "Done" }
const GLYPH = { idle: "pending", working: "running", done: "done" } as const

function AgentAvatar({ agent, size = "default", className, children }: { agent: Agent; size?: "default" | "sm" | "xs"; className?: string; children?: React.ReactNode }) {
  const Icon = ICONS[agent.id]
  return (
    <Avatar size={size} className={className}>
      <AvatarFallback className="bg-wash text-ink-2">
        <Icon className={size === "default" ? "size-4" : "size-3"} />
      </AvatarFallback>
      {children}
    </Avatar>
  )
}

function statusText(run: AgentRun, status: AgentStatus) {
  if (status === "working" && run.active?.status === "paused") return "Paused"
  return STATUS_LABEL[status]
}

function AgentRoster({ run, className }: { run: AgentRun; className?: string }) {
  return (
    <aside aria-label="Agents" className={cn("flex w-72 shrink-0 flex-col gap-1 bg-stage p-3", className)}>
      <div className="flex h-9 items-center justify-between px-2">
        <h2 className="text-label font-medium text-foreground">Agents</h2>
        <span className="text-caption text-muted-foreground tabular-nums">
          {AGENTS.filter((agent) => run.statusOf(agent.id) === "done").length} of {AGENTS.length} done
        </span>
      </div>
      <ul className="flex flex-col gap-1">
        {AGENTS.map((agent) => {
          const status = run.statusOf(agent.id)
          return (
            <li
              key={agent.id}
              data-status={status}
              className="flex min-w-0 items-center gap-3 rounded-md px-2 py-2.5 transition-colors duration-[260ms] data-[status=working]:bg-card"
            >
              <AgentAvatar agent={agent} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-ui font-medium text-foreground">{agent.name}</span>
                <span className="truncate text-caption text-muted-foreground">{agent.role}</span>
              </div>
              <span aria-live="polite" className="flex shrink-0 items-center gap-1.5 text-caption font-medium text-muted-foreground">
                <StepGlyph status={GLYPH[status]} className="size-3.5 [&_svg]:size-3.5" />
                <span aria-hidden>{statusText(run, status)}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

function AgentStack({ run }: { run: AgentRun }) {
  const label = AGENTS.map((agent) => `${agent.name} ${statusText(run, run.statusOf(agent.id)).toLowerCase()}`).join(", ")
  return (
    <AvatarGroup role="img" aria-label={label}>
      {AGENTS.map((agent) => {
        const status = run.statusOf(agent.id)
        return (
          <AgentAvatar key={agent.id} agent={agent} size="sm" className={cn(status === "idle" && "opacity-60")}>
            {status !== "idle" && (
              <AvatarBadge
                className={cn(status === "done" ? "bg-ok" : "bg-foreground animate-pulse motion-reduce:animate-none")}
              />
            )}
          </AgentAvatar>
        )
      })}
    </AvatarGroup>
  )
}

function AgentProgressStrip({ run }: { run: AgentRun }) {
  return (
    <ol aria-label="Progress by agent" className="mx-auto grid w-full max-w-[720px] grid-cols-4 gap-3 px-4 pb-3 @md:px-6">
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
  )
}

export { AgentAvatar, AgentRoster, AgentStack, AgentProgressStrip }
