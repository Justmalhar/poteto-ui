"use client"

import * as React from "react"
import { PanelLeftIcon, SquarePenIcon, MessagesSquareIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Composer } from "@/components/ai/composer"
import { EmptyState } from "@/components/ai/empty-state"
import { ModelPicker } from "@/components/ai/model-picker"
import { Thread } from "@/components/ai/thread"
import type { Suggestion } from "@/components/ai/suggestions"
import { MODELS, modelName } from "@/components/templates/chat-composer"
import { ChatTurns } from "@/components/templates/chat-turns"
import { THREADS, type ThreadSummary } from "@/components/templates/thread-list-data"
import { ThreadList } from "@/components/templates/thread-list"
import { SUGGESTIONS, useScriptedChat, type ChatTurn } from "@/components/templates/use-scripted-chat"

let threadSeq = 0

function titleFrom(prompt: string) {
  // ponytail: the prompt itself is the title; a real app asks the model for a short one after the first reply
  const title = prompt.trim().replace(/\s+/g, " ").slice(0, 80)
  return title.charAt(0).toUpperCase() + title.slice(1)
}

type SidebarChatProps = React.ComponentProps<"div"> & {
  defaultThreads?: ThreadSummary[]
  defaultModel?: string
  greeting?: React.ReactNode
  suggestions?: Suggestion[]
}

function SidebarChat({
  defaultThreads = THREADS,
  defaultModel = MODELS[0].id,
  greeting = "What's on your mind?",
  suggestions = SUGGESTIONS,
  className,
  ...props
}: SidebarChatProps) {
  const [threads, setThreads] = React.useState(defaultThreads)
  const [activeId, setActiveId] = React.useState<string>()
  const [model, setModel] = React.useState(defaultModel)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [toastSlot, setToastSlot] = React.useState<HTMLDivElement | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const chat = useScriptedChat({ model: modelName(model) })
  // Each thread keeps its turns while you visit others, so coming back shows where you left off.
  const saved = React.useRef(new Map<string, ChatTurn[]>())
  const empty = chat.turns.length === 0 && !chat.thinking
  // The composer remounts when the empty state gives way to the thread; refocus it only once the user has sent, never on load.
  const [sent, setSent] = React.useState(false)
  const active = threads.find((thread) => thread.id === activeId)

  const park = () => {
    const turns = chat.reset()
    if (activeId && turns.length) saved.current.set(activeId, turns)
  }

  const open = (thread: ThreadSummary) => {
    setSheetOpen(false)
    if (thread.id === activeId) return
    park()
    setActiveId(thread.id)
    const turns = saved.current.get(thread.id)
    if (turns) chat.restore(turns)
    else chat.load(thread.prompt ?? thread.title)
  }

  const newChat = () => {
    setSheetOpen(false)
    park()
    setActiveId(undefined)
  }

  const send = (text: string) => {
    if (!text.trim() || chat.busy) return
    setSent(true)
    if (!activeId) {
      const id = `new-${++threadSeq}`
      setThreads((prev) => [{ id, title: titleFrom(text), group: "Today" }, ...prev])
      setActiveId(id)
    }
    chat.send(text)
  }

  const changeThreads = (next: ThreadSummary[]) => {
    setThreads(next)
    if (activeId && !next.some((thread) => thread.id === activeId)) {
      park()
      setActiveId(undefined)
    }
  }

  const list = (collapsible: boolean) => (
    <ThreadList
      threads={threads}
      onThreadsChange={changeThreads}
      activeId={activeId ?? null}
      onSelectThread={open}
      onNewChat={newChat}
      collapsible={collapsible}
      toastContainer={collapsible ? toastSlot : undefined}
      className={collapsible ? undefined : "w-full"}
    />
  )

  const composer = (
    <Composer
      stacked={empty}
      model={empty ? <ModelPicker models={MODELS} value={model} onValueChange={setModel} align="end" /> : undefined}
      status={chat.busy ? "streaming" : "idle"}
      onSubmit={send}
      autoFocus={sent}
      onStop={chat.stop}
      placeholder={empty ? "Ask anything" : "Ask a follow-up"}
    />
  )

  return (
    <div ref={rootRef} data-slot="sidebar-chat" className={cn("@container relative flex h-full min-h-0 w-full overflow-hidden bg-background", className)} {...props}>
      <div className="hidden h-full @min-[720px]:flex">{list(true)}</div>
      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-1 px-2 @min-[720px]:px-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open chat history"
            onClick={() => setSheetOpen(true)}
            className="text-ink-3 hover:text-foreground @min-[720px]:hidden"
          >
            <PanelLeftIcon aria-hidden />
          </Button>
          <h1 className="min-w-0 flex-1 truncate px-1 text-label font-medium text-foreground">{active?.title ?? "Chat"}</h1>
          {!empty && <ModelPicker models={MODELS} value={model} onValueChange={setModel} side="bottom" align="end" />}
          <Button
            size="icon-sm"
            aria-label="New chat"
            onClick={newChat}
            className="@min-[720px]:hidden"
          >
            <SquarePenIcon aria-hidden />
          </Button>
        </header>
        {empty ? (
          <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto pt-4 pb-12">
            <EmptyState
              artwork={<MessagesSquareIcon className="size-10 text-signal" strokeWidth={1.65} />}
              greeting={greeting}
              suggestions={suggestions.slice(0, 3)}
              onSubmit={send}
              composer={composer}
            />
          </div>
        ) : (
          <Thread streaming={chat.busy} footer={composer} className="min-h-0 flex-1">
            <ChatTurns
              turns={chat.turns}
              thinking={chat.thinking}
              onResume={chat.resume}
              onRegenerate={chat.regenerate}
              onSelectVersion={chat.selectVersion}
            />
          </Thread>
        )}
        <div ref={setToastSlot} className="pointer-events-none absolute inset-x-0 top-0 bottom-24" />
      </div>
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          container={rootRef}
          side="left"
          showCloseButton={false}
          className="gap-0 overflow-hidden bg-sidebar p-0 data-[side=left]:w-72 data-[side=left]:max-w-[calc(100%-1rem)]"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Chat history</SheetTitle>
            <SheetDescription>Search past chats or start a new one.</SheetDescription>
          </SheetHeader>
          {list(false)}
        </SheetContent>
      </Sheet>
    </div>
  )
}

export { SidebarChat }
export type { SidebarChatProps }
