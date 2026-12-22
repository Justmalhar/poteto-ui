"use client"

import * as React from "react"
import { CheckIcon, ChevronRightIcon, MessageSquareIcon, TriangleAlertIcon, Undo2Icon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CodeBlockLine } from "@/components/ui/code-block"
import { Kbd } from "@/components/ui/kbd"
import { StatusIcon } from "@/components/ui/status-icon"
import { Textarea } from "@/components/ui/textarea"
import { DiffStat, DiffText, type DiffLine } from "@/components/ai/code-diff"

type ReviewHunk = {
  id: string
  lines: DiffLine[]
  /** Line numbers of the first line, before and after. */
  oldStart?: number
  newStart?: number
  /** Why the agent made this change. */
  reason?: string
  /** The file changed after the agent read it. Says what happened, such as "You edited line 41 a minute ago". */
  conflict?: string
}

type ReviewFile = {
  path: string
  change?: "added" | "deleted"
  hunks: ReviewHunk[]
  /** Starts folded, for a lockfile or generated code. */
  folded?: boolean
}

type ReviewDecision = {
  verdict?: "kept" | "discarded"
  /** Goes back to the agent. */
  comment?: string
}

type ReviewDecisions = Record<string, ReviewDecision>
type ReviewStatus = "reviewing" | "applying" | "applied" | "failed"

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`
const MARK = { context: " ", added: "+", removed: "\u2212" }

function HunkCode({ hunk, dim }: { hunk: ReviewHunk; dim: boolean }) {
  let before = hunk.oldStart ?? 1
  let after = hunk.newStart ?? hunk.oldStart ?? 1
  return (
    <pre dir="ltr" className={cn("scrollbar-thin overflow-x-auto py-2 font-mono text-ui leading-5 transition-opacity duration-[220ms] motion-reduce:transition-none", dim && "opacity-45")}>
      <code className="grid min-w-max px-3">
        {hunk.lines.map((line, index) => {
          const old = line.type === "added" ? "" : before++
          const now = line.type === "removed" ? "" : after++
          return (
            <CodeBlockLine key={index} variant={line.type === "context" ? "default" : line.type} className="after:content-none">
              <span className="flex">
                <span className="w-[5ch] shrink-0 pe-[1ch] text-end text-ink-52 select-none @max-md:hidden">{old}</span>
                <span className="w-[5ch] shrink-0 pe-[1ch] text-end text-ink-52 select-none">{now || <span className="@md:hidden">{old}</span>}</span>
                <span className={cn("w-[2ch] shrink-0 select-none", line.type === "added" ? "text-ok" : "text-destructive")}>{MARK[line.type]}</span>
                <span>{line.text ? <DiffText text={line.text} /> : "\n"}</span>
              </span>
            </CodeBlockLine>
          )
        })}
      </code>
    </pre>
  )
}

type HunkProps = {
  hunk: ReviewHunk
  path: string
  place: string
  decision: ReviewDecision
  current: boolean
  locked: boolean
  onVerdict: (verdict: ReviewDecision["verdict"]) => void
  onComment: (comment: string | undefined) => void
  onCommentDone: (advance: boolean) => void
  onFocus: () => void
}

function Hunk({ hunk, path, place, decision, current, locked, onVerdict, onComment, onCommentDone, onFocus }: HunkProps) {
  const { verdict, comment } = decision
  const conflict = hunk.conflict !== undefined
  return (
    <div
      role="group"
      data-slot="review-hunk"
      data-hunk={hunk.id}
      data-verdict={verdict}
      tabIndex={current ? 0 : -1}
      aria-current={current || undefined}
      aria-label={`Change ${place} in ${path}, ${verdict ?? (conflict ? "conflict" : "undecided")}`}
      onFocus={onFocus}
      className={cn(
        "scroll-mt-14 scroll-mb-3 relative overflow-hidden rounded-md bg-wash-faint outline-none",
        // Drawn over the code, whose colored lines run to the edge.
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-ring-inset focus-visible:after:shadow-[inset_0_0_0_2px_var(--ring)]"
      )}
    >
      {(hunk.reason || (conflict && !verdict)) && (
        <p className="flex items-start gap-2 px-3 pt-2.5 text-ui font-normal text-pretty">
          {conflict && !verdict && <TriangleAlertIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-warn" />}
          <span className="min-w-0 wrap-break-word">
            {conflict && !verdict && <span className="font-medium">{hunk.conflict} </span>}
            <span className="text-muted-foreground">{hunk.reason}</span>
          </span>
        </p>
      )}
      <HunkCode hunk={hunk} dim={verdict === "discarded"} />
      {comment !== undefined && (
        <div className="px-2 pb-1">
          <Textarea
            aria-label={`Comment for the agent on change ${place} in ${path}`}
            placeholder="Tell the agent what to do instead"
            rows={1}
            value={comment}
            readOnly={locked}
            data-comment={hunk.id}
            onChange={(event) => onComment(event.target.value)}
            onBlur={() => !comment.trim() && onComment(undefined)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return
              if (event.key === "Escape" || (event.key === "Enter" && !event.shiftKey)) {
                event.preventDefault()
                event.stopPropagation()
                onCommentDone(event.key === "Enter")
              }
            }}
            className="min-h-0 resize-none bg-card px-2.5 py-1.5 md:text-ui"
          />
        </div>
      )}
      <div className="flex min-h-10 flex-wrap items-center justify-end gap-1.5 px-2 pb-2">
        {verdict && <Badge variant={verdict === "kept" ? "ok" : "wash"} className="mr-auto ml-1">{verdict === "kept" ? "Kept" : "Discarded"}</Badge>}
        {!locked && (
          <>
            {comment === undefined && (
              <Button type="button" variant="ghost" size="sm" aria-keyshortcuts="C" className={cn("text-ink-64 hover:text-foreground", !verdict && "mr-auto")} onClick={() => onComment("")}>
                <MessageSquareIcon aria-hidden data-icon="inline-start" />
                <span className="@max-sm:sr-only">{verdict === "discarded" ? "Say why" : "Comment"}</span>
              </Button>
            )}
            {verdict ? (
              <Button type="button" variant="ghost" size="sm" aria-keyshortcuts="U" className="text-ink-64 hover:text-foreground" onClick={() => onVerdict(undefined)}>
                <Undo2Icon aria-hidden data-icon="inline-start" />
                Undo
              </Button>
            ) : (
              <>
                <Button type="button" variant="secondary" size="sm" aria-keyshortcuts="N" onClick={() => onVerdict("discarded")}>
                  <XIcon aria-hidden data-icon="inline-start" />
                  {conflict ? "Keep mine" : "Discard"}
                </Button>
                <Button type="button" variant="secondary" size="sm" aria-keyshortcuts="Y" onClick={() => onVerdict("kept")}>
                  <CheckIcon aria-hidden data-icon="inline-start" />
                  {conflict ? "Take theirs" : "Keep"}
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

type DiffReviewProps = Omit<React.ComponentProps<"section">, "title" | "children"> & {
  /** What the agent was asked to do. */
  title: string
  files: ReviewFile[]
  /** Verdicts and comments by hunk id. */
  decisions?: ReviewDecisions
  defaultDecisions?: ReviewDecisions
  onDecisionsChange?: (decisions: ReviewDecisions) => void
  status?: ReviewStatus
  /** Why applying failed. Every decision and comment stays. */
  error?: string
  /** Called once every change has a verdict. */
  onApply: (decisions: ReviewDecisions) => void
  /** Adds Undo after the changes were applied. */
  onUndo?: () => void
  stroke?: boolean
}

function DiffReview({
  title,
  files,
  decisions: decisionsProp,
  defaultDecisions = {},
  onDecisionsChange,
  status = "reviewing",
  error,
  onApply,
  onUndo,
  stroke = true,
  className,
  onKeyDown,
  ...props
}: DiffReviewProps) {
  const id = React.useId()
  const root = React.useRef<HTMLElement>(null)
  const goal = React.useRef<string>(undefined)
  const [inner, setInner] = React.useState(defaultDecisions)
  const [folded, setFolded] = React.useState(() => new Set(files.filter((file) => file.folded).map((file) => file.path)))
  const [picked, setPicked] = React.useState<string>()
  const [spoken, setSpoken] = React.useState("")

  const decisions = decisionsProp ?? inner
  const rows = files.flatMap((file) => file.hunks.map((hunk) => ({ hunk, file })))
  const verdictOf = (hunk: ReviewHunk) => decisions[hunk.id]?.verdict
  const open = rows.filter(({ hunk }) => !verdictOf(hunk))
  const kept = rows.filter(({ hunk }) => verdictOf(hunk) === "kept").length
  const discarded = rows.length - open.length - kept
  const conflicts = open.filter(({ hunk }) => hunk.conflict !== undefined).length
  const comments = rows.filter(({ hunk }) => decisions[hunk.id]?.comment?.trim()).length
  const current = rows.some(({ hunk }) => hunk.id === picked) ? picked : (open[0] ?? rows[0])?.hunk.id
  const locked = status === "applying" || status === "applied"

  // The target can sit in a file that only unfolds with this render, so the focus moves after it.
  React.useEffect(() => {
    if (!goal.current) return
    const element = root.current?.querySelector<HTMLElement>(goal.current)
    goal.current = undefined
    element?.focus({ preventScroll: true })
    element?.scrollIntoView({ block: "nearest" })
  })

  const go = (hunkId: string | undefined, comment = false) => {
    const row = rows.find(({ hunk }) => hunk.id === hunkId)
    if (!row) return
    goal.current = comment ? `[data-comment="${CSS.escape(row.hunk.id)}"]` : `[data-hunk="${CSS.escape(row.hunk.id)}"]`
    setPicked(row.hunk.id)
    setFolded((all) => {
      const next = new Set(all)
      next.delete(row.file.path)
      return next
    })
  }

  // The next open change after this one, then from the top again.
  const nextOpen = (from?: string, among = open) => {
    const at = rows.findIndex(({ hunk }) => hunk.id === from)
    return [...rows.slice(at + 1), ...rows.slice(0, at + 1)].find((row) => row.hunk.id !== from && among.includes(row))?.hunk.id
  }

  const change = (next: ReviewDecisions) => {
    if (decisionsProp === undefined) setInner(next)
    onDecisionsChange?.(next)
  }
  const patch = (hunkId: string, part: ReviewDecision) => change({ ...decisions, [hunkId]: { ...decisions[hunkId], ...part } })

  const decide = (hunkId: string, verdict: ReviewDecision["verdict"]) => {
    if (locked) return
    const left = open.filter(({ hunk }) => hunk.id !== hunkId).length + (verdict ? 0 : 1)
    patch(hunkId, { verdict })
    setSpoken(`${verdict === "kept" ? "Kept" : verdict === "discarded" ? "Discarded" : "Undecided again"}. ${left ? `${left} left.` : "Every change is decided."}`)
    go(verdict ? (nextOpen(hunkId) ?? hunkId) : hunkId)
  }

  // Never settles a conflict: those need a person to look.
  const keepAll = (among: typeof rows) => {
    const easy = among.filter(({ hunk }) => !verdictOf(hunk) && hunk.conflict === undefined)
    change({ ...decisions, ...Object.fromEntries(easy.map(({ hunk }) => [hunk.id, { ...decisions[hunk.id], verdict: "kept" as const }])) })
    setSpoken(`Kept ${plural(easy.length, "change")}. ${open.length - easy.length} left.`)
    const rest = open.filter((row) => !easy.includes(row))
    go(nextOpen(among[0]?.hunk.id, rest) ?? rest[0]?.hunk.id ?? among.at(-1)?.hunk.id)
  }

  const step = (by: 1 | -1) => go(rows[rows.findIndex(({ hunk }) => hunk.id === current) + by]?.hunk.id)

  const share = (n: number) => ({ flexGrow: n })
  const summary =
    status === "applied"
      ? `${plural(kept, "change")} applied${comments ? `, ${plural(comments, "comment")} sent to the agent` : ""}`
      : status === "applying"
        ? `Applying ${plural(kept, "change")}`
        : status === "failed"
          ? (error ?? "The changes were not applied. Your choices are still here.")
          : open.length === 0
            ? `${kept} kept, ${discarded} discarded`
            : `${open.length} of ${rows.length} left${conflicts ? `, ${plural(conflicts, "conflict")}` : ""}`

  return (
    <section
      ref={root}
      data-slot="diff-review"
      tabIndex={-1}
      data-status={status}
      aria-labelledby={`${id}-title`}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const target = event.target as HTMLElement
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || target.closest("input,textarea,select,[contenteditable=true]") || !current) return
        const key = event.key.toLowerCase()
        if (key === "j") step(1)
        else if (key === "k") step(-1)
        else if (locked) return
        else if (key === "y") decide(current, "kept")
        else if (key === "n") decide(current, "discarded")
        else if (key === "u") decide(current, undefined)
        else if (key === "c") {
          patch(current, { comment: decisions[current]?.comment ?? "" })
          go(current, true)
        } else return
        event.preventDefault()
      }}
      className={cn("@container flex max-h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-lg bg-card text-card-foreground outline-none focus-visible:shadow-focus", stroke && "shadow-ring", className)}
      {...props}
    >
      <header className="flex shrink-0 flex-col gap-2.5 px-4 pt-3.5 pb-3">
        <div className="flex min-w-0 items-baseline justify-between gap-3">
          <h2 id={`${id}-title`} className="min-w-0 text-label font-medium text-balance wrap-break-word">{title}</h2>
          <span className="shrink-0 text-caption text-muted-foreground tabular-nums">{plural(files.length, "file")}</span>
        </div>
        <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-track">
          <div className="flex h-full gap-0.5 overflow-hidden rounded-full *:transition-[flex-grow] *:duration-[420ms] *:ease-fold motion-reduce:*:transition-none">
            {kept > 0 && <span className="bg-ok" style={share(kept)} />}
            {discarded > 0 && <span className="bg-ink-36" style={share(discarded)} />}
            {open.length > 0 && <span style={share(open.length)} />}
          </div>
        </div>
      </header>

      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
        {files.map((file, fileIndex) => {
          const shut = folded.has(file.path)
          const total = file.hunks.length
          const done = file.hunks.filter(verdictOf).length
          const clash = file.hunks.some((hunk) => hunk.conflict !== undefined && !verdictOf(hunk))
          const notes = file.hunks.filter((hunk) => decisions[hunk.id]?.comment?.trim()).length
          const easy = file.hunks.filter((hunk) => !verdictOf(hunk) && hunk.conflict === undefined).length
          const cut = file.path.lastIndexOf("/") + 1
          const lines = file.hunks.flatMap((hunk) => hunk.lines)
          return (
            <section key={file.path} aria-label={file.path}>
              <div className="sticky top-0 z-10 flex h-11 min-w-0 items-center gap-1 bg-card">
                <button
                  type="button"
                  aria-expanded={!shut}
                  aria-controls={shut ? undefined : `${id}-${fileIndex}`}
                  aria-label={`${file.path}${file.change ? `, ${file.change} file` : ""}, ${done} of ${total} decided${clash ? ", has a conflict" : ""}`}
                  onClick={(event) => {
                    // Folding from a stuck header would leave the reader somewhere in the next file.
                    const section = event.currentTarget.closest("section")
                    requestAnimationFrame(() => section?.scrollIntoView({ block: "nearest" }))
                    setFolded((all) => {
                      const next = new Set(all)
                      if (!next.delete(file.path)) next.add(file.path)
                      return next
                    })
                  }}
                  className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full px-2 text-left text-ui font-medium outline-none transition-colors duration-[160ms] hover:bg-wash-faint focus-visible:shadow-focus motion-reduce:transition-none pointer-coarse:h-11"
                >
                  <ChevronRightIcon aria-hidden className={cn("size-3.5 shrink-0 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft motion-reduce:transition-none", !shut && "rotate-90")} />
                  <StatusIcon aria-hidden status={clash ? "warning" : done === total ? "done" : done ? "running" : "queued"} progress={(done / total) * 100} />
                  <span className="flex min-w-0" title={file.path}>
                    <span className="min-w-0 shrink-[99] truncate text-muted-foreground @max-sm:hidden">{file.path.slice(0, cut)}</span>
                    <span className="truncate">{file.path.slice(cut)}</span>
                  </span>
                  {file.change && <span className="shrink-0 text-caption text-muted-foreground">{file.change === "added" ? "New" : "Deleted"}</span>}
                  {notes > 0 && (
                    <span className="flex shrink-0 items-center gap-1 text-caption text-muted-foreground tabular-nums">
                      <MessageSquareIcon aria-hidden className="size-3" />
                      {notes}
                    </span>
                  )}
                  <span className="ml-auto pl-1 @max-xs:hidden">
                    <DiffStat added={lines.filter((line) => line.type === "added").length} removed={lines.filter((line) => line.type === "removed").length} />
                  </span>
                </button>
                {!locked && easy > 1 && (
                  <Button type="button" variant="ghost" size="sm" className="shrink-0 text-ink-64 hover:text-foreground @max-sm:hidden" aria-label={`Keep ${easy} changes in ${file.path}`} onClick={() => keepAll(file.hunks.map((hunk) => ({ hunk, file })))}>
                    Keep {easy}
                  </Button>
                )}
              </div>
              {!shut && (
                <div id={`${id}-${fileIndex}`} className="flex flex-col gap-2 pb-2">
                  {file.hunks.map((hunk, index) => (
                    <Hunk
                      key={hunk.id}
                      hunk={hunk}
                      path={file.path}
                      place={`${index + 1} of ${total}`}
                      decision={decisions[hunk.id] ?? {}}
                      current={current === hunk.id}
                      locked={locked}
                      onVerdict={(verdict) => decide(hunk.id, verdict)}
                      onComment={(comment) => {
                        patch(hunk.id, { comment })
                        if (comment === "" && decisions[hunk.id]?.comment === undefined) go(hunk.id, true)
                      }}
                      onCommentDone={(advance) => go(advance && verdictOf(hunk) ? (nextOpen(hunk.id) ?? hunk.id) : hunk.id)}
                      onFocus={() => setPicked(hunk.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>

      <footer className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 shadow-[inset_0_1px_0_var(--border)]">
        <p className="flex min-w-0 flex-1 basis-full items-center gap-2 text-ui font-medium text-pretty @md:basis-0">
          {status !== "reviewing" && <StatusIcon aria-hidden status={status === "applied" ? "done" : status === "failed" ? "failed" : "running"} />}
          <span className="min-w-0 tabular-nums">{summary}</span>
        </p>
        <span role="status" className="sr-only">{status === "reviewing" ? spoken : summary}</span>
        {!locked && open.length > 0 && (
          <span aria-hidden className="flex items-center gap-3 text-caption text-muted-foreground @max-2xl:hidden pointer-coarse:hidden">
            {[["J", "next"], ["Y", "keep"], ["N", "discard"], ["C", "comment"]].map(([key, word]) => (
              <span key={key} className="flex items-center gap-1.5"><Kbd>{key}</Kbd>{word}</span>
            ))}
          </span>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          {!locked && open.length > conflicts && open.length > 1 && (
            <Button type="button" variant="ghost" size="sm" onClick={() => keepAll(rows)}>Keep the rest</Button>
          )}
          {status === "applied" ? (
            onUndo && <Button type="button" variant="secondary" size="sm" onClick={() => { root.current?.focus({ preventScroll: true }); onUndo() }}>Undo</Button>
          ) : open.length > 0 ? (
            <Button type="button" size="sm" onClick={() => go(picked ? (nextOpen(picked) ?? picked) : current)}>Next change</Button>
          ) : (
            <Button type="button" size="sm" loading={status === "applying"} onClick={() => { root.current?.focus({ preventScroll: true }); onApply(decisions) }}>
              {status === "failed" ? "Try again" : kept ? `Apply ${plural(kept, "change")}` : "Send it back"}
            </Button>
          )}
        </div>
      </footer>
    </section>
  )
}

export { DiffReview }
export type { DiffReviewProps, ReviewFile, ReviewHunk, ReviewDecision, ReviewDecisions, ReviewStatus }
