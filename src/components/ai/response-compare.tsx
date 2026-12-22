"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { MergeIcon, RotateCcwIcon, SquareIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { rangesIn } from "@/components/ai/find-in-thread"
import { MarkdownText } from "@/components/ai/markdown-text"

type CompareStatus = "waiting" | "streaming" | "done" | "stopped" | "failed"

type CompareResponse = {
  id: string
  /** Model or variant name. Hidden while blind. */
  name: string
  icon?: React.ReactNode
  text: string
  status: CompareStatus
  /** Why it failed, in plain words. */
  error?: string
  /** Seconds the whole answer took. */
  seconds?: number
  /** Cost in US dollars. */
  cost?: number
}

type CompareDifference = {
  label: string
  /** What each answer says, by response id, in the exact words of the answer. Leave one out when the answer does not mention it. */
  values: Record<string, string>
}

type ResponseCompareProps = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  responses: CompareResponse[]
  /** Hides names, time and cost until an answer is picked, so the choice is about the words. */
  blind?: boolean
  /** Points where the answers disagree. */
  differences?: CompareDifference[]
  /** The answer the thread continues with, or null while comparing. */
  selectedId?: string | null
  onSelect: (id: string | null) => void
  onStop?: (id: string) => void
  onRetry?: (id: string) => void
  /** Ask for one answer made from all of them. It comes back as merged. */
  onMerge?: () => void
  merged?: CompareResponse
}

const GLYPH: Record<CompareStatus, Status> = { waiting: "queued", streaming: "running", done: "done", stopped: "cancelled", failed: "failed" }
const SAYS: Record<CompareStatus, string> = { waiting: "waiting", streaming: "writing", done: "ready", stopped: "stopped", failed: "failed" }
// Where the answers stop being a swipe and sit side by side.
const WIDE: Record<number, string> = { 1: "", 2: "@xl:grid @xl:grid-cols-2", 3: "@2xl:grid @2xl:grid-cols-3" }
const WIDE_MANY = "@5xl:grid @5xl:grid-cols-4"
const HIDE_TABS: Record<number, string> = { 1: "hidden", 2: "@xl:hidden", 3: "@2xl:hidden" }

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 3, maximumFractionDigits: 3 })
const letter = (index: number) => String.fromCharCode(65 + index)

function Letter({ children }: { children: string }) {
  return <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full bg-wash-firm text-meta text-foreground">{children}</span>
}

type AnswerCardProps = {
  response: CompareResponse
  title: string
  icon: React.ReactNode
  facts: boolean
  fastest?: boolean
  cheapest?: boolean
  onUse: () => void
  onStop?: () => void
  onRetry?: () => void
} & React.ComponentProps<"section">

function AnswerPane({ response, title, icon, facts, fastest, cheapest, onUse, onStop, onRetry, className, ...props }: AnswerCardProps) {
  const { status, text, error, seconds, cost } = response
  const live = status === "waiting" || status === "streaming"
  const usable = status === "done" || (status === "stopped" && !!text)
  return (
    <section
      aria-label={title}
      aria-busy={live || undefined}
      data-status={status}
      className={cn("flex min-w-0 flex-col rounded-lg bg-card p-4 shadow-ring", className)}
      {...props}
    >
      <header className="flex h-5 items-center gap-2">
        {icon}
        <h4 className="min-w-0 flex-1 truncate text-label font-medium">{title}</h4>
        <StatusIcon status={GLYPH[status]} aria-hidden={status === "done" || undefined} />
      </header>
      <div data-answer={response.id} className="min-h-24 flex-1 pt-3 pb-4">
        {text ? (
          <MarkdownText aria-live="off" text={text} streaming={status === "streaming"} />
        ) : live ? (
          <div aria-hidden className="flex flex-col gap-2.5 pt-1.5">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-11/12" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        ) : null}
        {error && <p className={cn("text-ui text-pretty text-muted-foreground", text && "pt-3")}>{error}</p>}
      </div>
      {facts && (seconds !== undefined || cost !== undefined) && (
        <dl className="flex flex-wrap items-center gap-x-3 gap-y-1 pb-3 text-caption text-muted-foreground tabular-nums">
          {seconds !== undefined && (
            <div className="flex gap-1">
              <dt className="sr-only">Time</dt>
              <dd>{seconds.toFixed(1)}s</dd>
              {fastest && <dd className="text-foreground">fastest</dd>}
            </div>
          )}
          {cost !== undefined && (
            <div className="flex gap-1">
              <dt className="sr-only">Cost</dt>
              <dd>{usd.format(cost)}</dd>
              {cheapest && <dd className="text-foreground">cheapest</dd>}
            </div>
          )}
        </dl>
      )}
      <footer className="flex items-center gap-1.5">
        {live && onStop && (
          <Button variant="secondary" size="sm" className="flex-1" aria-label={`Stop ${title}`} onClick={onStop}>
            <SquareIcon aria-hidden data-icon="inline-start" className="size-2.5! fill-current" />
            Stop
          </Button>
        )}
        {usable && (
          <Button variant="secondary" size="sm" className="flex-1" aria-label={`Use ${title}`} onClick={onUse}>
            Use this answer
          </Button>
        )}
        {(status === "failed" || status === "stopped") && onRetry && (
          <Button variant={usable ? "ghost" : "secondary"} size={usable ? "icon-sm" : "sm"} className={usable ? undefined : "flex-1"} aria-label={`Run ${title} again`} onClick={onRetry}>
            <RotateCcwIcon aria-hidden data-icon={usable ? undefined : "inline-start"} />
            {!usable && "Run again"}
          </Button>
        )}
      </footer>
    </section>
  )
}

function ResponseCompare({
  responses,
  blind = false,
  differences = [],
  selectedId = null,
  onSelect,
  onStop,
  onRetry,
  onMerge,
  merged,
  className,
  ...props
}: ResponseCompareProps) {
  const reduce = useReducedMotion()
  const root = React.useRef<HTMLDivElement>(null)
  const strip = React.useRef<HTMLDivElement>(null)
  const [shown, setShown] = React.useState(0)
  const [pointed, setPointed] = React.useState<number | null>(null)
  const highlight = `compare-${React.useId().replace(/\W/g, "")}`
  const hidden = blind && selectedId === null
  const titleOf = (index: number) => (hidden ? `Answer ${letter(index)}` : responses[index].name)
  const iconOf = (index: number) => (hidden || !responses[index].icon ? <Letter>{letter(index)}</Letter> : <span aria-hidden className="flex size-5 shrink-0 items-center justify-center">{responses[index].icon}</span>)

  const finished = responses.filter((response) => response.status === "done")
  const least = (key: "seconds" | "cost") => {
    const known = finished.filter((response) => response[key] !== undefined).sort((a, b) => a[key]! - b[key]!)
    return known.length > 1 && known[0][key]! < known[1][key]! ? known[0].id : undefined
  }
  const fastest = least("seconds")
  const cheapest = least("cost")
  const working = responses.some((response) => response.status === "waiting" || response.status === "streaming")

  // The exact words the answers disagree on, marked in the text without touching the markdown.
  React.useEffect(() => {
    if (!root.current || !("highlights" in CSS)) return
    const soft: Range[] = []
    const strong: Range[] = []
    differences.forEach(({ values }, index) => {
      for (const [id, value] of Object.entries(values)) {
        const node = root.current!.querySelector<HTMLElement>(`[data-answer="${CSS.escape(id)}"]`)
        if (node) (index === pointed ? strong : soft).push(...rangesIn(node, new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu")).slice(0, 1))
      }
    })
    CSS.highlights.set(highlight, new Highlight(...soft))
    CSS.highlights.set(`${highlight}-on`, new Highlight(...strong))
    return () => {
      CSS.highlights.delete(highlight)
      CSS.highlights.delete(`${highlight}-on`)
    }
  }, [differences, responses, pointed, highlight, selectedId])

  const select = (id: string | null) => {
    onSelect(id)
    // The pressed button is gone after a pick, so focus stays with the comparison.
    root.current?.focus({ preventScroll: true })
  }

  const all = merged ? [...responses, merged] : responses
  const picked = all.find((response) => response.id === selectedId)
  const spoken = picked
    ? `Continuing with ${picked.name}`
    : all.map((response, index) => `${response === merged ? merged.name : titleOf(index)} ${SAYS[response.status]}`).join(", ")

  const n = responses.length
  const wide = WIDE[n] ?? WIDE_MANY

  return (
    <div
      ref={root}
      role="group"
      aria-label="Compare answers"
      tabIndex={-1}
      data-slot="response-compare"
      className={cn("@container flex w-full min-w-0 flex-col gap-3 rounded-lg outline-none focus-visible:shadow-focus", className)}
      {...props}
    >
      <style>{`::highlight(${highlight}){background-color:color-mix(in srgb,var(--pt-warn) 22%,transparent)}::highlight(${highlight}-on){background-color:var(--foreground);color:var(--background)}`}</style>
      <span role="status" className="sr-only">{spoken}</span>
      {picked ? (
        <div className="flex animate-in flex-col gap-3 duration-[220ms] ease-out-soft fade-in-0 motion-reduce:animate-none">
          <div className="flex min-h-7 flex-wrap items-center gap-x-2 gap-y-1.5">
            {picked === merged ? <MergeIcon aria-hidden className="size-4 text-ink-3" /> : iconOf(responses.indexOf(picked))}
            <span className="text-label font-medium">{picked.name}</span>
            <Badge variant="ok">Your pick</Badge>
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => select(null)}>Compare again</Button>
          </div>
          <MarkdownText aria-live="off" text={picked.text} />
          {blind && (
            <ul aria-label="Who wrote what" className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-caption text-muted-foreground">
              {responses.map((response, index) => (
                <li key={response.id} className={cn("flex items-center gap-1.5", response === picked && "text-foreground")}>
                  <Letter>{letter(index)}</Letter>
                  was {response.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <>
          <div role="group" aria-label="Answers" className={cn("flex gap-1", HIDE_TABS[n] ?? "@5xl:hidden")}>
            {responses.map((response, index) => (
              <button
                key={response.id}
                type="button"
                aria-label={titleOf(index)}
                aria-pressed={shown === index}
                onClick={() => {
                  const list = strip.current
                  const card = list?.children[index] as HTMLElement | undefined
                  if (list && card) list.scrollTo({ left: card.offsetLeft - list.offsetLeft, behavior: reduce ? "instant" : "smooth" })
                }}
                className={cn(
                  "press relative flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-ui font-medium text-muted-foreground outline-none after:absolute after:-inset-y-1.5 after:inset-x-0 focus-visible:shadow-focus",
                  shown === index ? "bg-wash-on text-foreground" : "hover:bg-wash"
                )}
              >
                {iconOf(index)}
                <span className="hidden truncate @sm:inline">{titleOf(index)}</span>
                {response.status !== "done" && <StatusIcon aria-hidden status={GLYPH[response.status]} className="size-3.5" />}
              </button>
            ))}
          </div>
          <div
            ref={strip}
            onScroll={(event) => {
              const list = event.currentTarget
              const middle = list.scrollLeft + list.clientWidth / 2
              setShown(Math.max(0, Array.from(list.children as HTMLCollectionOf<HTMLElement>).findLastIndex((card) => card.offsetLeft - list.offsetLeft <= middle)))
            }}
            className={cn("relative -m-1 no-scrollbar flex snap-x snap-mandatory scroll-p-1 gap-2 overflow-x-auto p-1", wide)}
          >
            {responses.map((response, index) => (
              <AnswerPane
                key={response.id}
                response={response}
                title={titleOf(index)}
                icon={iconOf(index)}
                facts={!hidden}
                fastest={fastest === response.id}
                cheapest={cheapest === response.id}
                onUse={() => select(response.id)}
                onStop={onStop && (() => onStop(response.id))}
                onRetry={onRetry && (() => onRetry(response.id))}
                className={cn("snap-start", n === 1 ? "w-full" : "w-[92%] shrink-0 @lg:w-[70%]", n === 2 ? "@xl:w-auto" : n === 3 ? "@2xl:w-auto" : "@5xl:w-auto")}
              />
            ))}
          </div>
          {differences.length > 0 && (
            <div className="flex flex-col gap-1 rounded-lg bg-wash-faint p-2">
              <h4 className="px-2 pt-1 pb-1 text-label font-medium">Where they differ</h4>
              <ul className="flex flex-col">
                {differences.map(({ label, values }, index) => {
                  const said = responses.map((response) => values[response.id])
                  const times = (value?: string) => said.filter((other) => other === value).length
                  const agreed = said.find((value) => value !== undefined && times(value) > said.length / 2)
                  return (
                    <li key={label}>
                      <button
                        type="button"
                        aria-pressed={pointed === index}
                        onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(index)}
                        onPointerLeave={(event) => event.pointerType === "mouse" && setPointed(null)}
                        onClick={(event) => (event.nativeEvent as PointerEvent).pointerType !== "mouse" && setPointed(pointed === index ? null : index)}
                        className="grid w-full gap-x-4 gap-y-1 rounded-md px-2 py-2 text-left text-ui outline-none hover:bg-wash focus-visible:shadow-focus aria-pressed:bg-wash @xl:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
                      >
                        <span className="text-muted-foreground">{label}</span>
                        <span className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-x-4 gap-y-1">
                          {responses.map((response, at) => (
                            <span key={response.id} className="flex min-w-0 items-start gap-1.5">
                              <span className="sr-only">{titleOf(at)}: </span>
                              <span aria-hidden className="flex h-[17px] shrink-0 items-center *:size-4">{iconOf(at)}</span>
                              <span className={cn("min-w-0 font-medium wrap-break-word", said[at] === undefined || said[at] === agreed ? "text-muted-foreground" : "text-foreground")}>
                                {said[at] ?? "Not mentioned"}
                              </span>
                            </span>
                          ))}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {merged ? (
            <AnswerPane
              response={merged}
              title={merged.name}
              icon={<MergeIcon aria-hidden className="size-4 shrink-0 text-ink-3" />}
              facts={!hidden}
              onUse={() => select(merged.id)}
              onStop={onStop && (() => onStop(merged.id))}
              onRetry={onRetry && (() => onRetry(merged.id))}
              className="animate-in duration-[260ms] ease-out-soft fade-in-0 slide-in-from-top-2 motion-reduce:slide-in-from-top-0"
            />
          ) : (
            onMerge && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Button variant="outline" size="sm" disabled={working || finished.length < 2} onClick={onMerge}>
                  <MergeIcon aria-hidden data-icon="inline-start" />
                  Merge into one answer
                </Button>
                {blind && <p className="text-caption text-muted-foreground">Names, time and cost appear after you pick.</p>}
              </div>
            )
          )}
        </>
      )}
    </div>
  )
}

export { ResponseCompare }
export type { ResponseCompareProps, CompareResponse, CompareStatus, CompareDifference }
