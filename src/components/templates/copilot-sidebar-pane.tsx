"use client"

import * as React from "react"
import { CheckIcon, PilcrowIcon, SparklesIcon, SquarePenIcon, Undo2Icon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Composer } from "@/components/ai/composer"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { Suggestions } from "@/components/ai/suggestions"
import { Thread } from "@/components/ai/thread"
import { TypingIndicator } from "@/components/ai/typing-indicator"
import type { useStreamedChat } from "@/components/templates/assistant-modal-chat"
import { SUGGESTIONS_DOC, SUGGESTIONS_SELECTED, quote, type Block, type Change } from "@/components/templates/copilot-sidebar-data"

type CopilotSidebarPaneProps = {
  chat: ReturnType<typeof useStreamedChat<Change>>
  autoFocus?: boolean
  selected?: Block
  selectedIndex: number
  applied: Record<string, boolean>
  undoable?: (turnId: string) => boolean
  onSend: (text: string) => void
  onClearSelection: () => void
  onApply: (turnId: string, change: Change) => void
  onUndo: (turnId: string) => void
  onNewChat: () => void
  onClose: () => void
}

function CopilotSidebarPane({
  chat,
  autoFocus,
  selected,
  selectedIndex,
  applied,
  undoable,
  onSend,
  onClearSelection,
  onApply,
  onUndo,
  onNewChat,
  onClose,
}: CopilotSidebarPaneProps) {
  const empty = chat.turns.length === 0 && !chat.thinking
  const suggestions = selected ? SUGGESTIONS_SELECTED : SUGGESTIONS_DOC

  const contextChip = selected && (
    <div className="flex px-1 pt-1">
      <span className="inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-wash pr-1 pl-2.5 text-ui font-medium text-foreground">
        <PilcrowIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
        <span className="shrink-0">Paragraph {selectedIndex}</span>
        <span className="min-w-0 truncate text-muted-foreground">{quote(selected.text)}</span>
        <button
          type="button"
          aria-label="Remove selected paragraph from context"
          onClick={onClearSelection}
          className="focus-ring hit-area flex size-5 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors duration-[160ms] hover:bg-wash-firm hover:text-foreground"
        >
          <XIcon aria-hidden className="size-3" />
        </button>
      </span>
    </div>
  )

  const composer = (
    <Composer
      autoFocus={autoFocus}
      status={chat.busy ? "streaming" : "idle"}
      onSubmit={onSend}
      onStop={chat.stop}
      placeholder="Ask Copilot"
      attachments={contextChip}
    />
  )

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-card">
      <header className="flex h-12 shrink-0 items-center gap-1 pr-2 pl-4">
        <SparklesIcon aria-hidden className="size-4 text-ink-3" />
        <h2 className="min-w-0 flex-1 truncate pl-1.5 text-label font-medium text-foreground">Copilot</h2>
        {!empty && (
          <Button variant="ghost" size="icon-sm" aria-label="New chat" onClick={onNewChat} className="text-ink-3 hover:text-foreground">
            <SquarePenIcon aria-hidden />
          </Button>
        )}
        <Button variant="ghost" size="icon-sm" aria-label="Close copilot" onClick={onClose} className="text-ink-3 hover:text-foreground">
          <XIcon aria-hidden />
        </Button>
      </header>
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-y-auto px-4 pb-4">
            <div className="flex flex-col gap-1">
              <p className="text-title font-medium text-foreground">{selected ? "Work on the selected paragraph" : "Ask about this doc"}</p>
              <p className="text-ui text-muted-foreground">
                {selected ? "Replies can rewrite it in place. Apply a change, then undo it if you change your mind." : "Select a paragraph to rewrite it, or ask about the whole brief."}
              </p>
            </div>
            <Suggestions items={suggestions} onSelect={onSend} />
          </div>
          <div className="px-3 pb-3">{composer}</div>
        </div>
      ) : (
        <Thread streaming={chat.busy} footer={composer} className="min-h-0 flex-1" contentClassName="px-4 py-4 @3xl:px-4">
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
                  {turn.payload && turn.status === "done" && (
                    <ChangeCard
                      change={turn.payload}
                      applied={!!applied[turn.id]}
                      canUndo={undoable?.(turn.id) ?? true}
                      onApply={() => onApply(turn.id, turn.payload!)}
                      onUndo={() => onUndo(turn.id)}
                    />
                  )}
                </Message>
              )
            )}
            {chat.thinking && <TypingIndicator label="Copilot is typing" className="self-start" />}
          </div>
        </Thread>
      )}
    </div>
  )
}

function ChangeCard({
  change,
  applied,
  canUndo,
  onApply,
  onUndo,
}: {
  change: Change
  applied: boolean
  canUndo: boolean
  onApply: () => void
  onUndo: () => void
}) {
  const text = change.kind === "replace" ? change.text : change.block.text
  const toggled = React.useRef(false)
  const actionRef = React.useRef<HTMLButtonElement>(null)
  // Apply and Undo swap places, so keep keyboard focus on whichever one replaced the button just pressed.
  React.useEffect(() => {
    if (toggled.current) actionRef.current?.focus()
  }, [applied])
  const press = (fn: () => void) => () => {
    toggled.current = true
    fn()
  }
  return (
    <div className="mt-3 flex flex-col gap-3 rounded-lg bg-wash-faint p-3 shadow-ring animate-in fade-in duration-[220ms] motion-reduce:animate-none">
      <span className="text-caption text-muted-foreground">{change.label}</span>
      <p className="text-ui font-normal text-foreground">{text}</p>
      <div className="flex items-center gap-1.5">
        {applied ? (
          <>
            <span className="inline-flex h-7 items-center gap-1 pr-1 text-ui font-medium text-foreground" role="status">
              <CheckIcon aria-hidden className="size-3.5 text-ok" />
              Applied
            </span>
            <Button ref={actionRef} variant="ghost" size="sm" disabled={!canUndo} title={canUndo ? undefined : "A later change edited this paragraph"} onClick={press(onUndo)}>
              <Undo2Icon aria-hidden data-icon="inline-start" />
              Undo
            </Button>
          </>
        ) : (
          <Button ref={actionRef} size="sm" onClick={press(onApply)}>
            Apply
          </Button>
        )}
      </div>
    </div>
  )
}

export { CopilotSidebarPane }
