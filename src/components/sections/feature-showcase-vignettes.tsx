"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BellIcon, MailIcon, PlusIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Message } from "@/components/ai/message"
import { Reasoning } from "@/components/ai/reasoning"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"
import { ToolApproval } from "@/components/ai/tool-approval"
import { ToolCall } from "@/components/ai/tool-call"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { StockCard, type StockQuote } from "@/components/generative/stock-card"

const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

// The stage well and white slab every vignette sits in, so they read as product, not illustration.
function Vignette({ children, onReplay, className }: { children: React.ReactNode; onReplay?: () => void; className?: string }) {
  return (
    <div className={cn("@container w-full rounded-[28px] bg-stage p-2 @md:p-5", className)}>
      <div className="relative flex min-h-[340px] flex-col justify-end gap-4 rounded-lg bg-card p-4 @md:p-5">
        {/* Top left, because the user bubble owns the right edge and covers the button once the thread fills the slab. */}
        {onReplay && (
          <Button variant="ghost" size="icon-sm" aria-label="Replay" onClick={onReplay} className="absolute top-2 left-2 text-ink-3 hover:text-foreground">
            <RotateCcwIcon />
          </Button>
        )}
        {children}
      </div>
    </div>
  )
}

const THOUGHT =
  "They want the cheapest plan that covers 40 seats with SSO. Team is per seat with SSO included; Business adds audit logs they did not ask for. 40 times 18 is 720 a month, so Team wins."
const ANSWER = "Team covers it: 40 seats with SSO comes to $720 a month, $1,600 less than Business."

function ReasoningRun({ onReplay }: { onReplay: () => void }) {
  const thought = useSimulatedStream(THOUGHT, { wordsPerTick: 2, interval: 60, startDelay: 500 })
  const reduce = useReducedMotion()
  return (
    <Vignette onReplay={onReplay}>
      <Message role="user" animate={false}>
        Which plan fits 40 seats with SSO?
      </Message>
      <Message role="assistant" animate={false}>
        <div className="flex flex-col gap-2">
          <Reasoning streaming={!thought.done} duration={thought.done ? 4 : undefined}>
            {thought.text || " "}
          </Reasoning>
          <AnimatePresence>
            {thought.done && (
              <motion.div initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={snappy}>
                <StreamingText text={ANSWER} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Message>
    </Vignette>
  )
}

function ReasoningVignette() {
  const [run, setRun] = React.useState(0)
  return <ReasoningRun key={run} onReplay={() => setRun((r) => r + 1)} />
}

function ApprovalRun({ onReplay }: { onReplay: () => void }) {
  const [phase, setPhase] = React.useState<"asking" | "sending" | "sent" | "denied">("asking")
  React.useEffect(() => {
    if (phase !== "sending") return
    const timer = setTimeout(() => setPhase("sent"), 1200)
    return () => clearTimeout(timer)
  }, [phase])
  return (
    <Vignette onReplay={phase === "asking" ? undefined : onReplay}>
      <Message role="user" animate={false}>
        Send the Q3 invoice to finance.
      </Message>
      <Message role="assistant" animate={false}>
        <div className="flex flex-col gap-3">
          <p>The invoice is ready. This sends an email outside your workspace, so I need your go ahead.</p>
          {phase === "sent" ? (
            <ToolCall name="Send email" icon={<MailIcon />} description="finance@northwind.co" status="done" duration={1.2} />
          ) : (
            <ToolApproval
              name="Send email"
              icon={<MailIcon />}
              description="finance@northwind.co"
              command={'send_email --to finance@northwind.co --subject "Q3 invoice" --attach invoice-q3.pdf'}
              approveLabel="Send"
              onApprove={() => setPhase("sending")}
              onDeny={() => setPhase("denied")}
            />
          )}
          {phase === "sent" && <StreamingText text="Sent. Finance has the invoice and a copy is in your Sent folder." />}
        </div>
      </Message>
    </Vignette>
  )
}

function ApprovalVignette() {
  const [run, setRun] = React.useState(0)
  return <ApprovalRun key={run} onReplay={() => setRun((r) => r + 1)} />
}

const QUOTE: StockQuote = {
  symbol: "NVDA",
  name: "NVIDIA Corporation",
  exchange: "NASDAQ",
  asOf: "Close Dec 18",
  price: 182.46,
  change: 4.31,
  changePercent: 2.42,
  series: [178.1, 178.9, 177.6, 179.4, 180.2, 179.8, 181.1, 180.6, 181.9, 182.8, 182.1, 182.46],
  stats: { open: 178.4, high: 183.12, low: 177.21, volume: 214_830_000, marketCap: 4_450_000_000_000, pe: 51.3 },
}

function StockVignette({ data = QUOTE }: { data?: StockQuote }) {
  return (
    <Vignette>
      <Message role="user" animate={false}>
        How did {data.symbol} close?
      </Message>
      <StockCard
        data={data}
        actions={
          <>
            <AnswerCardAction variant="default">
              <PlusIcon data-icon="inline-start" aria-hidden />
              Watchlist
            </AnswerCardAction>
            <AnswerCardAction>
              <BellIcon data-icon="inline-start" aria-hidden />
              Alert
            </AnswerCardAction>
          </>
        }
      />
    </Vignette>
  )
}

export { Vignette, ReasoningVignette, ApprovalVignette, StockVignette }
