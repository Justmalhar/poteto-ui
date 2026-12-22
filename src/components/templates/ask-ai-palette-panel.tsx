"use client"

import * as React from "react"
import { ArrowLeftIcon, CheckIcon, CopyIcon, FileTextIcon, HistoryIcon, KeyRoundIcon, LinkIcon, MessagesSquareIcon, SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { MarkdownText } from "@/components/ai/markdown-text"
import { useCopy } from "@/components/ai/message-actions"
import { Sources, type Source } from "@/components/ai/sources"
import type { ChatTurn } from "@/components/templates/assistant-modal-chat"
import { PAGES } from "@/components/templates/ask-ai-palette-data"

type Action = { id: string; label: string; icon: React.ReactNode }

const ACTIONS: Action[] = [
  { id: "api-keys", label: "Create an API key", icon: <KeyRoundIcon /> },
  { id: "copy-url", label: "Copy API base URL", icon: <LinkIcon /> },
  { id: "chat", label: "Open AI chat", icon: <MessagesSquareIcon /> },
]

const matches = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase())

type SearchViewProps = {
  query: string
  onQueryChange: (query: string) => void
  recents: string[]
  onAsk: (question: string) => void
  onNavigate: (id: string) => void
  onAction: (id: string) => void
}

function SearchView({ query, onQueryChange, recents, onAsk, onNavigate, onAction }: SearchViewProps) {
  const q = query.trim()
  const pages = PAGES.filter((page) => !q || matches(`${page.title} ${page.summary}`, q))
  const actions = ACTIONS.filter((action) => !q || matches(action.label, q))
  return (
    <Command shouldFilter={false} loop label="Search docs or ask AI" className="h-auto min-h-0 rounded-none bg-transparent p-1.5">
      <CommandInput autoFocus value={query} onValueChange={onQueryChange} placeholder="Search docs or ask AI" className="text-title" />
      <CommandList className="max-h-[380px] min-h-0 shrink">
        <CommandGroup heading="Ask AI">
          <CommandItem value="ask-ai" onSelect={() => q && onAsk(q)} className="h-auto min-h-9 py-2">
            <SparklesIcon />
            <span className="min-w-0 flex-1 truncate">
              {q ? (
                <>
                  Ask AI: <span className="text-muted-foreground">{q}</span>
                </>
              ) : (
                <span className="text-muted-foreground">Ask AI: type a question</span>
              )}
            </span>
            <Kbd className="hidden @sm:inline-flex">↵</Kbd>
          </CommandItem>
        </CommandGroup>
        {!q && recents.length > 0 && (
          <CommandGroup heading="Recent questions">
            {recents.map((question) => (
              <CommandItem key={question} value={`recent ${question}`} onSelect={() => onAsk(question)}>
                <HistoryIcon />
                <span className="min-w-0 flex-1 truncate">{question}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {pages.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Pages">
              {pages.map((page) => (
                <CommandItem key={page.id} value={`page ${page.id}`} onSelect={() => onNavigate(page.id)}>
                  <FileTextIcon />
                  <span className="shrink-0">{page.title}</span>
                  <span className="min-w-0 flex-1 truncate text-muted-foreground">{page.summary}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
        {actions.length > 0 && (
          <CommandGroup heading="Actions">
            {actions.map((action) => (
              <CommandItem key={action.id} value={`action ${action.id}`} onSelect={() => onAction(action.id)}>
                {action.icon}
                <span className="min-w-0 flex-1 truncate">{action.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {q && pages.length === 0 && actions.length === 0 && (
          <p className="px-2.5 py-3 text-ui text-muted-foreground">No pages match. Press Enter to ask AI instead.</p>
        )}
      </CommandList>
    </Command>
  )
}

/** One answer: a searching shimmer while it thinks, then streamed markdown and its sources. */
function AnswerBody({ answer, thinking }: { answer?: ChatTurn<Source[]>; thinking: boolean }) {
  if (!answer)
    return thinking ? (
      <p role="status" className="text-shimmer text-ui font-medium motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-ink-52">
        Searching the docs
      </p>
    ) : null
  return (
    <div className="flex flex-col gap-3">
      <MarkdownText text={answer.text.slice(0, answer.shown)} streaming={answer.status === "streaming"} />
      {answer.status === "stopped" && <p className="text-caption text-muted-foreground">Stopped</p>}
      {answer.status === "done" && answer.payload && <Sources sources={answer.payload} className="animate-in fade-in duration-[220ms] motion-reduce:animate-none" />}
    </div>
  )
}

type AnswerViewProps = {
  question: string
  answer?: ChatTurn<Source[]>
  thinking: boolean
  onBack: () => void
  onAsk: (question: string) => void
  onContinue: () => void
}

function AnswerView({ question, answer, thinking, onBack, onAsk, onContinue }: AnswerViewProps) {
  const [followUp, setFollowUp] = React.useState("")
  const { copied, copy } = useCopy()
  const done = answer?.status === "done"
  return (
    <div className="flex min-h-0 flex-col p-1.5">
      <div className="mb-1.5 flex h-9 shrink-0 items-center gap-1 rounded-sm bg-wash pr-2.5 pl-1 transition-[background-color] duration-[160ms] focus-within:bg-wash-firm">
        <Button variant="ghost" size="icon-sm" aria-label="Back to search" onClick={onBack} className="text-ink-3 hover:bg-wash-on hover:text-foreground">
          <ArrowLeftIcon aria-hidden />
        </Button>
        <input
          autoFocus
          value={followUp}
          onChange={(event) => setFollowUp(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === "Backspace" && followUp === "") {
              event.preventDefault()
              onBack()
            } else if (event.key === "Enter" && followUp.trim()) {
              event.preventDefault()
              onAsk(followUp)
              setFollowUp("")
            }
          }}
          aria-label="Ask a follow-up"
          placeholder="Ask a follow-up"
          className="min-w-0 flex-1 bg-transparent text-title md:text-ui font-medium outline-none placeholder:text-muted-foreground"
        />
        <span className="hidden shrink-0 items-center gap-1 text-caption text-muted-foreground @md:flex">
          <Kbd>⌫</Kbd> to go back
        </span>
      </div>
      <div className="max-h-[380px] min-h-0 shrink overflow-y-auto px-2.5 pt-2 pb-3" aria-live="polite" aria-busy={thinking || answer?.status === "streaming"}>
        <div className="mb-3 flex items-start gap-2">
          <SparklesIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-3" />
          <h2 className="text-title font-medium text-foreground">{question}</h2>
        </div>
        <AnswerBody answer={answer} thinking={thinking} />
      </div>
      <div className="flex shrink-0 items-center gap-1.5 px-1 pt-1.5 shadow-[inset_0_1px_0_var(--border)]">
        <Button variant="ghost" size="sm" aria-label={copied ? "Answer copied" : "Copy answer"} disabled={!done} onClick={() => answer && copy(answer.text)}>
          {copied ? <CheckIcon aria-hidden data-icon="inline-start" /> : <CopyIcon aria-hidden data-icon="inline-start" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button variant="secondary" size="sm" disabled={!answer} onClick={onContinue} className="ml-auto">
          <MessagesSquareIcon aria-hidden data-icon="inline-start" />
          Continue in chat
        </Button>
      </div>
    </div>
  )
}

export { SearchView, AnswerView, AnswerBody }
