"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, PencilLineIcon, PlusIcon, SquareIcon, TriangleAlertIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { CopyButton } from "@/components/ui/copy-button"
import { InlineEdit } from "@/components/ui/inline-edit"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { InlineCitation } from "@/components/ai/inline-citation"
import { Sources, type Source } from "@/components/ai/sources"
import { StreamingCaret } from "@/components/ai/streaming-text"

type ReportSectionStatus = "waiting" | "reading" | "writing" | "done" | "failed"

type ReportSection = {
  id: string
  title: string
  status: ReportSectionStatus
  /** Plain text. Blank lines split paragraphs, lines that start with "- " make a list, and [2] cites the second source. */
  text?: string
  /** What happens now, such as "Reading 6 pages". */
  detail?: string
  /** Why this section stands on little evidence, such as "One source, from the seller". */
  thin?: string
  /** Why it failed. */
  error?: string
}

type ReportOutline = { id: string; title: string }[]
type ReportPhase = "outline" | "running" | "stopped" | "done"

const ICON: Record<ReportSectionStatus, Status> = { waiting: "queued", reading: "running", writing: "running", done: "done", failed: "failed" }
const WORD: Record<ReportSectionStatus, string> = { waiting: "waiting", reading: "reading sources", writing: "being written", done: "done", failed: "failed" }

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`

function cite(text: string, sources: Source[]) {
  return text.replace(/\s+(?=\[\d+\])/g, "").split(/(\[\d+\])/).map((bit, index) => {
    const number = Number(bit.match(/^\[(\d+)\]$/)?.[1])
    const source = sources[number - 1]
    return source ? <InlineCitation key={index} index={number} source={source} /> : bit
  })
}

function SectionText({ section, sources }: { section: ReportSection; sources: Source[] }) {
  const writing = section.status === "writing"
  // A marker cut in half by the stream would flash as text.
  const text = writing ? (section.text ?? "").replace(/\[\d*$/, "") : (section.text ?? "")
  const blocks = text.split(/\n{2,}/).filter((block) => block.trim())
  return (
    <div aria-busy={writing || undefined} className="flex flex-col gap-3 text-prose text-pretty wrap-break-word">
      {blocks.map((block, index) => {
        const caret = writing && index === blocks.length - 1 && <StreamingCaret />
        const lines = block.split("\n")
        if (!lines.every((line) => line.startsWith("-"))) return <p key={index}>{cite(block, sources)}{caret}</p>
        return (
          <ul key={index} className="flex list-disc flex-col gap-1.5 pl-5 marker:text-ink-3">
            {lines.map((line, at) => <li key={at}>{cite(line.replace(/^-\s*/, ""), sources)}{at === lines.length - 1 && caret}</li>)}
          </ul>
        )
      })}
    </div>
  )
}

type OutlineEditorProps = { outline: ReportOutline; onChange?: (outline: ReportOutline) => void }

function OutlineEditor({ outline, onChange }: OutlineEditorProps) {
  const list = React.useRef<HTMLOListElement>(null)
  const adder = React.useRef<HTMLInputElement>(null)
  const goal = React.useRef<string[]>([])
  const [draft, setDraft] = React.useState("")
  const [spoken, setSpoken] = React.useState("")

  // Moving a row can disable the button that moved it, and removing one takes it away.
  React.useEffect(() => {
    if (goal.current.length === 0) return
    const buttons = goal.current.map((selector) => list.current?.querySelector<HTMLButtonElement>(selector))
    goal.current = []
    ;(buttons.find((button) => button && !button.disabled) ?? adder.current)?.focus()
  })

  const move = (index: number, by: 1 | -1) => {
    const next = [...outline]
    const [row] = next.splice(index, 1)
    next.splice(index + by, 0, row)
    goal.current = [by, -by].map((way) => `[data-row="${CSS.escape(row.id)}"] [data-move="${way}"]`)
    setSpoken(`${row.title}, now ${index + by + 1} of ${outline.length}`)
    onChange?.(next)
  }

  return (
    <div className="px-2 pb-1">
      <ol ref={list} aria-label="Outline">
        {outline.map((row, index) => (
          <li key={row.id} data-row={row.id} className="group/row flex min-h-10 min-w-0 items-center gap-2 rounded-sm px-2 focus-within:bg-wash-faint hover:bg-wash-faint pointer-coarse:min-h-11">
            <span className="w-[2ch] shrink-0 text-ui text-muted-foreground tabular-nums">{index + 1}</span>
            <InlineEdit
              className="flex-1 text-label font-medium"
              label="section title"
              value={row.title}
              disabled={!onChange}
              onSave={(title) => onChange?.(outline.map((entry) => (entry.id === row.id ? { ...entry, title } : entry)))}
            />
            {onChange && (
              <span className="flex shrink-0 text-ink-3 opacity-0 transition-opacity duration-[160ms] group-focus-within/row:opacity-100 group-hover/row:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100">
                <Button type="button" variant="ghost" size="icon-sm" data-move="-1" disabled={index === 0} aria-label={`Move ${row.title} up`} onClick={() => move(index, -1)}><ArrowUpIcon aria-hidden /></Button>
                <Button type="button" variant="ghost" size="icon-sm" data-move="1" disabled={index === outline.length - 1} aria-label={`Move ${row.title} down`} onClick={() => move(index, 1)}><ArrowDownIcon aria-hidden /></Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  data-remove=""
                  aria-label={`Remove ${row.title}`}
                  onClick={() => {
                    const near = outline[index + 1] ?? outline[index - 1]
                    goal.current = [`[data-row="${CSS.escape(near?.id ?? "")}"] [data-remove]`]
                    setSpoken(`Removed ${row.title}`)
                    onChange(outline.filter((entry) => entry.id !== row.id))
                  }}
                >
                  <XIcon aria-hidden />
                </Button>
              </span>
            )}
          </li>
        ))}
      </ol>
      {onChange && (
        <form
          className="flex min-h-10 items-center gap-2 px-2"
          onSubmit={(event) => {
            event.preventDefault()
            if (!draft.trim()) return
            onChange([...outline, { id: crypto.randomUUID(), title: draft.trim() }])
            setSpoken(`Added ${draft.trim()}`)
            setDraft("")
          }}
        >
          <PlusIcon aria-hidden className="w-[2ch] shrink-0 text-ink-3" size={16} />
          <Input ref={adder} aria-label="Add a section" placeholder="Add a section" value={draft} onChange={(event) => setDraft(event.target.value)} className="h-8 rounded-xs px-1.5 shadow-none -ml-1.5" />
          {draft.trim() && <Button type="submit" variant="secondary" size="sm">Add</Button>}
        </form>
      )}
      <span role="status" className="sr-only">{spoken}</span>
    </div>
  )
}

type SectionProps = {
  section: ReportSection
  sources: Source[]
  stopped: boolean
  onRetry?: () => void
  onRewrite?: (request: string) => void
}

function Section({ section, sources, stopped, onRetry, onRewrite }: SectionProps) {
  const id = React.useId()
  const trigger = React.useRef<HTMLButtonElement>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const [asking, setAsking] = React.useState(false)
  const [request, setRequest] = React.useState("")
  const { status, text, detail, thin, error } = section
  const cited = [...new Set([...(text ?? "").matchAll(/\[(\d+)\]/g)].map((match) => Number(match[1])))].flatMap((number) => sources[number - 1] ?? [])
  const busy = status === "reading" || status === "writing"
  const close = () => {
    setAsking(false)
    requestAnimationFrame(() => trigger.current?.focus())
  }
  return (
    <section data-section={section.id} aria-labelledby={id} className="group/section flex scroll-mt-4 flex-col gap-2">
      <div className="flex min-h-7 items-start gap-2">
        <h3 ref={heading} id={id} tabIndex={-1} className="min-w-0 flex-1 rounded-xs text-heading font-medium text-balance wrap-break-word outline-none focus-visible:shadow-focus">{section.title}</h3>
        {onRewrite && status === "done" && !asking && (
          <Button
            ref={trigger}
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Rewrite ${section.title}`}
            onClick={() => setAsking(true)}
            className="shrink-0 text-ink-64 opacity-0 group-hover/section:opacity-100 hover:text-foreground focus-visible:opacity-100 pointer-coarse:opacity-100"
          >
            <PencilLineIcon aria-hidden data-icon="inline-start" />
            Rewrite
          </Button>
        )}
      </div>
      {asking && status === "done" && (
        <form
          className="flex items-center gap-2 rounded-full bg-wash-faint p-1 pl-4 shadow-ring-inset has-[input:focus-visible]:shadow-[inset_0_0_0_1px_var(--ring)]"
          onSubmit={(event) => {
            event.preventDefault()
            if (!request.trim()) return
            onRewrite?.(request.trim())
            setAsking(false)
            setRequest("")
            heading.current?.focus({ preventScroll: true })
          }}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return
            event.stopPropagation()
            close()
          }}
        >
          <input
            autoFocus
            aria-label={`What should change in ${section.title}`}
            placeholder="Shorter, newer sources, simpler words"
            value={request}
            onChange={(event) => setRequest(event.target.value)}
            className="h-9 min-w-0 flex-1 bg-transparent text-title outline-none placeholder:text-muted-foreground md:text-label"
          />
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Cancel" className="text-ink-3" onClick={close}><XIcon aria-hidden /></Button>
          <Button type="submit" size="sm" disabled={!request.trim()}>Rewrite</Button>
        </form>
      )}
      {thin && (
        <p className="flex items-start gap-2 rounded-sm bg-[color-mix(in_srgb,var(--pt-warn)_12%,var(--card))] px-3 py-2 text-ui font-normal text-pretty">
          <TriangleAlertIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-warn" />
          <span className="min-w-0"><span className="font-medium">Thin evidence. </span>{thin}</span>
        </p>
      )}
      {text && <SectionText section={stopped && busy ? { ...section, status: "done" } : section} sources={sources} />}
      {status === "failed" ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-sm bg-wash-faint px-3 py-2.5">
          <StatusIcon aria-hidden status="failed" />
          <p className="min-w-0 flex-1 basis-40 text-ui font-normal text-pretty">{error ?? "This section was not written."}</p>
          {onRetry && (
            <Button type="button" variant="secondary" size="sm" onClick={() => { heading.current?.focus({ preventScroll: true }); onRetry() }}>
              Try this section again
            </Button>
          )}
        </div>
      ) : stopped && status !== "done" ? (
        <p className="text-ui text-muted-foreground">{text ? "Stopped here." : "Not written. The run was stopped first."}</p>
      ) : !text ? (
        <div className="flex flex-col gap-2.5 pt-1">
          <p className={cn("w-fit text-ui font-medium text-muted-foreground", busy && "text-shimmer")}>{detail ?? (busy ? "Reading sources" : "Waiting for sources")}</p>
          {busy && ["w-full", "w-11/12", "w-3/5"].map((width) => <Skeleton key={width} className={cn("h-3", width)} />)}
        </div>
      ) : null}
      {status === "done" && cited.length > 0 && <Sources sources={cited} className="mt-1" />}
    </section>
  )
}

type ContentsProps = { sections: ReportSection[]; current?: string; stopped: boolean; onJump: (id: string) => void }

function Contents({ sections, current, stopped, onJump }: ContentsProps) {
  return (
    <ol className="flex flex-col gap-0.5">
      {sections.map((section) => (
        <li key={section.id}>
          <button
            type="button"
            aria-current={current === section.id ? "location" : undefined}
            onClick={() => onJump(section.id)}
            className="flex min-h-8 w-full min-w-0 items-start gap-2 rounded-sm px-2 py-[7px] text-left text-ui font-medium text-ink-64 outline-none transition-colors duration-[160ms] hover:bg-wash-faint hover:text-foreground focus-visible:shadow-focus aria-[current]:bg-wash aria-[current]:text-foreground motion-reduce:transition-none pointer-coarse:min-h-11 pointer-coarse:items-center"
          >
            <StatusIcon aria-hidden status={section.thin && section.status === "done" ? "warning" : stopped && section.status !== "done" && section.status !== "failed" ? "cancelled" : ICON[section.status]} className="mt-px size-3.5" />
            <span className="min-w-0 wrap-break-word">{section.title}</span>
            <span className="sr-only">, {section.thin && section.status === "done" ? "thin evidence" : WORD[section.status]}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

type ResearchReportProps = Omit<React.ComponentProps<"section">, "title" | "children"> & {
  title: string
  phase: ReportPhase
  sections: ReportSection[]
  /** Every page the agent used. The order gives the numbers of the citations. */
  sources?: Source[]
  /** Time and price of the outline as it stands, such as "About 9 minutes, $1.40". */
  estimate?: string
  /** Makes the outline editable before the run starts. Set the new outline as sections. */
  onOutlineChange?: (outline: ReportOutline) => void
  onStart?: () => void
  onStop?: () => void
  onRetry?: (sectionId: string) => void
  onRewrite?: (sectionId: string, request: string) => void
  stroke?: boolean
}

function ResearchReport({
  title,
  phase,
  sections,
  sources = [],
  estimate,
  onOutlineChange,
  onStart,
  onStop,
  onRetry,
  onRewrite,
  stroke = true,
  className,
  ...props
}: ResearchReportProps) {
  const root = React.useRef<HTMLElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const anchor = React.useRef<{ element: HTMLElement; top: number }>(undefined)
  const jumped = React.useRef(false)
  const [current, setCurrent] = React.useState<string | undefined>(sections[0]?.id)
  const [listing, setListing] = React.useState(false)

  const outline = phase === "outline"
  const done = sections.filter((section) => section.status === "done").length
  const failed = sections.filter((section) => section.status === "failed").length
  const active = sections.find((section) => section.status === "writing" || section.status === "reading")

  // Remembers the first line on screen, so it can stay there while text above it grows.
  const mark = React.useCallback(() => {
    const view = scroller.current
    if (!view) return
    const edge = view.getBoundingClientRect().top
    const line = view.scrollTop > 0 ? [...view.querySelectorAll<HTMLElement>("h3,p,li")].find((element) => element.getBoundingClientRect().bottom > edge + 1) : undefined
    anchor.current = line && { element: line, top: line.getBoundingClientRect().top }
    if (jumped.current) return
    const all = [...view.querySelectorAll<HTMLElement>("[data-section]")]
    const end = view.scrollHeight - view.scrollTop - view.clientHeight < 2 && view.scrollTop > 0
    setCurrent((end ? all.at(-1) : (all.findLast((element) => element.getBoundingClientRect().top <= edge + 80) ?? all[0]))?.dataset.section)
  }, [])

  React.useEffect(() => {
    if (outline || !content.current) return
    const observer = new ResizeObserver(() => {
      const held = anchor.current
      if (held?.element.isConnected) scroller.current!.scrollTop += held.element.getBoundingClientRect().top - held.top
      mark()
    })
    observer.observe(content.current)
    return () => observer.disconnect()
  }, [outline, mark])

  const jump = (id: string) => {
    const section = content.current?.querySelector<HTMLElement>(`[data-section="${CSS.escape(id)}"]`)
    if (!section) return
    setListing(false)
    // A short section near the end cannot reach the top, so its own scroll event would name the wrong one.
    setCurrent(id)
    jumped.current = true
    requestAnimationFrame(() => {
      jumped.current = false
    })
    section.scrollIntoView({ block: "start" })
    section.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true })
  }

  const line = outline
    ? onOutlineChange ? "Change the outline before the agent starts" : "Waiting to start"
    : phase === "done"
      ? `${plural(sections.length, "section")}, ${plural(sources.length, "source")}${failed ? `, ${failed} failed` : ""}`
      : `${phase === "stopped" ? "Stopped. " : ""}${done} of ${sections.length} written, ${plural(sources.length, "source")}`
  const spoken = outline ? "" : phase === "done" ? `Report done. ${line}` : phase === "stopped" ? line : active ? `Working on ${active.title}` : line

  return (
    <section
      ref={root}
      data-slot="research-report"
      data-phase={phase}
      tabIndex={-1}
      aria-label={title}
      className={cn("@container flex max-h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-lg bg-card text-card-foreground outline-none focus-visible:shadow-focus", stroke && "shadow-ring", className)}
      {...props}
    >
      <header className={cn("flex shrink-0 items-start gap-3 px-4 pt-3.5 pb-3", !outline && "shadow-[inset_0_-1px_0_var(--border)]")}>
        <div className="min-w-0 flex-1">
          <h2 className="text-label font-medium text-balance wrap-break-word">{title}</h2>
          <p className="mt-0.5 text-ui font-normal text-muted-foreground tabular-nums">{line}</p>
        </div>
        <span role="status" className="sr-only">{spoken}</span>
        {phase === "running" && onStop && (
          <Button type="button" variant="secondary" size="sm" onClick={() => { root.current?.focus({ preventScroll: true }); onStop() }}>
            <SquareIcon aria-hidden data-icon="inline-start" className="size-2.5! fill-current" />
            Stop
          </Button>
        )}
        {(phase === "done" || phase === "stopped") && done > 0 && (
          <CopyButton
            variant="secondary"
            value={() =>
              [`# ${title}`, ...sections.filter((section) => section.text).map((section) => `## ${section.title}\n\n${section.text}`), sources.length ? `## Sources\n\n${sources.map((source, index) => `${index + 1}. ${source.title}, ${source.url}`).join("\n")}` : ""].filter(Boolean).join("\n\n")
            }
          >
            Copy
          </CopyButton>
        )}
      </header>

      {outline ? (
        <>
          <div className="min-h-0 overflow-y-auto">
            <OutlineEditor outline={sections.map(({ id, title }) => ({ id, title }))} onChange={onOutlineChange} />
          </div>
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-2 px-4 pt-2 pb-3.5">
            {estimate && <p role="status" className="min-w-0 flex-1 text-ui font-normal text-muted-foreground tabular-nums">{estimate}</p>}
            {onStart && (
              <Button type="button" size="sm" disabled={sections.length === 0} onClick={() => { root.current?.focus({ preventScroll: true }); onStart() }}>
                Start research
              </Button>
            )}
          </footer>
        </>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col @2xl:flex-row">
          <nav aria-label="Contents" className="hidden w-52 shrink-0 overflow-y-auto p-2 pr-0 @2xl:block">
            <Contents sections={sections} current={current} stopped={phase !== "running"} onJump={jump} />
          </nav>
          <Collapsible open={listing} onOpenChange={setListing} className="shrink-0 px-2 py-1 shadow-[inset_0_-1px_0_var(--border)] @2xl:hidden">
            <CollapsibleTrigger className="group/contents flex h-9 w-full min-w-0 items-center gap-2 px-2 text-ui font-medium hover:bg-wash-faint motion-safe:active:not-data-disabled:scale-100 pointer-coarse:h-11">
              <span className="min-w-0 truncate">{sections.find((section) => section.id === current)?.title ?? "Contents"}</span>
              <span className="ml-auto shrink-0 text-caption text-muted-foreground tabular-nums">{Math.max(1, sections.findIndex((section) => section.id === current) + 1)} of {sections.length}</span>
              <ChevronDownIcon aria-hidden className="size-3.5 shrink-0 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft group-data-panel-open/contents:rotate-180 motion-reduce:transition-none" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <nav aria-label="Contents">
                <Contents sections={sections} current={current} stopped={phase !== "running"} onJump={jump} />
              </nav>
            </CollapsibleContent>
          </Collapsible>
          <div
            ref={scroller}
            role="region"
            aria-label={`Text of ${title}`}
            tabIndex={0}
            onScroll={mark}
            className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain outline-none [overflow-anchor:none] focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]"
          >
            <div ref={content} className="mx-auto flex max-w-[640px] flex-col gap-8 px-4 py-5 @md:px-6">
              {sections.map((section) => (
                <Section
                  key={section.id}
                  section={section}
                  sources={sources}
                  stopped={phase !== "running"}
                  onRetry={onRetry && (() => onRetry(section.id))}
                  onRewrite={onRewrite && phase !== "running" ? (request) => onRewrite(section.id, request) : undefined}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export { ResearchReport }
export type { ResearchReportProps, ReportSection, ReportSectionStatus, ReportOutline, ReportPhase }
