"use client"

import * as React from "react"
import { FileSearchIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { Composer } from "@/components/ai/composer"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { MessageActions } from "@/components/ai/message-actions"
import { Reasoning } from "@/components/ai/reasoning"
import { StoppedRun } from "@/components/ai/stopped-run"
import { Suggestions } from "@/components/ai/suggestions"
import { Thread, ThreadItem } from "@/components/ai/thread"
import { ToolCall } from "@/components/ai/tool-call"
import { advanceWords } from "@/components/templates/stream-words"

type HeroChatReply = { keywords: RegExp; text: string }

type HeroChatProps = {
  title?: string
  suggestions?: string[]
  replies?: HeroChatReply[]
  className?: string
}

type Turn = { id: string; role: "user" | "assistant"; text: string; shown: number; status: "streaming" | "done" | "stopped" }

const THINK_MS = 800
const TICK_MS = 45

const SUGGESTIONS = ["Draft the release note", "Which teams are affected?", "Compare it with Q2"]

const REPLIES: HeroChatReply[] = [
  {
    keywords: /release|note|announce/i,
    text: "Here is a first draft:\n\n**Onboarding, faster.** New workspaces now start with SSO, a sample project and a guided first run. Invites go out in one step, and the setup checklist remembers where you left off.\n\nWant it shorter for the changelog?",
  },
  {
    keywords: /team|affect|who/i,
    text: "Three teams touch these docs:\n\n- **Support** owns the setup checklist and its macros\n- **Growth** runs the sample project experiment\n- **Platform** maintains SSO and the invite flow\n\nSupport has the most pages to update, eleven of the fourteen.",
  },
  {
    keywords: /q2|compare|before|last/i,
    text: "Against Q2, setup went from **seven steps to four**. SSO moved from a settings page into the first run, and the sample project replaced the empty state. Median time to first message fell from 9 minutes to 3.",
  },
]

const FALLBACK =
  "I checked the workspace docs and could not find that exactly. The closest match is the Q3 onboarding guide; I can summarise it, draft a note from it or list who owns each section."

const SEED: Turn[] = [
  { id: "s1", role: "user", text: "What changed in the Q3 onboarding docs?", shown: 40, status: "done" },
  {
    id: "s2",
    role: "assistant",
    text: "Four things changed:\n\n1. **SSO** is set up during the first run, not in settings\n2. New workspaces open on a **sample project** instead of an empty state\n3. Invites send in one step from the welcome screen\n4. The setup checklist now **saves progress** between sessions",
    shown: Number.MAX_SAFE_INTEGER,
    status: "done",
  },
]

let seq = 0

// A working chat slab for a hero: one finished exchange, starter chips, and scripted replies that stream locally.
function HeroChat({ title = "Poteto", suggestions = SUGGESTIONS, replies = REPLIES, className }: HeroChatProps) {
  const [turns, setTurns] = React.useState<Turn[]>(SEED)
  const last = turns[turns.length - 1]
  const streaming = last.role === "assistant" && last.status === "streaming"
  const touched = turns.length > SEED.length

  React.useEffect(() => {
    if (!streaming) return
    const timer = setTimeout(
      () =>
        setTurns((prev) =>
          prev.map((turn) => {
            if (turn.id !== last.id) return turn
            const shown = advanceWords(turn.text, turn.shown)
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
    const reply = replies.find((r) => r.keywords.test(text))?.text ?? FALLBACK
    setTurns((prev) => [
      ...prev,
      { id: `h${++seq}`, role: "user", text, shown: text.length, status: "done" },
      { id: `h${++seq}`, role: "assistant", text: reply, shown: 0, status: "streaming" },
    ])
  }

  const stop = () => setTurns((prev) => prev.map((turn) => (turn.status === "streaming" ? { ...turn, status: "stopped" } : turn)))

  return (
    <div data-slot="hero-chat" className={cn("@container flex h-[580px] min-h-0 w-full flex-col overflow-hidden rounded-xl bg-card", className)}>
      <div className="flex h-12 shrink-0 items-center gap-2 pr-2 pl-5">
        <span className="text-ui font-medium text-foreground">{title}</span>
        <span className="text-caption text-muted-foreground">{streaming ? "Working" : "Ready"}</span>
        {touched && (
          <Button variant="ghost" size="sm" className="ml-auto text-ink-64 hover:text-foreground" onClick={() => setTurns(SEED)}>
            <RotateCcwIcon aria-hidden data-icon="inline-start" />
            Restart
          </Button>
        )}
      </div>
      <Thread
        streaming={streaming}
        defaultScrollPosition="start"
        className="min-h-0 flex-1"
        contentClassName="flex flex-col gap-6 px-4 py-4 @md:px-6"
        footer={
          <div className="flex flex-col gap-2.5">
            {!streaming && <Suggestions items={suggestions} onSelect={send} className="no-scrollbar flex-nowrap overflow-x-auto [&>*]:shrink-0" />}
            <Composer status={streaming ? "streaming" : "idle"} onSubmit={send} onStop={stop} placeholder="Ask about your docs" />
          </div>
        }
      >
        {turns.map((turn, index) =>
          turn.role === "user" ? (
            <ThreadItem key={turn.id} messageId={turn.id}>
              <Message role="user" animate={index >= SEED.length}>
                {turn.text}
              </Message>
            </ThreadItem>
          ) : (
            <ThreadItem key={turn.id} messageId={turn.id}>
              <Message
                role="assistant"
                animate={index >= SEED.length}
                footer={turn.status === "done" ? <MessageActions content={turn.text} reveal="always" /> : undefined}
              >
                {turn.id === "s2" ? (
                  <div className="flex flex-col gap-3">
                    <Reasoning duration={2}>Find the Q3 onboarding pages, diff them against the June versions, then list what a new admin would notice.</Reasoning>
                    <ToolCall name="Search docs" icon={<FileSearchIcon />} description="onboarding, changed since Jul 1" status="done" duration={0.8} />
                    <MarkdownText text={turn.text} />
                  </div>
                ) : turn.shown === 0 && turn.status === "streaming" ? (
                  <AgentThinking label="Poteto is reading your docs" />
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
    </div>
  )
}

export { HeroChat }
export type { HeroChatProps, HeroChatReply }
