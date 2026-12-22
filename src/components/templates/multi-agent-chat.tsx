"use client"

import * as React from "react"
import { PauseIcon, PlayIcon, SquareIcon, SquarePenIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Composer } from "@/components/ai/composer"
import { EmptyState } from "@/components/ai/empty-state"
import { Thread } from "@/components/ai/thread"
import type { Suggestion } from "@/components/ai/suggestions"
import { SUGGESTIONS } from "@/components/templates/multi-agent-chat-data"
import { AgentProgressStrip, AgentRoster, AgentStack } from "@/components/templates/multi-agent-chat-roster"
import { useAgentRun } from "@/components/templates/multi-agent-chat-run"
import { RunTurns } from "@/components/templates/multi-agent-chat-thread"

type MultiAgentChatProps = React.ComponentProps<"div"> & {
  greeting?: React.ReactNode
  description?: React.ReactNode
  suggestions?: Suggestion[]
  /** Starts this task on mount, so the screen opens mid-run. */
  initialTask?: string
}

function MultiAgentChat({
  greeting = "Give the team a task.",
  description = "A planner splits it, then a researcher, a coder and a reviewer take turns until it is signed off.",
  suggestions = SUGGESTIONS,
  initialTask,
  className,
  ...props
}: MultiAgentChatProps) {
  const run = useAgentRun(initialTask)
  const empty = run.runs.length === 0
  const status = run.active?.status
  // The composer remounts when the empty state gives way to the thread; refocus it only once the user has sent, never on load.
  const [sent, setSent] = React.useState(false)
  const start = (task: string) => {
    setSent(true)
    run.start(task)
  }

  const composer = (
    <Composer
      status={run.busy ? "streaming" : "idle"}
      onSubmit={start}
      autoFocus={sent}
      onStop={run.stop}
      placeholder={empty ? "Describe the task" : status === "paused" ? "Paused" : run.busy ? "Agents are working" : "Give the team another task"}
    />
  )

  return (
    <div data-slot="multi-agent-chat" className={cn("@container flex h-full min-h-0 w-full bg-background", className)} {...props}>
      <AgentRoster run={run} className="hidden pt-1.5 @2xl:flex" />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 px-4">
          <span className="@2xl:hidden">
            <AgentStack run={run} />
          </span>
          <span className="min-w-0 flex-1 truncate px-1 text-label font-medium text-foreground">
            {run.active?.script.title ?? "Agent team"}
          </span>
          {status === "running" && (
            <Button variant="ghost" size="sm" onClick={run.pause} className="text-ink-64 hover:text-foreground">
              <PauseIcon aria-hidden data-icon="inline-start" />
              Pause
            </Button>
          )}
          {status === "paused" && (
            <Button variant="secondary" size="sm" onClick={run.resume}>
              <PlayIcon aria-hidden data-icon="inline-start" />
              Resume
            </Button>
          )}
          {run.busy && (
            <Button variant="ghost" size="icon-sm" aria-label="Stop run" onClick={run.stop} className="text-ink-3 hover:text-foreground @max-md:hidden">
              <SquareIcon aria-hidden className="fill-current" />
            </Button>
          )}
          {!empty && !run.busy && (
            <Button size="sm" onClick={run.reset}>
              <SquarePenIcon aria-hidden data-icon="inline-start" />
              New run
            </Button>
          )}
        </header>
        {!empty && <AgentProgressStrip run={run} />}
        {empty ? (
          <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto pt-4 pb-12">
            <EmptyState
              artwork={<AgentStack run={run} />}
              greeting={greeting}
              description={description}
              suggestions={suggestions}
              onSubmit={start}
              composer={composer}
            />
          </div>
        ) : (
          <Thread streaming={status === "running"} footer={composer} className="min-h-0 flex-1">
            {run.runs.map((item) => (
              <RunTurns key={item.id} run={item} />
            ))}
          </Thread>
        )}
      </div>
    </div>
  )
}

export { MultiAgentChat }
export type { MultiAgentChatProps }
