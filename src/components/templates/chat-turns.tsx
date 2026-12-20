"use client"

import * as React from "react"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { Attachments } from "@/components/ai/attachments"
import { BranchSwitcher } from "@/components/ai/branch-switcher"
import { InlineCitation } from "@/components/ai/inline-citation"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { MessageActions } from "@/components/ai/message-actions"
import { StoppedRun } from "@/components/ai/stopped-run"
import { StreamingCaret } from "@/components/ai/streaming-text"
import { ThreadItem } from "@/components/ai/thread"
import type { ChatTurn, Version } from "@/components/templates/use-scripted-chat"

function AssistantBody({ turn }: { turn: Version }) {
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
  onSelectVersion: (id: string, index: number) => void
}

function ChatTurns({ turns, thinking, onResume, onRegenerate, onSelectVersion }: ChatTurnsProps) {
  return (
    <>
      {turns.map((turn, index) => {
        if (turn.role === "user") {
          return (
            <ThreadItem key={turn.id} messageId={turn.id}>
              {turn.files.length > 0 && <Attachments items={turn.files} className="justify-end ps-[20%]" />}
              <Message role="user">{turn.text}</Message>
            </ThreadItem>
          )
        }
        const version = turn.versions[turn.active]
        const done = version.status === "done"
        const branched = turn.versions.length > 1
        return (
          <ThreadItem key={turn.id} messageId={turn.id}>
            <Message
              role="assistant"
              footer={
                (done || branched) && (
                  <div className="@container flex w-full min-w-0 items-center gap-1">
                    <BranchSwitcher
                      index={turn.active}
                      count={turn.versions.length}
                      onIndexChange={(next) => onSelectVersion(turn.id, next)}
                    />
                    {done && (
                      <MessageActions
                        key={turn.active}
                        content={version.full}
                        onRegenerate={() => onRegenerate(turn.id)}
                        reveal={index === turns.length - 1 ? "always" : "hover"}
                        className="min-w-0"
                      >
                        <span className="ms-1.5 hidden truncate text-caption text-muted-foreground @xs:inline">{version.model}</span>
                      </MessageActions>
                    )}
                  </div>
                )
              }
            >
              {version.status === "stopped" ? (
                <StoppedRun label="Stopped by you" onContinue={() => onResume(turn.id)}>
                  {version.shown > 0 && <AssistantBody turn={version} />}
                </StoppedRun>
              ) : (
                <AssistantBody turn={version} />
              )}
            </Message>
          </ThreadItem>
        )
      })}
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
