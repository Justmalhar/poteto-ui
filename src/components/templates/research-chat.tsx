"use client"

import * as React from "react"
import { SquarePenIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Composer } from "@/components/ai/composer"
import { EmptyState } from "@/components/ai/empty-state"
import type { Suggestion } from "@/components/ai/suggestions"
import { Thread, ThreadItem } from "@/components/ai/thread"
import { SUGGESTIONS, type FocusMode } from "@/components/templates/research-chat-data"
import { FOCUS_MODES, FocusToggle } from "@/components/templates/research-chat-focus"
import { ResearchChatSection } from "@/components/templates/research-chat-section"
import { useResearchChat } from "@/components/templates/use-research-chat"

type ResearchChatProps = React.ComponentProps<"div"> & {
  greeting?: React.ReactNode
  description?: React.ReactNode
  suggestions?: Suggestion[]
  defaultMode?: FocusMode
}

function ResearchChat({
  greeting = "What do you want to know?",
  description = "Search the web, papers or code and follow the citations.",
  suggestions = SUGGESTIONS,
  defaultMode = "web",
  className,
  ...props
}: ResearchChatProps) {
  const [mode, setMode] = React.useState<FocusMode>(defaultMode)
  const FocusIcon = FOCUS_MODES[mode].icon
  const research = useResearchChat()
  const empty = research.sections.length === 0
  // The composer remounts when the empty state gives way to the thread; refocus it only once the user has sent, never on load.
  const [sent, setSent] = React.useState(false)
  const ask = (question: string) => {
    setSent(true)
    research.ask(question, mode)
  }

  const composer = (
    <Composer
      stacked={empty}
      status={research.running ? "streaming" : "idle"}
      onSubmit={ask}
      autoFocus={sent}
      onStop={research.stop}
      placeholder={empty ? FOCUS_MODES[mode].search : "Ask a follow-up"}
      tools={<FocusToggle value={mode} onValueChange={setMode} />}
    />
  )

  return (
    <div data-slot="research-chat" className={cn("@container flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 px-3 @md:px-4">
        <span className="min-w-0 truncate text-label font-medium text-foreground">{research.sections[0]?.question ?? "Research"}</span>
        {!empty && (
          <Button size="sm" onClick={research.reset}>
            <SquarePenIcon aria-hidden data-icon="inline-start" />
            New thread
          </Button>
        )}
      </header>
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto pt-4 pb-16">
          <EmptyState
            suggestionLayout="list"
            artwork={<FocusIcon className="size-10 text-signal" strokeWidth={1.65} />}
            greeting={greeting}
            description={description}
            suggestions={suggestions}
            onSubmit={ask}
            composer={composer}
          />
        </div>
      ) : (
        <Thread streaming={research.running} footer={composer} className="min-h-0 flex-1" contentClassName="@container flex flex-col gap-10 pb-10">
          {research.sections.map((section, index) => (
            <ThreadItem
              key={section.id}
              messageId={section.id}
              className={cn(index > 0 && "pt-10 shadow-[inset_0_1px_0_var(--border)]")}
            >
              <ResearchChatSection
                section={section}
                last={index === research.sections.length - 1}
                busy={research.running}
                onAsk={ask}
                onRewrite={() => research.rewrite(section.id)}
              />
            </ThreadItem>
          ))}
        </Thread>
      )}
    </div>
  )
}

export { ResearchChat }
export type { ResearchChatProps }
