"use client"

import * as React from "react"
import { CheckIcon, Undo2Icon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"

type InlineDiffSegment = { type: "same"; text: string } | { type: "change"; id: number; removed: string; added: string }
type InlineDiffDecision = "pending" | "accepted" | "rejected"

const tokenize = (text: string) => text.match(/\s+|[^\s]+/g) ?? []

// Word-level diff by longest common subsequence over word and whitespace tokens.
// ponytail: O(n*m) table, fine for paragraphs; switch to Myers if you diff whole documents.
function diffWords(before: string, after: string): InlineDiffSegment[] {
  const a = tokenize(before)
  const b = tokenize(after)
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])

  const ops: { op: "same" | "del" | "add"; text: string }[] = []
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      ops.push({ op: "same", text: a[i++] })
      j++
    } else if (j < b.length && (i === a.length || lcs[i][j + 1] >= lcs[i + 1][j])) ops.push({ op: "add", text: b[j++] })
    else ops.push({ op: "del", text: a[i++] })
  }

  const segments: InlineDiffSegment[] = []
  let id = 0
  for (let k = 0; k < ops.length; k++) {
    const { op, text } = ops[k]
    const last = segments[segments.length - 1]
    if (op === "same") {
      // A lone space between two edits joins them, so "quick brown" to "slow red" is one change.
      const next = ops[k + 1]
      if (last?.type === "change" && /^\s+$/.test(text) && next && next.op !== "same") {
        last.removed += text
        last.added += text
      } else if (last?.type === "same") last.text += text
      else segments.push({ type: "same", text })
    } else {
      const change = last?.type === "change" ? last : { type: "change" as const, id: id++, removed: "", added: "" }
      if (change !== last) segments.push(change)
      if (op === "del") change.removed += text
      else change.added += text
    }
  }
  return segments
}

// Pending changes keep the original wording, so the output only moves when someone decides.
function applyDecisions(segments: InlineDiffSegment[], decisions: Record<number, InlineDiffDecision>) {
  return segments.map((s) => (s.type === "same" ? s.text : decisions[s.id] === "accepted" ? s.added : s.removed)).join("")
}

type InlineDiffProps = Omit<React.ComponentProps<"div">, "onChange" | "title"> & {
  original: string
  revised: string
  onChange?: (text: string) => void
  title?: React.ReactNode
  stroke?: boolean
}

function InlineDiff({ original, revised, onChange, title = "Suggested edits", stroke = true, className, ...props }: InlineDiffProps) {
  const segments = React.useMemo(() => diffWords(original, revised), [original, revised])
  const changes = segments.filter((s) => s.type === "change")
  const [history, setHistory] = React.useState<Record<number, InlineDiffDecision>[]>([{}])
  // Change ids restart at 0 for every new diff, so old decisions would land on unrelated changes.
  const [diffed, setDiffed] = React.useState(segments)
  if (diffed !== segments) {
    setDiffed(segments)
    setHistory([{}])
  }
  const decisions = history[history.length - 1]
  const refs = React.useRef(new Map<number, HTMLSpanElement>())
  const status = (id: number) => decisions[id] ?? "pending"
  const pending = changes.filter((c) => status(c.id) === "pending")

  const commit = (next: Record<number, InlineDiffDecision>) => {
    setHistory((h) => [...h, next])
    onChange?.(applyDecisions(segments, next))
  }
  const decide = (id: number, decision: InlineDiffDecision) => {
    commit({ ...decisions, [id]: decision })
    const after = pending.find((c) => c.id > id) ?? pending.find((c) => c.id !== id)
    if (after) requestAnimationFrame(() => refs.current.get(after.id)?.focus())
  }
  const decideAll = (decision: InlineDiffDecision) => commit(Object.fromEntries(changes.map((c) => [c.id, status(c.id) === "pending" ? decision : status(c.id)])))
  const undo = () => {
    if (history.length < 2) return
    const prev = history[history.length - 2]
    setHistory((h) => h.slice(0, -1))
    onChange?.(applyDecisions(segments, prev))
  }

  return (
    <div
      data-slot="inline-diff"
      role="group"
      aria-label={typeof title === "string" ? title : "Suggested edits"}
      onKeyDown={(event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
          event.preventDefault()
          undo()
          return
        }
        const id = (event.target as HTMLElement).dataset.changeId
        if (id === undefined || event.metaKey || event.ctrlKey || event.altKey) return
        const key = event.key.toLowerCase()
        if (key === "y" || key === "n") {
          event.preventDefault()
          decide(Number(id), key === "y" ? "accepted" : "rejected")
        }
      }}
      className={cn("@container flex w-full min-w-0 flex-col gap-3 rounded-lg bg-card p-4", stroke && "shadow-ring", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <p className="min-w-0 flex-1 truncate text-label font-medium text-foreground">{title}</p>
        <p aria-live="polite" className="shrink-0 text-caption font-medium text-muted-foreground tabular-nums">
          {pending.length ? `${pending.length} of ${changes.length} to review` : "All reviewed"}
        </p>
      </div>
      <p className="text-prose font-normal text-foreground">
        {segments.map((segment, index) => {
          if (segment.type === "same") return <React.Fragment key={index}>{segment.text}</React.Fragment>
          const state = status(segment.id)
          if (state !== "pending") return <React.Fragment key={index}>{state === "accepted" ? segment.added : segment.removed}</React.Fragment>
          const n = changes.indexOf(segment) + 1
          const label = segment.removed && segment.added ? `replace "${segment.removed.trim()}" with "${segment.added.trim()}"` : segment.added ? `add "${segment.added.trim()}"` : `remove "${segment.removed.trim()}"`
          const spaced = (edge: RegExp) => (edge.test(segment.removed) || edge.test(segment.added) ? " " : null)
          return (
            <React.Fragment key={index}>
              {spaced(/^\s/)}
              <span
                ref={(el) => {
                  if (el) refs.current.set(segment.id, el)
                  else refs.current.delete(segment.id)
                }}
                role="group"
                tabIndex={0}
                data-change-id={segment.id}
                aria-label={`Change ${n} of ${changes.length}: ${label}`}
                aria-keyshortcuts="Y N"
                className="group/change rounded-xs outline-none transition-shadow duration-[160ms] focus-visible:shadow-focus motion-reduce:transition-none"
              >
                {segment.removed && (
                  <del className="rounded-xs box-decoration-clone bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] px-0.5 text-muted-foreground decoration-destructive/70">
                    {segment.removed.trim()}
                  </del>
                )}
                {segment.removed && segment.added && " "}
                {segment.added && (
                  <ins className="rounded-xs box-decoration-clone bg-[color-mix(in_srgb,var(--pt-ok)_14%,var(--card))] px-0.5 no-underline">{segment.added.trim()}</ins>
                )}
                <span className="ms-0.5 inline-flex translate-y-0.5 gap-0.5 align-baseline">
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Accept"
                    onClick={() => decide(segment.id, "accepted")}
                    className="press relative grid size-5 place-items-center rounded-full bg-wash text-ok transition-[background-color,scale] duration-[160ms] hover:bg-wash-firm after:absolute after:-inset-1.5"
                  >
                    <CheckIcon aria-hidden className="size-3" strokeWidth={2.5} />
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Reject"
                    onClick={() => decide(segment.id, "rejected")}
                    className="press relative grid size-5 place-items-center rounded-full bg-wash text-destructive transition-[background-color,scale] duration-[160ms] hover:bg-wash-firm after:absolute after:-inset-1.5"
                  >
                    <XIcon aria-hidden className="size-3" strokeWidth={2.5} />
                  </button>
                </span>
              </span>
              {spaced(/\s$/)}
            </React.Fragment>
          )
        })}
      </p>
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
        <p className="me-auto hidden items-center gap-1 text-caption font-medium text-muted-foreground @md:flex">
          <Kbd>Tab</Kbd> next <Kbd>Y</Kbd> accept <Kbd>N</Kbd> reject
        </p>
        <Button variant="ghost" size="sm" onClick={undo} disabled={history.length < 2} aria-keyshortcuts="Meta+Z Control+Z">
          <Undo2Icon data-icon="inline-start" aria-hidden />
          Undo
        </Button>
        <Button variant="secondary" size="sm" onClick={() => decideAll("rejected")} disabled={!pending.length}>
          Reject all
        </Button>
        <Button size="sm" onClick={() => decideAll("accepted")} disabled={!pending.length}>
          Accept all
        </Button>
      </div>
    </div>
  )
}

export { InlineDiff, diffWords, applyDecisions }
export type { InlineDiffProps, InlineDiffSegment, InlineDiffDecision }
