"use client"

import * as React from "react"
import { PlusIcon, Trash2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { estimateTokens, type PlaygroundMessage } from "@/components/templates/model-playground-data"
import { RunStatsRow } from "@/components/templates/model-playground-output"

const ROLE_LABEL = { user: "User", assistant: "Assistant" } as const
const num = new Intl.NumberFormat("en-US")

function SystemPrompt({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = React.useId()
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-wash-faint p-3 transition-colors duration-[160ms] focus-within:bg-wash motion-reduce:transition-none">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <label htmlFor={id} className="text-caption font-medium text-muted-foreground">
          System
        </label>
        <span className="text-caption text-muted-foreground tabular-nums">{num.format(estimateTokens(value))} tokens</span>
      </div>
      <textarea
        id={id}
        value={value}
        placeholder="How the model should behave across the whole conversation"
        onChange={(e) => onChange(e.target.value)}
        className="field-sizing-content min-h-16 w-full resize-none bg-transparent px-1 text-prose text-foreground outline-none placeholder:text-muted-foreground"
      />
    </div>
  )
}

type MessageRowProps = {
  message: PlaygroundMessage
  index: number
  onChange: (patch: Partial<PlaygroundMessage>) => void
  onRemove: () => void
}

function MessageRow({ message, index, onChange, onRemove }: MessageRowProps) {
  const id = React.useId()
  const other = message.role === "user" ? "assistant" : "user"
  return (
    <li className="group/row flex flex-col gap-1.5 rounded-lg px-3 py-2.5 transition-colors duration-[160ms] focus-within:bg-wash-faint hover:bg-wash-faint motion-reduce:transition-none">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          id={`${id}-role`}
          onClick={() => onChange({ role: other, stats: undefined })}
          aria-label={`Message ${index + 1}, ${ROLE_LABEL[message.role]}. Switch to ${ROLE_LABEL[other]}`}
          className="press focus-ring -ms-2 h-6 rounded-full px-2 text-caption font-medium text-muted-foreground outline-none transition-colors duration-[160ms] hover:bg-wash-firm hover:text-foreground"
        >
          {ROLE_LABEL[message.role]}
        </button>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Remove message ${index + 1}`}
          onClick={onRemove}
          className="text-ink-3 opacity-100 hover:text-foreground @md/main:opacity-0 @md/main:group-focus-within/row:opacity-100 @md/main:group-hover/row:opacity-100 pointer-coarse:opacity-100"
        >
          <Trash2Icon aria-hidden />
        </Button>
      </div>
      <textarea
        aria-labelledby={`${id}-role`}
        value={message.text}
        placeholder={message.role === "user" ? "Write what the user says" : "Write what the assistant replied"}
        onChange={(e) => onChange({ text: e.target.value, stats: undefined })}
        className="field-sizing-content min-h-6 w-full resize-none bg-transparent text-prose text-foreground outline-none placeholder:text-muted-foreground"
      />
      {message.stats && <RunStatsRow stats={message.stats} model={message.model} />}
    </li>
  )
}

type ModelPlaygroundMessagesProps = {
  system: string
  onSystemChange: (value: string) => void
  messages: PlaygroundMessage[]
  onMessagesChange: (messages: PlaygroundMessage[]) => void
  /** The reply streaming in after the last message. */
  pending?: React.ReactNode
  className?: string
}

let seq = 0

function ModelPlaygroundMessages({ system, onSystemChange, messages, onMessagesChange, pending, className }: ModelPlaygroundMessagesProps) {
  const listRef = React.useRef<HTMLOListElement>(null)
  const nextRole = messages.at(-1)?.role === "user" ? "assistant" : "user"

  const add = () => {
    onMessagesChange([...messages, { id: `new-${++seq}`, role: nextRole, text: "" }])
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLTextAreaElement>("li:last-child textarea")?.focus())
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <SystemPrompt value={system} onChange={onSystemChange} />
      <ol ref={listRef} aria-label="Messages" className="-mx-3 flex flex-col">
        {messages.map((message, index) => (
          <MessageRow
            key={message.id}
            message={message}
            index={index}
            onChange={(patch) => onMessagesChange(messages.map((m) => (m.id === message.id ? { ...m, ...patch } : m)))}
            onRemove={() => onMessagesChange(messages.filter((m) => m.id !== message.id))}
          />
        ))}
      </ol>
      {pending}
      <Button variant="secondary" size="sm" onClick={add} className="w-fit">
        <PlusIcon aria-hidden data-icon="inline-start" />
        Add {nextRole} message
      </Button>
    </div>
  )
}

export { ModelPlaygroundMessages }
export type { ModelPlaygroundMessagesProps }
