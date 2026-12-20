"use client"

import * as React from "react"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { InlineCitation } from "@/components/ai/inline-citation"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { MessageActions } from "@/components/ai/message-actions"
import { StoppedRun } from "@/components/ai/stopped-run"
import { StreamingCaret } from "@/components/ai/streaming-text"
import { ThreadItem } from "@/components/ai/thread"
import type { AssistantTurn, ChatTurn } from "@/components/templates/use-scripted-chat"

function AssistantBody({ turn }: { turn: AssistantTurn }) {
  const streaming = turn.status === "streaming"
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {turn.segments.map(({ segment, start, end }, index) => {
        if (turn.shown <= start) return null
        const visible = turn.full.slice(start, Math.min(end, turn.shown))
        const active = streaming && turn.shown < end + 2
        if (segment.kind === "md") return <MarkdownText key={index} text={visible} streaming={active} />
        return (
          <p key={index} className="text-prose font-normal text-foreground">
            {visible}
            {turn.shown >= end ? <InlineCitation index={1} source={segment.source} /> : active && <StreamingCaret />}
          </p>
        )
      })}
    </div>
  )
}

type ChatTurnsProps = {
  turns: ChatTurn[]
  thinking: boolean
  onResume: (id: string) => void
  onRegenerate: (id: string) => void
}

function ChatTurns({ turns, thinking, onResume, onRegenerate }: ChatTurnsProps) {
  return (
    <>
      {turns.map((turn, index) => (
        <ThreadItem key={turn.id} messageId={turn.id}>
          {turn.role === "user" ? (
            <Message role="user">{turn.text}</Message>
          ) : (
            <Message
              role="assistant"
              footer={
                turn.status === "done" && (
                  <div className="flex items-center gap-2">
                    <MessageActions
                      content={turn.full}
                      onRegenerate={() => onRegenerate(turn.id)}
                      reveal={index === turns.length - 1 ? "always" : "hover"}
                    />
                    <span className="truncate text-caption text-muted-foreground">{turn.model}</span>
                  </div>
                )
              }
            >
              {turn.status === "stopped" ? (
                <StoppedRun label="Stopped by you" onContinue={() => onResume(turn.id)}>
                  {turn.shown > 0 && <AssistantBody turn={turn} />}
                </StoppedRun>
              ) : (
                <AssistantBody turn={turn} />
              )}
            </Message>
          )}
        </ThreadItem>
      ))}
      {thinking && (
        <ThreadItem messageId="thinking">
          <AgentThinking label="Thinking" />
        </ThreadItem>
      )}
    </>
  )
}

export { ChatTurns }
export type { ChatTurnsProps }
