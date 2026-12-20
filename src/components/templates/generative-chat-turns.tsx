"use client"

import * as React from "react"
import { CalendarIcon, CloudSunIcon, MapPinIcon, PackageIcon, TableIcon, TrendingUpIcon } from "lucide-react"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { Message } from "@/components/ai/message"
import { MessageActions } from "@/components/ai/message-actions"
import { StoppedRun } from "@/components/ai/stopped-run"
import { StreamingCaret } from "@/components/ai/streaming-text"
import { ThreadItem } from "@/components/ai/thread"
import { ToolCall } from "@/components/ai/tool-call"
import { GenerativeChatCard } from "@/components/templates/generative-chat-card"
import type { CardKind } from "@/components/templates/generative-chat-data"
import { replyOf, type GenAssistantTurn, type GenTurn } from "@/components/templates/use-generative-chat"

const TOOL_ICONS: Record<CardKind, typeof CloudSunIcon> = {
  weather: CloudSunIcon,
  stock: TrendingUpIcon,
  order: PackageIcon,
  place: MapPinIcon,
  event: CalendarIcon,
  table: TableIcon,
}

function AssistantTurn({ turn, last, onRegenerate, onAdd }: { turn: GenAssistantTurn; last: boolean; onRegenerate: () => void; onAdd: () => void }) {
  const { tool, phase } = turn
  const calling = phase === "calling"
  const cancelled = phase === "cancelled"
  const text = replyOf(turn).slice(0, turn.shown)

  if (!tool && calling) return <AgentThinking label="Thinking" />
  if (!tool && cancelled) return <StoppedRun label="Stopped by you" continueLabel="Run again" onContinue={onRegenerate} />

  const Icon = tool ? TOOL_ICONS[tool.card] : null
  return (
    <Message
      role="assistant"
      footer={
        (phase === "done" || phase === "stopped") && (
          <MessageActions key={turn.shown} content={replyOf(turn)} onRegenerate={onRegenerate} reveal={last ? "always" : "hover"} />
        )
      }
    >
      <div className="flex min-w-0 flex-col gap-3">
        {tool && cancelled && <StoppedRun label={`Stopped before ${tool.tool} returned`} continueLabel="Run again" onContinue={onRegenerate} />}
        {tool && Icon && !cancelled && (
          <ToolCall
            name={tool.tool}
            icon={<Icon />}
            description={tool.description}
            status={calling ? "running" : "done"}
            duration={calling ? undefined : 1.6}
            args={tool.args}
            result={calling ? undefined : tool.data}
          />
        )}
        {tool && !cancelled && <GenerativeChatCard tool={tool} loading={calling} added={turn.added} onAdd={onAdd} />}
        {turn.shown > 0 && (
          <p aria-live="polite" aria-busy={phase === "writing"}>
            {text}
            {phase === "writing" && <StreamingCaret />}
          </p>
        )}
        {phase === "stopped" && <p className="text-ui text-muted-foreground">Stopped by you.</p>}
      </div>
    </Message>
  )
}

type GenerativeChatTurnsProps = {
  turns: GenTurn[]
  onRegenerate: (id: string) => void
  onAdd: (id: string) => void
}

function GenerativeChatTurns({ turns, onRegenerate, onAdd }: GenerativeChatTurnsProps) {
  return turns.map((turn, index) => (
    <ThreadItem key={turn.id} messageId={turn.id}>
      {turn.role === "user" ? (
        <Message role="user">{turn.text}</Message>
      ) : (
        <AssistantTurn turn={turn} last={index === turns.length - 1} onRegenerate={() => onRegenerate(turn.id)} onAdd={() => onAdd(turn.id)} />
      )}
    </ThreadItem>
  ))
}

export { GenerativeChatTurns, TOOL_ICONS }
