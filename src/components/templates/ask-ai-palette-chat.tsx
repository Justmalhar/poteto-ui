"use client"

import * as React from "react"
import { SparklesIcon, SquarePenIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { Thread } from "@/components/ai/thread"
import type { Source } from "@/components/ai/sources"
import type { useStreamedChat } from "@/components/templates/assistant-modal-chat"
import { AnswerBody } from "@/components/templates/ask-ai-palette-panel"

/** The docs site's full chat page, where "Continue in chat" carries the palette's thread. */
function AskAiPaletteChat({ chat, onNewChat }: { chat: ReturnType<typeof useStreamedChat<Source[]>>; onNewChat: () => void }) {
  const last = chat.turns[chat.turns.length - 1]
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2 px-4">
        <SparklesIcon aria-hidden className="size-4 text-ink-3" />
        <h1 className="min-w-0 flex-1 truncate text-label font-medium text-foreground">Ask AI</h1>
        {chat.turns.length > 0 && (
          <Button variant="ghost" size="sm" onClick={onNewChat} className="text-ink-64 hover:text-foreground">
            <SquarePenIcon aria-hidden data-icon="inline-start" />
            New chat
          </Button>
        )}
      </div>
      <Thread
        streaming={chat.busy}
        className="min-h-0 flex-1"
        footer={
          <Composer
            status={chat.busy ? "streaming" : "idle"}
            onSubmit={(value) => chat.send(value)}
            onStop={chat.stop}
            placeholder={chat.turns.length ? "Ask a follow-up" : "Ask about the Northwind API"}
          />
        }
      >
        <div className="flex flex-col gap-6">
          {chat.turns.length === 0 && (
            <p className="pt-10 text-center text-prose text-muted-foreground">Answers come from the docs, with sources you can check.</p>
          )}
          {chat.turns.map((turn) =>
            turn.role === "user" ? (
              <Message key={turn.id} role="user">
                {turn.text}
              </Message>
            ) : (
              <Message key={turn.id} role="assistant">
                <AnswerBody answer={turn} thinking={false} />
              </Message>
            )
          )}
          {chat.thinking && last?.role === "user" && <AnswerBody thinking />}
        </div>
      </Thread>
    </div>
  )
}

export { AskAiPaletteChat }
