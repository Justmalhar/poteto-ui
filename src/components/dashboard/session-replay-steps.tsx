"use client"

import * as React from "react"
import { ArrowDownIcon, CoinsIcon, HandIcon, LockIcon, MessageCircleIcon, MousePointer2Icon, SparklesIcon, WrenchIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { nameOf } from "@/components/dashboard/session-replay-timeline"
import { costJumps, formatClock, formatCost, formatSpan, type SessionStep, type SessionStepKind } from "@/components/dashboard/session-replay-time"

const KIND: Record<SessionStepKind, { icon: React.ComponentType<{ className?: string }>; word: string }> = {
  message: { icon: MessageCircleIcon, word: "Message" },
  model: { icon: SparklesIcon, word: "Model turn" },
  tool: { icon: WrenchIcon, word: "Tool call" },
  screen: { icon: MousePointer2Icon, word: "On screen" },
  approval: { icon: HandIcon, word: "Approval" },
}

function StepIcon({ step, className }: { step: SessionStep; className?: string }) {
  if (step.status === "failed") return <StatusIcon status="failed" className={cn("size-3.5", className)} />
  const Icon = step.private ? LockIcon : KIND[step.kind].icon
  return <Icon className={cn("size-3.5 shrink-0 text-ink-3", className)} />
}

type SessionStepListProps = {
  steps: SessionStep[]
  activeId?: string
  onSelect: (step: SessionStep) => void
  className?: string
}

// Memoized, because the playhead moves on every frame and the list only changes with the step.
const SessionStepList = React.memo(function SessionStepList({ steps, activeId, onSelect, className }: SessionStepListProps) {
  const list = React.useRef<HTMLOListElement>(null)
  const placed = React.useRef(false)
  const [following, setFollowing] = React.useState(true)
  const jumps = costJumps(steps)

  React.useEffect(() => {
    const el = list.current
    const row = el?.querySelector<HTMLElement>("[aria-current]")
    if (!el || !row || !following) return
    const still = !placed.current || matchMedia("(prefers-reduced-motion: reduce)").matches
    placed.current = true
    // Scrolls the list alone. scrollIntoView would also move the page.
    el.scrollTo({ top: row.offsetTop - el.clientHeight / 2 + row.offsetHeight / 2, behavior: still ? "instant" : "smooth" })
  }, [activeId, following])

  const release = () => setFollowing(false)
  return (
    <div className={cn("relative flex min-h-0 min-w-0 flex-col", className)}>
      <ol
        ref={list}
        aria-label="Steps"
        onWheel={release}
        onTouchMove={release}
        className="relative -m-1 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1"
      >
        {steps.map((step) => {
          const active = step.id === activeId
          return (
            <li key={step.id}>
              <button
                type="button"
                aria-current={active || undefined}
                onClick={() => {
                  setFollowing(true)
                  onSelect(step)
                }}
                className="grid min-h-9 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 rounded-sm px-2.5 text-start text-ui font-medium outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus aria-current:bg-wash-on pointer-coarse:min-h-11 motion-reduce:transition-none"
              >
                <span aria-hidden className="grid size-4 place-items-center">
                  <StepIcon step={step} className={active && step.status !== "failed" ? "text-foreground" : undefined} />
                </span>
                <span className="flex min-w-0 items-center gap-2">
                  <span className={cn("truncate", step.private && "text-muted-foreground")}>{nameOf(step)}</span>
                  {step.status === "failed" && <span className="shrink-0 text-meta text-destructive-ink">Failed</span>}
                  {step.kind === "approval" && step.duration > 0 && <span className="shrink-0 text-meta text-ink-3 tabular-nums">{formatSpan(step.duration)}</span>}
                  {jumps.has(step.id) && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-meta text-ink-3 tabular-nums">
                      <CoinsIcon aria-hidden className="size-3" />
                      {formatCost(step.cost!)}
                    </span>
                  )}
                </span>
                <span className="text-caption text-ink-3 tabular-nums">{formatClock(step.start)}</span>
              </button>
            </li>
          )
        })}
      </ol>
      {!following && (
        <Button size="sm" onClick={() => setFollowing(true)} className="absolute bottom-2 left-1/2 -translate-x-1/2">
          <ArrowDownIcon aria-hidden data-icon="inline-start" />
          Follow playback
        </Button>
      )}
    </div>
  )
})

const CODE = "rounded-sm bg-wash px-3 py-2 font-mono text-caption font-normal whitespace-pre-wrap wrap-anywhere"

/** The words said so far, so a turn reads in at the speed it was written. */
function spoken(text: string, share: number) {
  const words = text.split(" ")
  return words.slice(0, Math.ceil(words.length * Math.min(1, share * 1.1))).join(" ")
}

/** Steps follow each other without a gap, so while playing the answer takes the last part of its own step. */
const ANSWER_AT = 0.6

/** The step at the playhead. While playing, words read in and a wait counts up. Paused, the whole step is there to read. */
function SessionNow({ step, time, playing, className }: { step: SessionStep; time: number; playing: boolean; className?: string }) {
  const into = Math.max(0, time - step.start)
  const share = playing && step.duration > 0 ? Math.min(1, into / step.duration) : 1
  const over = step.status !== "running" && share >= (step.kind === "approval" ? 0.95 : ANSWER_AT)
  const meta = [step.tokens ? `${step.tokens.toLocaleString("en-US")} tokens` : null, step.cost ? formatCost(step.cost) : null].filter(Boolean).join(", ")
  return (
    <div role="group" aria-label="Current step" className={cn("flex min-w-0 flex-col gap-2 rounded-md p-3.5 shadow-ring", className)}>
      <div className="flex min-w-0 items-center gap-2 text-caption font-medium text-muted-foreground">
        <span aria-hidden className="contents">
          <StepIcon step={step} />
        </span>
        <span className="min-w-0 flex-1 truncate">{step.private ? "Private step" : step.kind === "message" && step.person ? step.person : KIND[step.kind].word}</span>
        {meta && <span className="shrink-0 tabular-nums">{meta}</span>}
      </div>
      {/* The key puts a new step back at its first line. */}
      <div key={step.id} tabIndex={0} role="region" aria-label="Step content" className="-m-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto rounded-xs p-1 outline-none focus-visible:shadow-focus">
        {step.private ? (
          <p className="text-ui font-normal text-pretty text-muted-foreground">This step holds private data, so its content is hidden. Its time and cost still count.</p>
        ) : (
          <>
            {step.kind !== "message" && <p className="text-label font-medium text-pretty">{step.label}</p>}
            {step.text && <p className="text-ui/5 font-normal text-pretty">{step.kind === "model" || (step.kind === "message" && !step.person) ? spoken(step.text, share) : step.text}</p>}
            {step.input && <pre className={CODE}>{step.input}</pre>}
            {over ? (
              step.error ? (
                <p className="flex gap-2 rounded-sm bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] px-3 py-2 text-caption font-medium wrap-anywhere">
                  <StatusIcon status="failed" className="mt-px size-3.5" />
                  {step.error}
                </p>
              ) : (
                step.output && <pre className={cn(CODE, step.kind === "approval" && "font-sans text-ui")}>{step.output}</pre>
              )
            ) : step.kind === "approval" ? (
              <p className="flex items-center gap-2 text-caption font-medium text-muted-foreground tabular-nums">
                <StatusIcon aria-hidden status="waiting" className="size-3.5" />
                Waiting for {step.person ?? "a person"}, {formatSpan(into)}
              </p>
            ) : (
              step.kind === "tool" && (
                <p className="flex items-center gap-2 text-caption font-medium text-muted-foreground tabular-nums">
                  <StatusIcon aria-hidden status="running" progress={step.status === "running" ? undefined : share * 100} className="size-3.5 [&_circle]:transition-none" />
                  Running, {into.toFixed(1)}s
                </p>
              )
            )}
          </>
        )}
      </div>
    </div>
  )
}

export { SessionNow, SessionStepList }
