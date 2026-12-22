"use client"

import * as React from "react"
import { BotIcon, ClockIcon, PauseIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { StepGlyph } from "@/components/ai/agent-plan"

type AgentPresence = "idle" | "working" | "waiting" | "done" | "paused"

type RosterAgent = {
  id: string
  name: string
  role?: string
  icon?: React.ReactNode
  status: AgentPresence
}

const PRESENCE_LABEL: Record<AgentPresence, string> = {
  idle: "Idle",
  working: "Working",
  waiting: "Waiting",
  done: "Done",
  paused: "Paused",
}

function PresenceGlyph({ status, className }: { status: AgentPresence; className?: string }) {
  if (status === "waiting") return <ClockIcon aria-hidden className={cn("size-3.5 text-warn", className)} strokeWidth={2.5} />
  if (status === "paused") return <PauseIcon aria-hidden className={cn("size-3.5 text-ink-3", className)} strokeWidth={2.5} />
  return (
    <span aria-hidden className="contents">
      <StepGlyph status={status === "working" ? "running" : status === "done" ? "done" : "pending"} className={cn("size-3.5 [&_svg]:size-3.5", className)} />
    </span>
  )
}

type AgentAvatarProps = {
  agent: Pick<RosterAgent, "name" | "icon">
  size?: "default" | "sm" | "xs"
  className?: string
  children?: React.ReactNode
}

function AgentAvatar({ agent, size = "default", className, children }: AgentAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      <AvatarFallback className={cn("bg-wash text-ink-2", size === "default" ? "[&_svg]:size-4" : "[&_svg]:size-3")}>
        {agent.icon ?? <BotIcon aria-hidden />}
      </AvatarFallback>
      {children}
    </Avatar>
  )
}

const ACTIVE: AgentPresence[] = ["working", "waiting", "paused"]

function AgentRoster({ agents, title = "Agents", className, ...props }: Omit<React.ComponentProps<"aside">, "title"> & { agents: RosterAgent[]; title?: React.ReactNode }) {
  return (
    <aside aria-label={typeof title === "string" ? title : "Agents"} className={cn("flex w-72 shrink-0 flex-col gap-1 bg-stage p-3", className)} {...props}>
      <div className="flex h-9 items-center justify-between px-2">
        <h2 className="text-label font-medium text-foreground">{title}</h2>
        <span className="text-caption text-muted-foreground tabular-nums">
          {agents.filter((agent) => agent.status === "done").length} of {agents.length} done
        </span>
      </div>
      <ul className="flex flex-col gap-1">
        {agents.map((agent) => (
          <li
            key={agent.id}
            data-status={agent.status}
            data-active={ACTIVE.includes(agent.status) || undefined}
            className="flex min-w-0 items-center gap-3 rounded-md px-2 py-2.5 transition-colors duration-[260ms] data-active:bg-card motion-reduce:transition-none"
          >
            <AgentAvatar agent={agent} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-ui font-medium text-foreground">{agent.name}</span>
              {agent.role && <span className="truncate text-caption text-muted-foreground">{agent.role}</span>}
            </div>
            <span aria-live="polite" className="flex shrink-0 items-center gap-1.5 text-caption font-medium text-muted-foreground">
              <PresenceGlyph status={agent.status} />
              <span>{PRESENCE_LABEL[agent.status]}</span>
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}

const BADGE: Record<AgentPresence, string | null> = {
  idle: null,
  working: "bg-foreground animate-pulse motion-reduce:animate-none",
  waiting: "bg-warn",
  done: "bg-ok",
  paused: "bg-ink-52",
}

function AgentStack({ agents, size = "sm", className }: { agents: RosterAgent[]; size?: "default" | "sm" | "xs"; className?: string }) {
  const label = agents.map((agent) => `${agent.name} ${PRESENCE_LABEL[agent.status].toLowerCase()}`).join(", ")
  return (
    <AvatarGroup role="img" aria-label={label} className={cn(size !== "default" && "-space-x-0.5", className)}>
      {agents.map((agent) => {
        const badge = BADGE[agent.status]
        return (
          <AgentAvatar key={agent.id} agent={agent} size={size} className={cn(agent.status === "idle" && "[&_svg]:opacity-60")}>
            {badge && <AvatarBadge className={badge} />}
          </AgentAvatar>
        )
      })}
    </AvatarGroup>
  )
}

export { AgentAvatar, AgentRoster, AgentStack, PresenceGlyph }
export type { AgentPresence, RosterAgent, AgentAvatarProps }
