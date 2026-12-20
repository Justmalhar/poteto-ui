"use client"

import * as React from "react"
import { SquarePenIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ai/empty-state"
import { Thread } from "@/components/ai/thread"
import type { Suggestion } from "@/components/ai/suggestions"
import { ChatComposer, MODELS, modelName } from "@/components/templates/chat-composer"
import { ChatTurns } from "@/components/templates/chat-turns"
import { SUGGESTIONS, useScriptedChat } from "@/components/templates/use-scripted-chat"

type ChatStarterProps = React.ComponentProps<"div"> & {
  greeting?: React.ReactNode
  description?: React.ReactNode
  suggestions?: Suggestion[]
  defaultModel?: string
}

function ChatStarter({
  greeting = "What are we building today?",
  description = "Ask about code, data or docs. Replies come from a local script, so nothing leaves the page.",
  suggestions = SUGGESTIONS,
  defaultModel = MODELS[0].id,
  className,
  ...props
}: ChatStarterProps) {
  const [model, setModel] = React.useState(defaultModel)
  const chat = useScriptedChat({ model: modelName(model) })
  const empty = chat.turns.length === 0 && !chat.thinking

  const composer = (
    <ChatComposer
      model={model}
      onModelChange={setModel}
      usedK={chat.usedK}
      busy={chat.busy}
      onSubmit={chat.send}
      onStop={chat.stop}
      placeholder={empty ? "Ask anything" : "Ask a follow-up"}
    />
  )

  return (
    <div data-slot="chat-starter" className={cn("flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 px-3 md:px-4">
        <span className="truncate text-label font-medium text-foreground">{empty ? "New chat" : "Chat"}</span>
        {!empty && (
          <Button variant="ghost" size="sm" onClick={chat.reset} className="text-ink-64 hover:text-foreground">
            <SquarePenIcon aria-hidden data-icon="inline-start" />
            New chat
          </Button>
        )}
      </header>
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto pb-12">
          <EmptyState
            greeting={greeting}
            description={description}
            suggestions={suggestions}
            onSubmit={chat.send}
            composer={composer}
          />
        </div>
      ) : (
        <Thread streaming={chat.busy} footer={composer} className="min-h-0 flex-1">
          <ChatTurns turns={chat.turns} thinking={chat.thinking} onResume={chat.resume} onRegenerate={chat.regenerate} />
        </Thread>
      )}
    </div>
  )
}

export { ChatStarter }
export type { ChatStarterProps }
