"use client"

import * as React from "react"
import { ArrowLeftIcon, ChevronDownIcon, ChevronRightIcon, HistoryIcon, MoreHorizontalIcon, SquarePenIcon } from "lucide-react"
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Composer } from "@/components/ai/composer"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { Suggestions } from "@/components/ai/suggestions"
import { Thread } from "@/components/ai/thread"
import { TypingIndicator } from "@/components/ai/typing-indicator"
import type { useStreamedChat } from "@/components/templates/assistant-modal-chat"
import { AGENT, PAST, type PastConversation } from "@/components/templates/assistant-modal-data"

type View = "chat" | "history"

type AssistantModalWindowProps = {
  chat: ReturnType<typeof useStreamedChat>
  autoFocus?: boolean
  quickReplies: string[]
  view: View
  onViewChange: (view: View) => void
  onNewChat: () => void
  onOpenPast: (conversation: PastConversation) => void
  onMinimize: () => void
}

function AssistantModalWindow({ chat, autoFocus, quickReplies, view, onViewChange, onNewChat, onOpenPast, onMinimize }: AssistantModalWindowProps) {
  const showChips = chat.turns.length === 1 && !chat.busy
  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 px-3">
        {view === "history" ? (
          <>
            <Button variant="ghost" size="icon" aria-label="Back to chat" onClick={() => onViewChange("chat")} className="text-ink-3 hover:text-foreground">
              <ArrowLeftIcon aria-hidden />
            </Button>
            <h2 className="min-w-0 flex-1 truncate text-label font-medium text-foreground">Past conversations</h2>
          </>
        ) : (
          <>
            <Avatar size="lg" className="ml-1">
              <AvatarFallback className="bg-primary text-primary-foreground">{AGENT.initials}</AvatarFallback>
              <AvatarBadge className="bg-ok ring-popover" />
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
              <h2 className="truncate text-label font-medium text-foreground">
                {AGENT.name}
                <span className="text-muted-foreground"> from {AGENT.team}</span>
              </h2>
              <p className="truncate text-caption text-muted-foreground">Online, replies in under a minute</p>
            </div>
          </>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Conversation options" className="text-ink-3 hover:text-foreground" />}>
            <MoreHorizontalIcon aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={onNewChat}>
              <SquarePenIcon aria-hidden />
              New conversation
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onViewChange("history")}>
              <HistoryIcon aria-hidden />
              Past conversations
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="ghost" size="icon" aria-label="Minimize chat" onClick={onMinimize} className="text-ink-3 hover:text-foreground">
          <ChevronDownIcon aria-hidden />
        </Button>
      </header>
      {view === "history" ? (
        <PastList onOpen={onOpenPast} onNewChat={onNewChat} />
      ) : (
        <Thread
          streaming={chat.busy}
          className="min-h-0 flex-1"
          contentClassName="px-4 py-4 @3xl:px-4"
          footer={
            <Composer
              autoFocus={autoFocus}
              status={chat.busy ? "streaming" : "idle"}
              onSubmit={(value) => chat.send(value)}
              onStop={chat.stop}
              placeholder={`Message ${AGENT.name}`}
            />
          }
        >
          <div className="flex flex-col gap-6">
            {chat.turns.map((turn) =>
              turn.role === "user" ? (
                <Message key={turn.id} role="user">
                  {turn.text}
                </Message>
              ) : (
                <Message key={turn.id} role="assistant">
                  <MarkdownText text={turn.text.slice(0, turn.shown)} streaming={turn.status === "streaming"} />
                  {turn.status === "stopped" && <p className="mt-2 text-caption text-muted-foreground">Stopped</p>}
                </Message>
              )
            )}
            {showChips && <Suggestions items={quickReplies} onSelect={(value) => chat.send(value)} />}
            {chat.thinking && <TypingIndicator label={`${AGENT.name} is typing`} className="self-start" />}
          </div>
        </Thread>
      )}
    </>
  )
}

function PastList({ onOpen, onNewChat }: { onOpen: (conversation: PastConversation) => void; onNewChat: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-3">
      <ul className="flex flex-col">
        {PAST.map((conversation) => (
          <li key={conversation.id}>
            <button
              type="button"
              onClick={() => onOpen(conversation)}
              className="focus-ring group flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash active:scale-[0.98] motion-reduce:transition-none"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-ui font-medium text-foreground">{conversation.title}</span>
                  <span className="shrink-0 text-caption text-muted-foreground">{conversation.date}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-caption text-muted-foreground">{conversation.preview}</span>
                  <Badge variant={conversation.status === "Open" ? "warn" : "outline"}>{conversation.status}</Badge>
                </span>
              </span>
              <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
            </button>
          </li>
        ))}
      </ul>
      <Button variant="secondary" onClick={onNewChat} className="mx-3 mt-auto">
        <SquarePenIcon aria-hidden data-icon="inline-start" />
        New conversation
      </Button>
    </div>
  )
}

export { AssistantModalWindow }
export type { View }
