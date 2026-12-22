"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, CloudSunIcon, PackageIcon, RotateCcwIcon, TableIcon, ThumbsDownIcon, ThumbsUpIcon, WrenchIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { Reasoning } from "@/components/ai/reasoning"
import { ToolCall } from "@/components/ai/tool-call"
import { OrderStatus } from "@/components/generative/order-status"
import { TableAnswer } from "@/components/generative/table-answer"
import { WeatherCard } from "@/components/generative/weather-card"
import { useDashboardRoot } from "@/components/dashboard/dashboard-shell"
import { TAGS, turnCount, type Conversation, type TranscriptTurn } from "@/components/dashboard/conversations-explorer-data"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 })

const TOOL_ICON: Record<string, typeof WrenchIcon> = { weather: CloudSunIcon, order: PackageIcon, table: TableIcon }

function ToolIcon({ card }: { card?: string }) {
  const Icon = (card && TOOL_ICON[card]) || WrenchIcon
  return <Icon />
}

function GenerativeCard({ card }: { card: NonNullable<Extract<TranscriptTurn, { role: "assistant" }>["card"]> }) {
  if (card.card === "weather") return <WeatherCard data={card.data} />
  if (card.card === "order") return <OrderStatus data={card.data} />
  if (card.card === "table") return <TableAnswer data={card.data} />
  return null
}

function Transcript({ turns }: { turns: TranscriptTurn[] }) {
  return (
    <ol aria-label="Transcript" className="flex flex-col gap-6">
      {turns.map((turn, i) => (
        <li key={i}>
          {turn.role === "user" ? (
            <Message role="user" animate={false}>
              {turn.text}
            </Message>
          ) : (
            <Message role="assistant" animate={false}>
              <div className="flex min-w-0 flex-col gap-3">
                {turn.reasoning && <Reasoning duration={turn.reasoning.duration}>{turn.reasoning.text}</Reasoning>}
                {turn.tool && (
                  <ToolCall
                    name={turn.tool.name}
                    icon={<ToolIcon card={turn.card?.card} />}
                    description={turn.tool.description}
                    status={turn.tool.error ? "error" : "done"}
                    error={turn.tool.error}
                    duration={turn.tool.duration}
                    args={turn.tool.args}
                    result={turn.tool.result}
                  />
                )}
                {turn.card && <GenerativeCard card={turn.card} />}
                <MarkdownText text={turn.text} />
              </div>
            </Message>
          )}
        </li>
      ))}
    </ol>
  )
}

type ReviewPatch = Partial<Pick<Conversation, "rating" | "tags" | "note" | "reviewed">>

function ReviewPanel({ conversation, onChange, onDone }: { conversation: Conversation; onChange: (patch: ReviewPatch) => void; onDone: () => void }) {
  const id = React.useId()
  const c = conversation
  return (
    <section aria-label="Review" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <span id={`${id}-rating`} className="text-ui font-medium text-foreground">
          Rating
        </span>
        <ToggleGroup
          aria-labelledby={`${id}-rating`}
          value={c.rating ? [c.rating] : []}
          onValueChange={(v: string[]) => onChange({ rating: (v[0] as Conversation["rating"]) ?? null })}
        >
          <ToggleGroupItem value="up" aria-label="Thumbs up">
            <ThumbsUpIcon aria-hidden />
            Good
          </ToggleGroupItem>
          <ToggleGroupItem value="down" aria-label="Thumbs down">
            <ThumbsDownIcon aria-hidden />
            Bad
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="flex flex-col gap-2">
        <span id={`${id}-tags`} className="text-ui font-medium text-foreground">
          Tags
        </span>
        <div role="group" aria-labelledby={`${id}-tags`} className="flex flex-wrap gap-1.5">
          {TAGS.map((tag) => {
            const on = c.tags.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ tags: on ? c.tags.filter((t) => t !== tag) : [...c.tags, tag] })}
                className="press focus-ring inline-flex h-7 items-center gap-1 rounded-full bg-wash px-2.5 text-caption font-medium text-ink-64 outline-none transition-colors duration-[160ms] hover:bg-wash-firm hover:text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground motion-reduce:transition-none"
              >
                {on && <CheckIcon aria-hidden className="size-3" />}
                {tag}
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-note`} className="text-ui font-medium text-foreground">
          Note
        </label>
        <Textarea id={`${id}-note`} value={c.note} placeholder="What went right or wrong, for the team" onChange={(e) => onChange({ note: e.target.value })} className="min-h-20 text-ui md:text-ui" />
      </div>
      {c.reviewed ? (
        <div className="flex items-center justify-between gap-2 rounded-sm bg-wash-faint py-1.5 ps-3 pe-1.5">
          <span className="flex items-center gap-1.5 text-ui text-foreground">
            <CheckIcon aria-hidden className="size-4 text-ok" />
            Reviewed
          </span>
          <Button variant="ghost" size="sm" onClick={() => onChange({ reviewed: false })} className="text-ink-64 hover:text-foreground">
            <RotateCcwIcon aria-hidden data-icon="inline-start" />
            Reopen
          </Button>
        </div>
      ) : (
        <Button onClick={onDone}>
          <CheckIcon aria-hidden data-icon="inline-start" />
          Mark reviewed
        </Button>
      )}
    </section>
  )
}

type ConversationsTranscriptSheetProps = {
  /** The open conversation, or null when closed. */
  conversation: Conversation | null
  /** Position in the filtered list, for the counter and the J and K keys. */
  index: number
  total: number
  onOpenChange: (open: boolean) => void
  onMove: (step: 1 | -1) => void
  onChange: (id: string, patch: ReviewPatch) => void
}

function ConversationsTranscriptSheet({ conversation, index, total, onOpenChange, onMove, onChange }: ConversationsTranscriptSheetProps) {
  const root = useDashboardRoot()
  const scrollRef = React.useRef<HTMLDivElement>(null)
  // Keep the last conversation on screen while the sheet slides out.
  const [shown, setShown] = React.useState(conversation)
  if (conversation && conversation !== shown) setShown(conversation)
  const c = conversation ?? shown

  const move = (step: 1 | -1) => {
    onMove(step)
    scrollRef.current?.scrollTo({ top: 0 })
  }

  return (
    <Sheet open={conversation !== null} onOpenChange={onOpenChange}>
      <SheetContent
        container={root}
        side="right"
        className="gap-0 p-0 data-[side=right]:@sm/shell:max-w-3xl"
        onKeyDown={(e) => {
          const target = e.target as HTMLElement
          if (e.metaKey || e.ctrlKey || e.altKey || target.closest("input, textarea, [contenteditable=true]")) return
          if (e.key === "j" || e.key === "J") move(1)
          else if (e.key === "k" || e.key === "K") move(-1)
          else return
          e.preventDefault()
        }}
      >
        {c && (
          <>
            <SheetHeader className="gap-2 p-5 pb-4 in-data-close-button:pe-5 shadow-[inset_0_-1px_0_var(--border)]">
              <div className="flex min-w-0 items-center gap-2 pr-9">
                <SheetTitle className="truncate">{c.title}</SheetTitle>
                {c.reviewed && <Badge variant="ok">Reviewed</Badge>}
              </div>
              <SheetDescription className="flex flex-wrap gap-x-3 gap-y-0.5">
                <span>{c.user.name}</span>
                <span>{c.model}</span>
                <span>{c.time}</span>
                <span className="tabular-nums">{turnCount(c)} turns</span>
                <span className="tabular-nums">{usd.format(c.cost)}</span>
              </SheetDescription>
              <div className="flex items-center gap-1.5 pt-1">
                <Button variant="secondary" size="icon-sm" aria-label="Previous conversation" disabled={index <= 0} onClick={() => move(-1)}>
                  <ChevronUpIcon aria-hidden />
                </Button>
                <Button variant="secondary" size="icon-sm" aria-label="Next conversation" disabled={index >= total - 1} onClick={() => move(1)}>
                  <ChevronDownIcon aria-hidden />
                </Button>
                <span className="text-caption text-muted-foreground tabular-nums" aria-live="polite">
                  {index + 1} of {total}
                </span>
                <span className="ms-auto hidden items-center gap-1 text-caption text-muted-foreground pointer-fine:flex">
                  <Kbd>J</Kbd>
                  <Kbd>K</Kbd>
                  to move
                </span>
              </div>
            </SheetHeader>
            <div ref={scrollRef} className="@container/sheet min-h-0 flex-1 overflow-y-auto">
              <div className="grid gap-6 p-5 @2xl/sheet:grid-cols-[minmax(0,1fr)_15rem]">
                <div key={c.id} className="min-w-0 animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
                  <Transcript turns={c.transcript} />
                </div>
                <div className="rounded-lg bg-wash-faint p-4 @2xl/sheet:sticky @2xl/sheet:top-0 @2xl/sheet:self-start">
                  <ReviewPanel
                    conversation={c}
                    onChange={(patch) => onChange(c.id, patch)}
                    onDone={() => {
                      onChange(c.id, { reviewed: true })
                      if (index < total - 1) move(1)
                    }}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export { ConversationsTranscriptSheet }
export type { ReviewPatch }
