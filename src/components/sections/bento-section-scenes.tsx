"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { FileTextIcon, MailIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { AgentPlan, type AgentPlanStep } from "@/components/ai/agent-plan"
import { FileDiffView, type DiffLine } from "@/components/ai/code-diff"
import { Composer } from "@/components/ai/composer"
import { InlineCitation } from "@/components/ai/inline-citation"
import { Message } from "@/components/ai/message"
import { NumberTicker } from "@/components/ai/number-ticker"
import { Sources, type Source } from "@/components/ai/sources"
import { ToolApproval } from "@/components/ai/tool-approval"
import { ToolCall } from "@/components/ai/tool-call"
import { VoiceOrb, type VoiceOrbState } from "@/components/ai/voice-orb"
import { useScene } from "@/components/sections/use-scene"

const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

type SlabProps = React.ComponentProps<"div"> & {
  onReplay?: () => void
  /** False when the button undoes a choice, which stays useful without motion. */
  replays?: boolean
  replayClassName?: string
}

function Slab({ onReplay, replays = true, replayClassName, className, children, ...props }: SlabProps) {
  return (
    <div className={cn("relative flex h-full min-h-0 flex-col overflow-hidden rounded-lg bg-card p-4", className)} {...props}>
      {children}
      {onReplay && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Play again"
          onClick={onReplay}
          className={cn("absolute top-2 left-2 z-10 bg-card text-ink-3 opacity-0 transition-opacity group-hover/tile:opacity-100 hover:text-foreground focus-visible:opacity-100 pointer-coarse:opacity-100", replays && "motion-reduce:hidden", replayClassName)}
        >
          <RotateCcwIcon />
        </Button>
      )}
    </div>
  )
}

function Arrive({ show, className, children }: { show: boolean; className?: string; children: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div className={className} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={snappy}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const PLAN: [label: string, seconds: number][] = [
  ["Pull October revenue", 2.1],
  ["Compare it with the forecast", 1.4],
  ["Explain the three largest gaps", 5.8],
  ["Draw four charts", 3.2],
  ["Write the summary", 4.6],
]
const REVENUE = [
  { month: "Jun", actual: 3.9 },
  { month: "Jul", actual: 4.1 },
  { month: "Aug", actual: 4.0 },
  { month: "Sep", actual: 4.5 },
  { month: "Oct", actual: 4.82 },
]

// Slide one of the pack. Bars start at zero, so their heights compare honestly.
function RevenueSlide() {
  return (
    <div role="img" aria-label="Revenue by month, from $3.9M in June to $4.82M in October" className="flex h-32 items-end gap-2 rounded-md bg-wash px-3 pt-3 pb-2">
      {REVENUE.map(({ month, actual }, index) => (
        <span key={month} className="flex h-full flex-1 flex-col items-center gap-1.5 text-meta text-ink-3 tabular-nums">
          <span className="flex w-full flex-1 items-end">
            <span className={cn("relative w-full rounded-t-xs", index === REVENUE.length - 1 ? "bg-chart-1" : "bg-rule")} style={{ height: `${(actual / 6) * 100}%` }}>
              {index === REVENUE.length - 1 && <span className="absolute inset-x-0 bottom-full mb-1 text-center text-foreground">${actual}M</span>}
            </span>
          </span>
          {month}
        </span>
      ))}
    </div>
  )
}

const PLAN_HOLDS = [500, 700, 600, 900, 700, 800, 400]

function PlanScene() {
  const { ref, frame, done, replay } = useScene(PLAN_HOLDS)
  const steps: AgentPlanStep[] = PLAN.map(([label, elapsed], index) => {
    const status = frame > index + 1 ? "done" : frame === index + 1 ? "running" : "pending"
    return { label, status, elapsed: status === "done" ? elapsed : undefined }
  })
  return (
    <Slab ref={ref} onReplay={done ? replay : undefined} className="gap-4">
      <Message role="user" animate={false}>
        Build the October board pack.
      </Message>
      <AgentPlan title="Board pack" steps={steps} />
      <Arrive show={frame > PLAN.length} className="flex flex-col gap-4">
        <p className="text-prose font-normal text-pretty">
          Revenue closed at $4.82M, 3% over forecast. Renewals made up most of the gap. The pack has nine slides and links every figure to its query.
        </p>
        <div className="rounded-lg p-1.5 shadow-ring">
          <RevenueSlide />
          <div className="flex items-center gap-2.5 px-2.5 pt-2.5 pb-1.5">
            <FileTextIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
            <span className="min-w-0 truncate text-ui font-medium">October board pack.pdf</span>
            <span className="ms-auto shrink-0 text-caption text-muted-foreground">9 slides</span>
          </div>
        </div>
      </Arrive>
      <Composer placeholder="Ask for a change" className="mt-auto hidden @2xl:block" />
    </Slab>
  )
}

const DIFF: DiffLine[] = [
  { type: "context", text: 'import { stripe } from "./stripe"' },
  { type: "added", text: 'import { retry } from "../lib/retry"' },
  { type: "context", text: "" },
  { type: "context", text: "export async function charge(order: Order) {" },
  { type: "removed", text: "  return stripe.charges.create(order.payment)" },
  { type: "added", text: "  return retry(() => stripe.charges.create(order.payment), {" },
  { type: "added", text: "    attempts: 3," },
  { type: "added", text: "    idempotencyKey: order.id," },
  { type: "added", text: "  })" },
  { type: "context", text: "}" },
  { type: "context", text: "" },
  { type: "context", text: "export async function refund(chargeId: string) {" },
]
const DIFF_HOLDS = [700, 260, 260, 260, 260, 700, 1300]
const ADDED = DIFF.filter((line) => line.type === "added")

function DiffScene() {
  const { ref, frame, done, replay } = useScene(DIFF_HOLDS)
  const lines = DIFF.filter((line) => line.type !== "added" || ADDED.indexOf(line) < frame)
  const testing = frame > ADDED.length
  const passed = frame === DIFF_HOLDS.length
  return (
    <Slab ref={ref} onReplay={done ? replay : undefined} replayClassName="right-18 left-auto top-3" className="p-1.5">
      <FileDiffView diff={{ path: "billing/charge.ts", lines }}  collapsible={false} className="flex-1" />
      <div className="flex min-h-11 shrink-0 items-center gap-2.5 px-3 pt-1.5">
        <StatusIcon status={passed ? "done" : testing ? "running" : "queued"} />
        <span className="min-w-0 truncate text-ui font-medium">{passed ? "42 tests passed" : testing ? "Running 42 tests" : "Writing the fix"}</span>
        <span className="ms-auto shrink-0 truncate font-mono text-caption text-muted-foreground">fix/charge-retry</span>
      </div>
    </Slab>
  )
}

const SOURCES: Source[] = [
  { url: "https://handbook.northwind.example/contractors", title: "Contractor handbook", description: "Either side may end an engagement with 30 days of written notice." },
  { url: "https://legal.northwind.example/msa", title: "Master services agreement", description: "Clause 9.2. Engagements over one year add seven days of notice per full year." },
]
const CITE_HOLDS = [500, 900, 900]

function CitationScene() {
  const { ref, frame, done, replay } = useScene(CITE_HOLDS)
  return (
    <Slab ref={ref} onReplay={done ? replay : undefined} className="gap-4">
      <Message role="user" animate={false}>
        What notice do contractors get?
      </Message>
      <div className="text-prose font-normal text-pretty">
        <Arrive show={frame > 0}>
          <p>
            30 days, in writing. <InlineCitation index={1} source={SOURCES[0]} />
          </p>
        </Arrive>
        <Arrive show={frame > 1}>
          <p className="mt-2">
            After a year, add seven days for each full year worked. <InlineCitation index={2} source={SOURCES[1]} />
          </p>
        </Arrive>
      </div>
      <Arrive show={frame > 2}>
        <Sources sources={SOURCES} />
      </Arrive>
    </Slab>
  )
}

const SPEND = [
  { label: "Reading", cost: 1.14, color: "var(--chart-1)" },
  { label: "Writing", cost: 0.5, color: "var(--chart-2)" },
  { label: "Checking", cost: 0.2, color: "var(--chart-3)" },
]
const SPEND_HOLDS = [500, 900, 900]

function SpendScene() {
  const { ref, frame, done, replay } = useScene(SPEND_HOLDS)
  const spent = SPEND.map((part, index) => (index < frame ? part.cost : 0))
  return (
    <Slab ref={ref} onReplay={done ? replay : undefined} className="justify-center gap-6 p-5">
      <div className="flex flex-col gap-1">
        <span className="text-ui font-medium text-muted-foreground">This run</span>
        <NumberTicker value={spent.reduce((sum, cost) => sum + cost, 0)} format={{ style: "currency", currency: "USD" }} className="text-figure font-medium" />
        <span className="text-caption text-muted-foreground">of a $5.00 limit</span>
      </div>
      <div aria-hidden className="flex h-2.5 overflow-hidden rounded-full bg-track">
        <div className="flex gap-0.5 overflow-hidden rounded-full transition-[width] duration-[820ms] ease-fold motion-reduce:transition-none" style={{ width: `${(spent.reduce((sum, cost) => sum + cost, 0) / 5) * 100}%` }}>
          {SPEND.map((part, index) => (
            <span key={part.label} className="transition-[flex-grow] duration-[820ms] ease-fold motion-reduce:transition-none" style={{ flexGrow: spent[index], flexBasis: 0, background: part.color }} />
          ))}
        </div>
      </div>
      <dl className="flex flex-col gap-2 text-ui font-medium">
        {SPEND.map((part, index) => (
          <div key={part.label} className="flex items-center gap-2">
            <span aria-hidden className="size-2 rounded-dot" style={{ background: part.color }} />
            <dt className="text-ink-64">{part.label}</dt>
            <dd className="ms-auto tabular-nums">${spent[index].toFixed(2)}</dd>
          </div>
        ))}
      </dl>
    </Slab>
  )
}

// The reader presses these buttons, so this scene waits for them and never plays by itself.
function ApprovalScene() {
  const [run, setRun] = React.useState(0)
  const [answer, setAnswer] = React.useState<"sent" | "denied">()
  return (
    <Slab
      replays={false}
      onReplay={answer && (() => {
        setAnswer(undefined)
        setRun(run + 1)
      })}
      className="justify-center gap-4"
    >
      <Message role="user" animate={false}>
        Tell Halden Friday works.
      </Message>
      {answer === "sent" ? (
        // The pressed button is gone, so focus moves to what replaced it.
        <div ref={(result) => result?.focus({ preventScroll: true })} tabIndex={-1} className="flex animate-in flex-col gap-3 outline-none fade-in slide-in-from-bottom-2 duration-[260ms] ease-out-soft motion-reduce:slide-in-from-bottom-0">
          <ToolCall name="Send email" icon={<MailIcon />} description="ines@halden.example" status="done" duration={0.8} />
          <p className="px-1 text-prose font-normal">Sent. I will tell you when Ines replies.</p>
        </div>
      ) : (
        <ToolApproval
          key={run}
          name="Send email"
          icon={<MailIcon />}
          description="Outside your company"
          command={'send_email --to ines@halden.example --subject "Friday works"'}
          approveLabel="Send"
          onApprove={() => setAnswer("sent")}
          onDeny={() => setAnswer("denied")}
        />
      )}
    </Slab>
  )
}

const VOICE: { state: VoiceOrbState; caption: string }[] = [
  { state: "listening", caption: "Move my 2 pm" },
  { state: "listening", caption: "Move my 2 pm to tomorrow" },
  { state: "thinking", caption: "Checking three calendars" },
  { state: "speaking", caption: "Done. Everyone is free at ten." },
  { state: "idle", caption: "Done. Everyone is free at ten." },
]
const VOICE_HOLDS = [900, 1100, 1000, 1800]

function VoiceScene() {
  const { ref, frame, done, replay } = useScene(VOICE_HOLDS)
  const { state, caption } = VOICE[frame]
  return (
    <Slab ref={ref} onReplay={done ? replay : undefined} className="items-center justify-center gap-5">
      <VoiceOrb state={state} className="w-36" />
      <p className={cn("text-center text-title font-medium text-balance", (state === "listening" || state === "thinking") && "text-muted-foreground")}>{caption}</p>
    </Slab>
  )
}

export { PlanScene, DiffScene, CitationScene, SpendScene, ApprovalScene, VoiceScene, Slab as BentoSlab }
