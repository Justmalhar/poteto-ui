"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { Composer } from "@/components/ai/composer"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { StoppedRun } from "@/components/ai/stopped-run"
import { Suggestions } from "@/components/ai/suggestions"
import { Thread, ThreadItem } from "@/components/ai/thread"
import { previewReply, type AgentDraft } from "@/components/templates/agent-builder-data"
import { AgentGlyph } from "@/components/templates/agent-builder-form"

type Turn = { id: string; role: "user" | "assistant"; text: string; shown: number; status: "streaming" | "done" | "stopped" }

const THINK_MS = 700
const TICK_MS = 40

let seq = 0

function advance(text: string, from: number) {
  const match = text.slice(from).match(/^(\s*\S+){1,3}/)
  return match ? from + match[0].length : text.length
}

function AgentBuilderPreview({ agent, className }: { agent: AgentDraft; className?: string }) {
  const [turns, setTurns] = React.useState<Turn[]>([])
  const last = turns[turns.length - 1]
  const streaming = last?.role === "assistant" && last.status === "streaming"
  const name = agent.name.trim() || "Untitled agent"
  const starters = agent.starters.map((starter) => starter.trim()).filter(Boolean)

  React.useEffect(() => {
    if (!streaming) return
    const timer = setTimeout(
      () =>
        setTurns((prev) =>
          prev.map((turn) => {
            if (turn.id !== last.id) return turn
            const shown = advance(turn.text, turn.shown)
            return { ...turn, shown, status: shown >= turn.text.length ? "done" : "streaming" }
          })
        ),
      last.shown === 0 ? THINK_MS : TICK_MS
    )
    return () => clearTimeout(timer)
  }, [streaming, last])

  const send = (value: string) => {
    const text = value.trim()
    if (!text || streaming) return
    setTurns((prev) => [
      ...prev,
      { id: `p${++seq}`, role: "user", text, shown: text.length, status: "done" },
      { id: `p${++seq}`, role: "assistant", text: previewReply(text, agent), shown: 0, status: "streaming" },
    ])
  }

  const stop = () => setTurns((prev) => prev.map((turn) => (turn.status === "streaming" ? { ...turn, status: "stopped" } : turn)))

  const composer = (
    <Composer status={streaming ? "streaming" : "idle"} onSubmit={send} onStop={stop} placeholder={`Message ${name}`} />
  )

  return (
    <section aria-label="Preview" className={cn("@container flex h-full min-h-0 flex-col rounded-xl bg-card", className)}>
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 ps-4 pe-2">
        <h2 className="text-label font-medium text-foreground">Preview</h2>
        {turns.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setTurns([])} className="text-ink-64 hover:text-foreground">
            <RotateCcwIcon aria-hidden data-icon="inline-start" />
            Restart
          </Button>
        )}
      </div>
      {turns.length === 0 ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-6 text-center">
            <AgentGlyph avatar={agent.avatar} className="mb-2 size-14 [&_svg]:size-7" />
            <p className="max-w-full truncate text-heading font-medium text-foreground">{name}</p>
            {agent.description.trim() && <p className="max-w-sm text-ui text-balance text-muted-foreground">{agent.description}</p>}
            {starters.length > 0 && <Suggestions items={starters} onSelect={send} className="mt-4 justify-center" />}
          </div>
          <div className="px-3 pb-3">{composer}</div>
        </div>
      ) : (
        <Thread streaming={streaming} footer={composer} className="min-h-0 flex-1" contentClassName="px-4 @md:px-5">
          {turns.map((turn) =>
            turn.role === "user" ? (
              <ThreadItem key={turn.id} messageId={turn.id}>
                <Message role="user">{turn.text}</Message>
              </ThreadItem>
            ) : (
              <ThreadItem key={turn.id} messageId={turn.id}>
                <Message role="assistant" avatar={<AgentGlyph avatar={agent.avatar} className="size-6 [&_svg]:size-3.5" />}>
                  {turn.shown === 0 && turn.status === "streaming" ? (
                    <AgentThinking label={`${name} is thinking`} />
                  ) : turn.status === "stopped" ? (
                    <StoppedRun label="Stopped">{turn.shown > 0 && <MarkdownText text={turn.text.slice(0, turn.shown)} />}</StoppedRun>
                  ) : (
                    <MarkdownText text={turn.text.slice(0, turn.shown)} streaming={turn.status === "streaming"} />
                  )}
                </Message>
              </ThreadItem>
            )
          )}
        </Thread>
      )}
    </section>
  )
}

export { AgentBuilderPreview }
