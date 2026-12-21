"use client"

import * as React from "react"
import { FolderIcon, SquarePenIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Toaster, createToastManager } from "@/components/ui/toast"
import type { ComposerAttachment } from "@/components/ai/attachments"
import { ComposerPanelChip } from "@/components/ai/composer-panel"
import { EmptyState } from "@/components/ai/empty-state"
import { Thread } from "@/components/ai/thread"
import type { Suggestion } from "@/components/ai/suggestions"
import { ChatComposer, MODELS, modelName, useComposerFiles } from "@/components/templates/chat-composer"
import { ChatTurns } from "@/components/templates/chat-turns"
import { SUGGESTIONS, useScriptedChat } from "@/components/templates/use-scripted-chat"

const PROJECTS = [
  { value: "personal", label: "Personal" },
  { value: "storefront", label: "Storefront app" },
  { value: "analytics", label: "Analytics" },
]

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
  const [toasts] = React.useState(createToastManager)
  const [toastSlot, setToastSlot] = React.useState<HTMLDivElement | null>(null)
  const [model, setModel] = React.useState(defaultModel)
  const [project, setProject] = React.useState(PROJECTS[0].value)
  const chat = useScriptedChat({ model: modelName(model) })
  const files = useComposerFiles((title, description) => toasts.add({ title, description, type: "error" }))
  const empty = chat.turns.length === 0 && !chat.thinking
  // The composer remounts when the empty state gives way to the thread; refocus it only once the user has sent, never on load.
  const [sent, setSent] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const [editingId, setEditingId] = React.useState<string>()
  const lastUser = chat.lastUser
  const editLast = !chat.busy && lastUser ? () => {
    setDraft(lastUser.text)
    setEditingId(lastUser.id)
  } : undefined
  const send = (text: string, attached: ComposerAttachment[]) => {
    setSent(true)
    chat.send(text, attached, editingId)
    setEditingId(undefined)
  }

  const newChat = () => {
    setDraft("")
    setEditingId(undefined)
    const previous = chat.reset()
    const id = toasts.add({
      title: "Chat cleared",
      type: "info",
      actionProps: {
        children: "Undo",
        onClick: () => {
          toasts.close(id)
          chat.restore(previous)
        },
      },
    })
  }

  const composer = (
    <ChatComposer
      model={model}
      onModelChange={setModel}
      usedK={chat.usedK}
      busy={chat.busy}
      files={files}
      onSubmit={send}
      autoFocus={sent}
      value={draft}
      onValueChange={setDraft}
      onEditLast={editLast}
      onStop={chat.stop}
      toastSlot={setToastSlot}
      placeholder={empty ? "Ask anything" : "Ask a follow-up"}
      panel={
        <ComposerPanelChip
          icon={<FolderIcon />}
          options={PROJECTS}
          value={project}
          onValueChange={setProject}
          menuLabel="Project"
          aria-label="Project"
        />
      }
    />
  )

  return (
    <Toaster toastManager={toasts} contained container={toastSlot}>
      <div data-slot="chat-starter" className={cn("@container flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 px-3 @md:px-4">
          <span className="truncate text-label font-medium text-foreground">{empty ? "New chat" : "Chat"}</span>
          {!empty && (
            <Button variant="ghost" size="sm" onClick={newChat} className="text-ink-64 hover:text-foreground">
              <SquarePenIcon aria-hidden data-icon="inline-start" />
              New chat
            </Button>
          )}
        </header>
        {empty ? (
          <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto py-4 @lg:pb-12">
            <EmptyState
              greeting={greeting}
              description={description}
              suggestions={suggestions}
              onSubmit={(text) => send(text, files.take())}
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
      </div>
    </Toaster>
  )
}

export { ChatStarter }
export type { ChatStarterProps }
