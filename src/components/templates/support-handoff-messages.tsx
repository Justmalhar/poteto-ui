"use client"

import { RotateCcwIcon, SparklesIcon } from "lucide-react"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Marker, MarkerContent } from "@/components/ui/marker"
import { StatusIcon } from "@/components/ui/status-icon"
import { Sources } from "@/components/ai/sources"
import { ThreadItem } from "@/components/ai/thread"
import { TypingIndicator } from "@/components/ai/typing-indicator"
import { firstName, type CaseMessage, type SupportCase } from "@/components/templates/support-handoff-data"

function Line({ message, customer, onRetry }: { message: CaseMessage; customer: string; onRetry?: () => void }) {
  if (message.from === "event") {
    return (
      <Marker variant="separator" className="py-1">
        <MarkerContent>
          {message.text}
          {message.when && <span className="ps-2 font-normal tabular-nums">{message.when}</span>}
        </MarkerContent>
      </Marker>
    )
  }
  const theirs = message.from === "customer"
  const who = theirs ? customer : message.from === "assistant" ? "Assistant" : (message.name ?? "You")
  return (
    <div className={theirs ? "flex min-w-0 flex-col items-start gap-1" : "flex min-w-0 flex-col items-end gap-1"}>
      <p className="flex items-center gap-1.5 px-1 text-caption font-medium text-muted-foreground">
        {message.from === "assistant" && <SparklesIcon aria-hidden className="size-3.5 text-ink-3" />}
        {who}
        {message.when && <span className="font-normal tabular-nums">{message.when}</span>}
      </p>
      <Bubble variant={theirs ? "muted" : message.from === "staff" ? "default" : "outline"} align={theirs ? "start" : "end"}>
        <BubbleContent className="whitespace-pre-wrap">{message.text}</BubbleContent>
      </Bubble>
      {message.sources && message.sources.length > 0 && <Sources sources={message.sources} className="max-w-[80%]" />}
      {message.status && (
        <p role="status" className="flex items-center gap-1.5 px-1 text-caption font-medium text-muted-foreground">
          <StatusIcon aria-hidden status={message.status === "sending" ? "running" : "failed"} className="size-3.5" />
          {message.status === "sending" ? "Sending" : "Not sent"}
          {message.status === "failed" && onRetry && (
            <Button variant="ghost" size="xs" onClick={onRetry}>
              <RotateCcwIcon aria-hidden data-icon="inline-start" />
              Send again
            </Button>
          )}
        </p>
      )}
    </div>
  )
}

/** The whole chat, so the person who takes over reads what the customer read. */
function CaseMessages({ item, onRetry }: { item: SupportCase; onRetry?: (message: string) => void }) {
  const customer = firstName(item.customer)
  return (
    <>
      {item.messages.map((message) => (
        <ThreadItem key={message.id}>
          <Line message={message} customer={customer} onRetry={onRetry && (() => onRetry(message.id))} />
        </ThreadItem>
      ))}
      {item.typing && (
        <ThreadItem key="typing">
          <TypingIndicator label={`${customer} is typing`} className="self-start" />
        </ThreadItem>
      )}
    </>
  )
}

export { CaseMessages }
