"use client"

import * as React from "react"
import {
  ActivityIcon,
  ArrowRightLeftIcon,
  CheckIcon,
  DatabaseIcon,
  FilePenIcon,
  FilePlusIcon,
  FileSearchIcon,
  FileTextIcon,
  FlaskConicalIcon,
  GitPullRequestIcon,
  PauseIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker"
import { AgentPlan } from "@/components/ai/agent-plan"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { StoppedRun } from "@/components/ai/stopped-run"
import { ThreadItem } from "@/components/ai/thread"
import { ToolCall } from "@/components/ai/tool-call"
import type { AgentId, RunStep } from "@/components/templates/multi-agent-chat-data"
import { agentById, agentStatus, type Run } from "@/components/templates/multi-agent-chat-run"
import { AgentAvatar } from "@/components/templates/multi-agent-chat-roster"

const GLYPH = { idle: "pending", working: "running", done: "done" } as const

const TOOL_ICONS: Record<string, React.ReactNode> = {
  "Search code": <FileSearchIcon />,
  "Read file": <FileTextIcon />,
  "Edit file": <FilePenIcon />,
  "Run tests": <FlaskConicalIcon />,
  "Review diff": <GitPullRequestIcon />,
  "Read trace": <ActivityIcon />,
  "Run query": <DatabaseIcon />,
  "Write migration": <FilePlusIcon />,
}

const firstText = (args: Record<string, unknown>) => Object.values(args).find((value): value is string => typeof value === "string")

type Group = { agent: AgentId; items: { step: RunStep; index: number }[] } | { handoff: Extract<RunStep, { kind: "handoff" }>; index: number }

/** Consecutive steps by one agent share a single header; handoffs break the run into turns. */
function groupSteps(run: Run): Group[] {
  const current = run.script.steps[run.index]
  const cut = run.status === "stopped" && current && (current.kind === "tool" || run.shown === 0)
  const last = run.status === "done" ? run.script.steps.length - 1 : cut ? run.index - 1 : run.index
  const groups: Group[] = []
  run.script.steps.slice(0, last + 1).forEach((step, index) => {
    if (step.kind === "handoff") {
      groups.push({ handoff: step, index })
      return
    }
    const prev = groups[groups.length - 1]
    if (prev && "agent" in prev && prev.agent === step.agent) prev.items.push({ step, index })
    else groups.push({ agent: step.agent, items: [{ step, index }] })
  })
  return groups
}

function StepBody({ run, step, index }: { run: Run; step: RunStep; index: number }) {
  const current = index === run.index && run.status !== "done"
  const live = current && run.status === "running"
  if (step.kind === "tool") {
    if (current && run.status === "stopped") return null
    return (
      <ToolCall
        name={step.name}
        icon={TOOL_ICONS[step.name]}
        description={firstText(step.args)}
        status={current ? "running" : "done"}
        args={step.args}
        result={current ? undefined : step.result}
        duration={current ? undefined : step.ms / 1000}
      />
    )
  }
  if (step.kind !== "say" && step.kind !== "plan") return null
  const shown = current ? run.shown : step.text.length
  if (shown === 0) {
    return live ? <AgentThinking label={`${agentById(step.agent).name} is working`} /> : null
  }
  return (
    <>
      <MarkdownText text={step.text.slice(0, shown)} streaming={live && shown < step.text.length} />
      {step.kind === "plan" && shown >= step.text.length && (
        <AgentPlan
          title="Plan"
          steps={step.steps.map((item) => ({ label: item.label, status: GLYPH[agentStatus(run, item.agent)] }))}
        />
      )}
    </>
  )
}

function AgentTurn({ run, agent, items }: { run: Run; agent: AgentId; items: { step: RunStep; index: number }[] }) {
  const info = agentById(agent)
  const signedOff = agent === "reviewer" && run.status === "done"
  return (
    <ThreadItem messageId={`${run.id}-${items[0].index}`} className={cn("-m-1 p-1", run.status === "paused" && "[&_.animate-spin]:[animation-play-state:paused] [&_.text-shimmer]:[animation-play-state:paused]")}>
      <div className="flex min-w-0 gap-3">
        <AgentAvatar agent={info} size="sm" className="mt-px" />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex h-6 min-w-0 items-center gap-2">
            <span className="truncate text-ui font-medium text-foreground">{info.name}</span>
            <span className="hidden truncate text-caption text-muted-foreground @md:inline">{info.role}</span>
            {signedOff && (
              <Badge variant="ok" className="ms-auto">
                Signed off
              </Badge>
            )}
          </div>
          {items.map(({ step, index }) => (
            <StepBody key={index} run={run} step={step} index={index} />
          ))}
        </div>
      </div>
    </ThreadItem>
  )
}

function RunTurns({ run }: { run: Run }) {
  const tools = run.script.steps.filter((step) => step.kind === "tool").length
  return (
    <>
      <ThreadItem messageId={`${run.id}-prompt`}>
        <Message role="user">{run.prompt}</Message>
      </ThreadItem>
      {groupSteps(run).map((group) =>
        "handoff" in group ? (
          <ThreadItem key={group.index} messageId={`${run.id}-${group.index}`}>
            <Marker variant="separator" className="text-caption" role="note">
              <MarkerIcon className="grid place-items-center">
                <ArrowRightLeftIcon className="size-3.5 text-ink-3" />
              </MarkerIcon>
              <MarkerContent className="shrink-0">
                {agentById(group.handoff.from).name} handed off to {agentById(group.handoff.agent).name}
              </MarkerContent>
            </Marker>
          </ThreadItem>
        ) : (
          <AgentTurn key={group.items[0].index} run={run} agent={group.agent} items={group.items} />
        )
      )}
      {run.status === "paused" && (
        <ThreadItem messageId={`${run.id}-paused`}>
          <Marker className="w-auto text-caption">
            <MarkerIcon className="grid place-items-center">
              <PauseIcon className="size-3 fill-current text-ink-3" />
            </MarkerIcon>
            <MarkerContent>Paused. Agents hold their place until you resume.</MarkerContent>
          </Marker>
        </ThreadItem>
      )}
      {run.status === "stopped" && (
        <ThreadItem messageId={`${run.id}-stopped`}>
          <StoppedRun label="Run stopped by you" />
        </ThreadItem>
      )}
      {run.status === "done" && (
        <ThreadItem messageId={`${run.id}-done`}>
          <Marker className="w-auto text-caption">
            <MarkerIcon className="grid place-items-center">
              <CheckIcon className="size-3.5 text-ok" strokeWidth={2.5} />
            </MarkerIcon>
            <MarkerContent>
              Run finished with 4 agents and {tools} tool calls
            </MarkerContent>
          </Marker>
        </ThreadItem>
      )}
    </>
  )
}

export { RunTurns }
