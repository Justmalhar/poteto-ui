"use client"

import * as React from "react"
import { ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { Badge } from "@/components/ui/badge"
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"
import { CopyButton } from "@/components/ui/copy-button"
import type { ApiError, ApiReply } from "@/components/templates/api-reference-data"

type Phase = "idle" | "sending" | "streaming" | "done" | "error" | "stopped"
type EventReply = Extract<ApiReply, { type: "event" }>
type Failure = { code: string; message: string; param?: string; requestId?: string }
type Run = { phase: Phase; status?: number; took?: number; events: EventReply[]; body?: unknown; failure?: Failure }

const IDLE: Run = { phase: "idle", events: [] }

function reduceRun(run: Run, action: ApiReply | { type: "send" | "stop" | "clear" } | { type: "lost"; message: string }): Run {
  switch (action.type) {
    case "clear":
      return IDLE
    case "send":
      return { phase: "sending", events: [] }
    case "status":
      return { ...run, status: action.status, took: action.at }
    case "event":
      return { ...run, phase: "streaming", events: [...run.events, action], took: action.at }
    case "body":
      return { ...run, body: action.body, took: action.at }
    case "error":
      return { ...run, phase: "error", failure: action, took: action.at }
    case "done":
      return { ...run, phase: run.phase === "error" ? "error" : "done", took: action.at }
    case "stop":
      return { ...run, phase: "stopped" }
    case "lost":
      return { ...run, phase: "error", failure: { code: "no_answer", message: action.message } }
  }
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(2)} s`

function Code({ code, language, label, className }: { code: string; language: string; label: string; className?: string }) {
  const lines = useHighlightedCode(code, language)
  return (
    <CodeBlock size="sm" className={className}>
      <CodeBlockContent aria-label={label} className="py-3">
        {lines.map((line, index) => (
          <div key={index} className="px-3 whitespace-pre">
            {line || " "}
          </div>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

function EventRow({ event, on, open, onPoint, onToggle }: { event: EventReply; on: boolean; open: boolean; onPoint: (on: boolean) => void; onToggle: () => void }) {
  const text = typeof event.data.text === "string" ? event.data.text : null
  return (
    <li className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        onPointerEnter={() => onPoint(true)}
        onPointerLeave={() => onPoint(false)}
        onFocus={() => onPoint(true)}
        onBlur={() => onPoint(false)}
        className={cn(
          "grid min-h-8 grid-cols-[44px_minmax(0,auto)_minmax(0,1fr)_16px] items-center gap-x-2.5 rounded-sm px-2 text-left font-mono text-caption outline-none transition-colors duration-[160ms] focus-visible:shadow-focus pointer-coarse:min-h-11",
          on && "bg-wash"
        )}
      >
        <span className="text-muted-foreground tabular-nums">{(event.at / 1000).toFixed(2)}</span>
        <span className="truncate">{event.name}</span>
        <span className="truncate text-muted-foreground">{text === null ? "" : JSON.stringify(text)}</span>
        <ChevronRightIcon aria-hidden className={cn("size-3.5 text-ink-3 transition-[rotate] duration-[160ms] ease-out-soft motion-reduce:transition-none", open && "rotate-90")} />
      </button>
      {open && <Code code={`event: ${event.name}\ndata: ${JSON.stringify(event.data, null, 2)}`} language="json" label={`${event.name} as sent`} className="my-1" />}
    </li>
  )
}

function Events({ run }: { run: Run }) {
  const [pointed, setPointed] = React.useState<number | null>(null)
  const [open, setOpen] = React.useState<number | null>(null)
  const list = React.useRef<HTMLOListElement>(null)
  const streaming = run.phase === "streaming"
  const last = run.events.length - 1
  const lit = pointed ?? (streaming ? last : open)
  const words = run.events.some((event) => typeof event.data.text === "string")

  React.useEffect(() => {
    if (streaming && list.current) list.current.scrollTop = list.current.scrollHeight
  }, [streaming, last])

  return (
    <>
      {words && (
        <p className="px-2 text-prose font-normal text-pretty">
          {run.events.map(
            (event, index) =>
              typeof event.data.text === "string" && (
                <span key={index} className={cn("rounded-xs transition-colors duration-[160ms]", lit === index && "bg-[color-mix(in_srgb,var(--pt-pick)_22%,var(--card))]")}>
                  {event.data.text}
                </span>
              )
          )}
        </p>
      )}
      <ol ref={list} aria-label="Events in the order they arrived" className="flex max-h-[372px] flex-col overflow-y-auto overscroll-contain p-0.5 -m-0.5">
        {run.events.map((event, index) => (
          <EventRow
            key={index}
            event={event}
            on={lit === index}
            open={open === index}
            onPoint={(on) => setPointed(on ? index : null)}
            onToggle={() => setOpen(open === index ? null : index)}
          />
        ))}
      </ol>
    </>
  )
}

function ResponsePanel({ run, errors }: { run: Run; errors: ApiError[] }) {
  const { phase, status, took, events, body, failure } = run
  const known = failure && errors.find((error) => error.code === failure.code)
  const first = events[0]?.at
  const ended = phase === "done" || phase === "stopped" || phase === "error"
  const summary =
    phase === "idle" ? "" : phase === "sending" ? "Waiting for the first event" : phase === "stopped" ? "You stopped it" : phase === "error" && !status ? "No answer" : first !== undefined ? `First event in ${seconds(first)}${ended && took ? `, all in ${seconds(took)}` : ""}` : took ? seconds(took) : ""

  if (phase === "idle") {
    return <p className="rounded-md bg-wash-faint px-4 py-8 text-center text-ui font-normal text-balance text-muted-foreground">Send the request and the answer appears here.</p>
  }

  return (
    <section aria-label="Response" className="flex flex-col gap-3">
      <div className="flex min-h-7 items-center gap-2 px-2">
        {status && (
          <Badge variant={status < 400 ? "ok" : "destructive"} className="tabular-nums">
            {status}
          </Badge>
        )}
        <p className={cn("min-w-0 truncate text-caption text-muted-foreground tabular-nums", phase === "sending" && "motion-safe:text-shimmer")}>{summary}</p>
        {body !== undefined && <CopyButton value={JSON.stringify(body, null, 2)} size="icon-sm" aria-label="Copy the response" className="ms-auto" />}
      </div>
      <p role="status" className="sr-only">
        {phase === "done" ? `Finished with status ${status}` : phase === "stopped" ? "Stopped" : ""}
      </p>
      {events.length > 0 && <Events run={run} />}
      {body !== undefined && <Code code={JSON.stringify(body, null, 2)} language="json" label="Response body" />}
      {failure && (
        <div role="alert" className="flex animate-in flex-col gap-1.5 rounded-md bg-[color-mix(in_srgb,var(--destructive)_8%,var(--card))] p-4 fade-in duration-[220ms] motion-reduce:animate-none">
          <p className="text-label font-medium">{failure.message}</p>
          <p className="text-ui/5 font-normal text-pretty text-ink-64">{known?.fix ?? (events.length ? "What came before that is above. Send it again for the whole answer." : "Check your connection, then send it again.")}</p>
          <p className="mt-1 flex items-center gap-2 text-caption text-ink-64">
            <code className="font-mono">{failure.code}</code>
            {failure.requestId && (
              <span className="ms-auto flex items-center gap-1">
                <code className="font-mono">{failure.requestId}</code>
                <CopyButton value={failure.requestId} size="icon-xs" aria-label="Copy the request id" />
              </span>
            )}
          </p>
        </div>
      )}
    </section>
  )
}

export { Code, IDLE, ResponsePanel, reduceRun }
export type { Run }
