"use client"

import * as React from "react"
import { SquarePenIcon, PanelsTopLeftIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Composer } from "@/components/ai/composer"
import { EmptyState } from "@/components/ai/empty-state"
import { Suggestions, type Suggestion } from "@/components/ai/suggestions"
import { Thread } from "@/components/ai/thread"
import { TOOLS } from "@/components/templates/generative-chat-data"
import { GenerativeChatTurns, TOOL_ICONS } from "@/components/templates/generative-chat-turns"
import { useGenerativeChat } from "@/components/templates/use-generative-chat"

const CHIP_ORDER = ["weather", "stock", "order", "place", "event", "table"]

const SUGGESTIONS: Suggestion[] = [...TOOLS].sort((a, b) => CHIP_ORDER.indexOf(a.card) - CHIP_ORDER.indexOf(b.card)).map((tool) => {
  const Icon = TOOL_ICONS[tool.card]
  return { label: tool.suggestion, icon: <Icon aria-hidden /> }
})

type GenerativeChatProps = React.ComponentProps<"div"> & {
  greeting?: React.ReactNode
  description?: React.ReactNode
  suggestions?: Suggestion[]
}

function GenerativeChat({
  greeting = "Ask, and see the answer",
  description = "Weather, stocks, orders, places, events and comparisons come back as live cards.",
  suggestions = SUGGESTIONS,
  className,
  ...props
}: GenerativeChatProps) {
  const chat = useGenerativeChat()
  const empty = chat.turns.length === 0
  const last = chat.turns[chat.turns.length - 1]
  // The composer remounts when the empty state gives way to the thread; refocus it only once the user has sent, never on load.
  const [sent, setSent] = React.useState(false)
  const send = (text: string) => {
    setSent(true)
    chat.send(text)
  }
  const offerTools = last?.role === "assistant" && !last.tool && last.phase === "done"

  const composer = (
    <Composer
      status={chat.busy ? "streaming" : "idle"}
      onSubmit={send}
      autoFocus={sent}
      onStop={chat.stop}
      placeholder={empty ? "Ask anything" : "Ask a follow-up"}
    />
  )

  return (
    <div data-slot="generative-chat" className={cn("@container flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 px-3 @md:px-4">
        <span className="truncate text-label font-medium text-foreground">Interactive answers</span>
        {!empty && (
          <Button size="sm" onClick={chat.reset}>
            <SquarePenIcon aria-hidden data-icon="inline-start" />
            New chat
          </Button>
        )}
      </header>
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto pt-4 pb-12">
          <EmptyState
            artwork={<PanelsTopLeftIcon className="size-10 text-chart-4" strokeWidth={1.65} />}
            greeting={greeting}
            description={description}
            suggestions={suggestions}
            onSubmit={send}
            composer={composer}
          />
        </div>
      ) : (
        <Thread
          streaming={chat.busy}
          className="min-h-0 flex-1"
          footer={
            <div className="flex flex-col gap-2">
              {offerTools && <Suggestions items={suggestions} onSelect={send} className="no-scrollbar flex-nowrap overflow-x-auto [&>*]:shrink-0" />}
              {composer}
            </div>
          }
        >
          <GenerativeChatTurns turns={chat.turns} onRegenerate={chat.regenerate} onAdd={chat.add} />
        </Thread>
      )}
    </div>
  )
}

export { GenerativeChat }
export type { GenerativeChatProps }
