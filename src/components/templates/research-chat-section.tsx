"use client"

import * as React from "react"
import {
  BookOpenIcon,
  CheckIcon,
  CopyIcon,
  CornerDownRightIcon,
  LinkIcon,
  PenLineIcon,
  RefreshCwIcon,
  SearchIcon,
  SparklesIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { InlineCitation } from "@/components/ai/inline-citation"
import { useCopy } from "@/components/ai/message-actions"
import { RunActivity, type RunActivityItem } from "@/components/ai/run-activity"
import { Favicon, domainOf } from "@/components/ai/sources"
import { StreamingCaret } from "@/components/ai/streaming-text"
import { FOCUS_MODES } from "@/components/templates/research-chat-focus"
import { QUERY_MS, QUERY_START, layout, takeOf, timeline, type Section } from "@/components/templates/use-research-chat"

function steps(section: Section): RunActivityItem[] {
  const { t, script, mode } = section
  const { searchEnd, readEnd } = timeline(section)
  const live = (end: number) =>
    t < end ? (section.status === "running" ? ("running" as const) : ("pending" as const)) : ("done" as const)
  const items: RunActivityItem[] = script.queries
    .map((query, i) => ({ query, start: QUERY_START + i * QUERY_MS }))
    .filter(({ start }) => t >= start)
    .map(({ query, start }) => ({
      type: "tool",
      name: FOCUS_MODES[mode].search,
      detail: query,
      icon: <SearchIcon />,
      status: live(start + QUERY_MS),
      duration: QUERY_MS / 1000,
    }))
  if (t >= searchEnd) {
    items.push({ type: "tool", name: "Read", detail: `${script.sources.length} sources`, icon: <BookOpenIcon />, status: live(readEnd), duration: 1.1 })
  }
  if (t >= readEnd) {
    items.push({
      type: "tool",
      name: "Write",
      detail: "the answer",
      icon: <PenLineIcon />,
      status: section.status === "running" ? "running" : section.status === "done" ? "done" : "pending",
    })
  }
  return items
}

function SourceCards({ section }: { section: Section }) {
  return (
    <ol aria-label="Sources" className="no-scrollbar flex snap-x gap-2 overflow-x-auto p-px">
      {section.script.sources.map((source, i) => (
        <li
          key={source.url}
          className="w-44 shrink-0 snap-start animate-in fade-in-0 zoom-in-95 fill-mode-backwards duration-[260ms] ease-pop motion-reduce:animate-none"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <a
            href={source.url}
            target="_blank"
            rel="noreferrer"
            className="press flex h-full flex-col justify-between gap-2 rounded-md bg-card p-3 shadow-ring outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-faint focus-visible:shadow-focus"
          >
            <span className="line-clamp-2 text-ui font-medium text-foreground">{source.title}</span>
            <span className="flex min-w-0 items-center gap-1.5">
              <Favicon url={source.url} className="size-4 text-[9px]" />
              <span className="min-w-0 flex-1 truncate text-caption text-muted-foreground">{domainOf(source.url)}</span>
              <span className="text-caption text-muted-foreground tabular-nums">{i + 1}</span>
            </span>
          </a>
        </li>
      ))}
    </ol>
  )
}

function Answer({ section }: { section: Section }) {
  const { blocks } = layout(takeOf(section))
  const streaming = section.status === "running"
  const { shown } = section
  return (
    <div aria-live="polite" aria-busy={streaming} className="flex min-w-0 flex-col gap-3 text-prose font-normal text-foreground">
      {blocks.map((block, index) => {
        if (shown <= block.start) return null
        const caret = streaming && shown < block.end + 2
        const content = block.parts.map((part, j) => {
          if (shown <= part.start) return null
          const source = part.cite ? section.script.sources[part.cite - 1] : undefined
          return (
            <React.Fragment key={j}>
              {part.text.slice(0, shown - part.start)}
              {source && shown >= part.end && <InlineCitation index={part.cite!} source={source} />}
            </React.Fragment>
          )
        })
        return block.kind === "h" ? (
          <h3 key={index} className="pt-2 text-title font-medium text-foreground">
            {content}
            {caret && <StreamingCaret />}
          </h3>
        ) : (
          <p key={index}>
            {content}
            {caret && <StreamingCaret />}
          </p>
        )
      })}
    </div>
  )
}

function plainText(section: Section) {
  const { full } = layout(takeOf(section))
  const refs = section.script.sources.map((source, i) => `[${i + 1}] ${source.title}, ${source.url}`).join("\n")
  return `${section.question}\n\n${full}\n\nSources\n${refs}`
}

function AnswerActions({ section, onRewrite, disabled }: { section: Section; onRewrite: () => void; disabled: boolean }) {
  const copy = useCopy()
  const share = useCopy()
  return (
    <div role="group" aria-label="Answer actions" className="-mx-2 flex flex-wrap items-center gap-0.5">
      <Button variant="ghost" size="sm" onClick={() => share.copy(`https://poteto.dev/search/${section.script.id}`)} className="text-ink-64 hover:text-foreground">
        {share.copied ? <CheckIcon aria-hidden data-icon="inline-start" /> : <LinkIcon aria-hidden data-icon="inline-start" />}
        {share.copied ? "Link copied" : "Share"}
      </Button>
      <Button variant="ghost" size="sm" onClick={onRewrite} disabled={disabled} className="text-ink-64 hover:text-foreground">
        <RefreshCwIcon aria-hidden data-icon="inline-start" />
        Rewrite
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={copy.copied ? "Copied" : "Copy answer"}
        onClick={() => copy.copy(plainText(section))}
        className="ms-auto text-ink-3 hover:text-foreground"
      >
        {copy.copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
      </Button>
    </div>
  )
}

function Related({ items, onAsk }: { items: string[]; onAsk: (question: string) => void }) {
  return (
    <section aria-label="Related" className="flex flex-col gap-1 pt-2">
      <h3 className="flex items-center gap-2 text-title font-medium text-foreground">Related</h3>
      <ul className="flex flex-col">
        {items.map((item) => (
          <li key={item} className="shadow-[inset_0_1px_0_var(--border)] first:shadow-none">
            <button
              type="button"
              onClick={() => onAsk(item)}
              className="group flex w-full items-center gap-3 rounded-sm px-1 py-3 text-left text-prose text-foreground outline-none transition-[background-color,color] duration-[160ms] hover:text-muted-foreground focus-visible:shadow-focus"
            >
              <CornerDownRightIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
              <span className="min-w-0 flex-1">{item}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

type ResearchChatSectionProps = {
  section: Section
  last: boolean
  busy: boolean
  onAsk: (question: string) => void
  onRewrite: () => void
}

function ResearchChatSection({ section, last, busy, onAsk, onRewrite }: ResearchChatSectionProps) {
  const { searchEnd, readEnd } = timeline(section)
  const ModeIcon = FOCUS_MODES[section.mode].icon
  const started = section.t >= readEnd
  return (
    <article className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
          <ModeIcon aria-hidden className="size-3.5 text-ink-3" />
          {FOCUS_MODES[section.mode].label}
        </span>
        <h2 className="text-heading font-medium text-balance text-foreground @xl:text-[26px]/8">{section.question}</h2>
      </div>
      <RunActivity status={section.status === "running" ? "running" : "done"} duration={section.t / 1000} items={steps(section)} />
      {section.t >= searchEnd && (
        <div className="flex flex-col gap-2">
          <h3 className="flex items-center gap-2 text-label font-medium text-foreground">
            <BookOpenIcon aria-hidden className="size-4 text-ink-3" />
            Sources
          </h3>
          <SourceCards section={section} />
        </div>
      )}
      <div className="flex flex-col gap-3">
        {(section.t >= searchEnd || section.status !== "running") && (
          <h3 className="flex items-center gap-2 text-label font-medium text-foreground">
            <SparklesIcon aria-hidden className={cn("size-4 text-ink-3", section.status === "running" && "animate-pulse motion-reduce:animate-none")} />
            Answer
          </h3>
        )}
        {started ? (
          <Answer section={section} />
        ) : (
          section.t >= searchEnd &&
          section.status === "running" && (
            <div aria-hidden className="flex flex-col gap-2.5 pt-1">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-3/5" />
            </div>
          )
        )}
        {section.status === "stopped" && <p className="text-ui text-muted-foreground">Stopped before the answer finished.</p>}
      </div>
      {section.status === "done" && <AnswerActions section={section} onRewrite={onRewrite} disabled={busy} />}
      {last && section.status === "done" && section.script.related.length > 0 && <Related items={section.script.related} onAsk={onAsk} />}
    </article>
  )
}

export { ResearchChatSection }
