"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CheckIcon, CircleCheckBigIcon, PencilIcon, SkipForwardIcon, Undo2Icon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Textarea } from "@/components/ui/textarea"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { ReviewQueuePreview } from "@/components/dashboard/review-queue-preview"

type ReviewPreview = { type: "message"; to: string; text: string } | { type: "diff"; file: string; lines: string[] }

type ReviewItem = {
  id: string
  title: string
  agent: string
  /** 0 to 100. The queue shows the riskiest item first. */
  risk: number
  reason?: string
  preview: ReviewPreview
}

type ReviewDecision = "approved" | "edited" | "rejected" | "skipped"

type ReviewRecord = { id: string; decision: ReviewDecision; edit?: string }

const DECISION_TEXT: Record<ReviewDecision, string> = { approved: "Approved", edited: "Edited and approved", rejected: "Rejected", skipped: "Skipped" }

function riskLevel(risk: number) {
  if (risk >= 70) return { label: "High risk", variant: "destructive" } as const
  if (risk >= 40) return { label: "Medium risk", variant: "warn" } as const
  return { label: "Low risk", variant: "secondary" } as const
}

function textOf(preview: ReviewPreview) {
  return preview.type === "message" ? preview.text : preview.lines.join("\n")
}

type ReviewQueueProps = Omit<DashboardPanelProps, "title" | "onKeyDown"> & {
  items: ReviewItem[]
  title?: React.ReactNode
  onDecision?: (item: ReviewItem, decision: ReviewDecision, edit?: string) => void
  onUndo?: (item: ReviewItem) => void
}

function ReviewQueue({ items, title = "Review queue", onDecision, onUndo, className, ...props }: ReviewQueueProps) {
  const reduce = useReducedMotion()
  const [records, setRecords] = React.useState<ReviewRecord[]>([])
  const [draft, setDraft] = React.useState<string | null>(null)
  const [said, setSaid] = React.useState("")

  const queue = [...items].sort((a, b) => b.risk - a.risk)
  const done = new Set(records.map((r) => r.id))
  const current = queue.find((i) => !done.has(i.id))
  const last = records.at(-1)
  const lastItem = last && items.find((i) => i.id === last.id)

  const root = React.useRef<HTMLElement>(null)
  const editor = React.useRef<HTMLTextAreaElement>(null)
  const editing = draft !== null
  React.useEffect(() => {
    const el = editor.current
    if (!editing || !el) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }, [editing])
  // The control that had focus is about to unmount, so hand focus back to the queue and the keys keep working.
  const keepFocus = () => {
    if (root.current?.contains(document.activeElement)) root.current.focus()
  }
  const cancelEdit = () => {
    keepFocus()
    setDraft(null)
  }

  const decide = (decision: ReviewDecision, edit?: string) => {
    if (!current) return
    keepFocus()
    setRecords((r) => [...r, { id: current.id, decision, edit }])
    setDraft(null)
    setSaid(`${DECISION_TEXT[decision]}: ${current.title}`)
    onDecision?.(current, decision, edit)
  }
  const undo = () => {
    if (!last || !lastItem) return
    keepFocus()
    setRecords((r) => r.slice(0, -1))
    setDraft(null)
    setSaid(`Undid ${DECISION_TEXT[last.decision].toLowerCase()}: ${lastItem.title}`)
    onUndo?.(lastItem)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) {
      if (draft !== null && e.key === "Enter") {
        e.preventDefault()
        decide("edited", draft)
      }
      return
    }
    if (draft !== null) {
      if (e.key === "Escape") {
        e.preventDefault()
        cancelEdit()
      }
      return
    }
    if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]")) return
    const actions: Record<string, () => void> = {
      a: () => decide("approved"),
      e: () => current && setDraft(textOf(current.preview)),
      r: () => decide("rejected"),
      s: () => decide("skipped"),
      u: undo,
    }
    const action = actions[e.key.toLowerCase()]
    if (!action) return
    e.preventDefault()
    action()
  }

  const motionProps = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.16 } }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, x: -24, transition: { duration: 0.16, ease: [0.55, 0, 0.75, 0.4] as const } },
        transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] as const },
      }

  const count = (d: ReviewDecision) => records.filter((r) => r.decision === d).length
  const risk = current && riskLevel(current.risk)

  return (
    <DashboardPanel
      title={title}
      description="Riskiest first"
      action={
        <span className="text-caption text-muted-foreground tabular-nums">
          {Math.min(records.length + 1, queue.length)} of {queue.length}
        </span>
      }
      ref={root}
      tabIndex={0}
      aria-keyshortcuts="A E R S U"
      onKeyDown={onKeyDown}
      className={cn("outline-none focus-visible:shadow-focus", className)}
      {...props}
    >
      <div
        role="progressbar"
        aria-label="Reviewed"
        aria-valuemin={0}
        aria-valuemax={queue.length}
        aria-valuenow={records.length}
        className="h-1 overflow-hidden rounded-full bg-track"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-[420ms] ease-out-soft motion-reduce:transition-none"
          style={{ width: `${(records.length / Math.max(queue.length, 1)) * 100}%` }}
        />
      </div>

      <div className="relative min-h-56">
        <AnimatePresence mode="popLayout" initial={false}>
          {current && risk ? (
            <motion.article key={current.id} {...motionProps} aria-label={current.title} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={risk.variant}>{risk.label}</Badge>
                  <span className="text-caption text-muted-foreground">{current.agent}</span>
                </div>
                <h3 className="text-title font-medium">{current.title}</h3>
                {current.reason && <p className="text-caption text-muted-foreground">{current.reason}</p>}
              </div>
              {draft === null ? (
                <ReviewQueuePreview preview={current.preview} />
              ) : (
                <Textarea
                  ref={editor}
                  aria-label={`Edit ${current.title}`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className={cn("min-h-28", current.preview.type === "diff" && "font-mono text-caption")}
                />
              )}
              {draft === null ? (
                <div className="flex flex-wrap items-center gap-1 @max-sm/panel:*:px-2 @sm/panel:gap-1.5">
                  <Button size="sm" onClick={() => decide("approved")}>
                    <CheckIcon data-icon="inline-start" className="hidden @sm/panel:block" />
                    Approve
                    <Kbd className="-mr-1 bg-primary-foreground/15 text-primary-foreground">A</Kbd>
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setDraft(textOf(current.preview))}>
                    <PencilIcon data-icon="inline-start" className="hidden @sm/panel:block" />
                    Edit
                    <Kbd className="-mr-1 bg-card">E</Kbd>
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => decide("rejected")}>
                    <XIcon data-icon="inline-start" className="hidden @sm/panel:block" />
                    Reject
                    <Kbd className="-mr-1 bg-card">R</Kbd>
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => decide("skipped")}>
                    <SkipForwardIcon data-icon="inline-start" className="hidden @sm/panel:block" />
                    Skip
                    <Kbd className="-mr-1">S</Kbd>
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button size="sm" onClick={() => decide("edited", draft)}>
                    Save and approve
                  </Button>
                  <Button size="sm" variant="ghost" onClick={cancelEdit}>
                    Cancel
                  </Button>
                  <span className="text-caption text-muted-foreground">Cmd or Ctrl and Enter saves, Esc cancels</span>
                </div>
              )}
            </motion.article>
          ) : (
            <motion.div key="finished" {...motionProps} className="flex flex-col items-center gap-3 py-8 text-center">
              <CircleCheckBigIcon aria-hidden className="size-8 text-ok" />
              <div>
                <h3 className="text-title font-medium">Queue cleared</h3>
                <p className="mt-1 text-caption text-muted-foreground">
                  {count("approved") + count("edited")} approved, {count("rejected")} rejected, {count("skipped")} skipped
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  keepFocus()
                  setRecords([])
                  setSaid("")
                }}
              >
                Review again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex min-h-7 items-center justify-between gap-2 text-caption text-muted-foreground">
        <p aria-live="polite" className="min-w-0 truncate">
          {said || (current && "Focus the queue and press a key to decide")}
        </p>
        {last && (
          <Button size="xs" variant="ghost" onClick={undo} className="shrink-0">
            <Undo2Icon data-icon="inline-start" />
            Undo
            <Kbd className="-mr-1">U</Kbd>
          </Button>
        )}
      </div>
    </DashboardPanel>
  )
}

export { ReviewQueue }
export type { ReviewDecision, ReviewItem, ReviewPreview, ReviewQueueProps, ReviewRecord }
