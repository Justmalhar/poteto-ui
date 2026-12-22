"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BookOpenIcon, CreditCardIcon, InboxIcon, Undo2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { AgentPlan, type AgentPlanStep } from "@/components/ai/agent-plan"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { ToolApproval } from "@/components/ai/tool-approval"
import { ToolCall } from "@/components/ai/tool-call"

const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

type SceneOptions = {
  /** Shows only what this step adds, for the stacked layout where every step has its own picture. */
  solo?: boolean
  /** Moves the section to another step, so a press inside the scene can carry the story on. */
  goTo?: (step: number) => void
}

const TOOLS = [
  { icon: InboxIcon, name: "Help desk", access: "Read tickets, write drafts" },
  { icon: BookOpenIcon, name: "Refund policy", access: "Read only" },
  { icon: CreditCardIcon, name: "Payments", access: "Refund, after a yes" },
]

const HEAD: { status: Status; label: string }[] = [
  { status: "queued", label: "Ready" },
  { status: "running", label: "Working" },
  { status: "waiting", label: "Waiting on you" },
  { status: "done", label: "Done in 41s" },
]

const WORK: [label: string, seconds: number][] = [
  ["Read ticket 4417", 1.2],
  ["Check the refund policy", 2.4],
  ["Refund the order", 0.9],
  ["Reply to Marta", 1.6],
]

const REQUEST = "Refund order 4417. It arrived broken."

const plan = (step: number): AgentPlanStep[] =>
  WORK.map(([label, elapsed], index) => {
    const status = step >= 3 || index < step ? "done" : index === step ? "running" : "pending"
    return { label, status, elapsed: status === "done" ? elapsed : undefined }
  })

function Part({ className, children }: { className?: string; children: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      layout={reduce ? false : "position"}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={snappy}
    >
      {children}
    </motion.div>
  )
}

function Tools({ open }: { open: boolean }) {
  const reduce = useReducedMotion()
  return (
    <motion.ul layout={!reduce} transition={snappy} className={cn("flex", open ? "flex-col gap-1" : "flex-wrap gap-1.5")}>
      {TOOLS.map(({ icon: Icon, name, access }) => (
        <motion.li
          key={name}
          layout={!reduce}
          transition={snappy}
          style={{ borderRadius: open ? 14 : 16 }}
          className={cn("flex items-center", open ? "gap-3 p-2" : "h-8 gap-1.5 bg-wash px-3")}
        >
          <motion.span layout={!reduce && "position"} transition={snappy} aria-hidden className={cn("grid place-items-center", open && "size-9 rounded-sm bg-wash")}>
            <Icon className={open ? "size-[18px]" : "size-3.5 text-ink-3"} />
          </motion.span>
          <motion.span layout={!reduce && "position"} transition={snappy} className="flex min-w-0 flex-col gap-0.5">
            <span className="text-ui font-medium whitespace-nowrap">{name}</span>
            {open && <span className="text-caption text-muted-foreground">{access}</span>}
          </motion.span>
          {open && <StatusIcon status="done" className="ms-auto" />}
        </motion.li>
      ))}
    </motion.ul>
  )
}

function RefundScene({ step, solo = false, goTo }: SceneOptions & { step: number }) {
  const [approved, setApproved] = React.useState(false)
  const pressed = React.useRef(false)
  const settled = step === 3 || approved
  const head = approved ? HEAD[3] : HEAD[step]
  const shows = (from: number) => (solo ? step === from : step >= from)
  return (
    <div className={cn("flex flex-col gap-4 overflow-hidden rounded-lg bg-card p-4 @md:p-5", !solo && "min-h-[620px]")}>
      <div className="flex items-center gap-2 text-ui font-medium">
        <span className="me-auto text-label">Support agent</span>
        <StatusIcon status={head.status} aria-hidden />
        <span className="text-ink-64">{head.label}</span>
      </div>
      {(!solo || step === 0) && <Tools open={step === 0} />}
      <AnimatePresence initial={false} mode="popLayout">
        {!solo && step === 0 && (
          <Part key="compose" className="mt-auto">
            <div className="flex flex-col gap-24">
              <p className="text-center text-heading font-medium">What needs doing?</p>
              <Composer value={REQUEST} onSubmit={() => goTo?.(1)} />
            </div>
          </Part>
        )}
        {shows(1) && (
          <Part key="ask">
            <div className="flex flex-col gap-4">
              <Message role="user" animate={false}>
                {REQUEST}
              </Message>
              <AgentPlan title="Refund order 4417" steps={plan(step)} />
            </div>
          </Part>
        )}
        {step === 2 && !settled && (
          <Part key="approve">
            <ToolApproval
              name="Refund payment"
              icon={<Undo2Icon />}
              description="$84.00 to Marta Oliveira"
              command="refund --order 4417 --amount 84.00 --reason damaged"
              approveLabel="Refund"
              denyLabel="Skip"
              onApprove={() => {
                pressed.current = true
                if (goTo) goTo(3)
                else setApproved(true)
              }}
            />
          </Part>
        )}
        {settled && (
          <Part key="result">
            <div
              tabIndex={-1}
              // Only a press moves focus here. The scene also gets here by playing, and that must not pull the page.
              ref={(result) => {
                if (result && pressed.current) result.focus({ preventScroll: true })
                pressed.current = false
              }}
              className="flex flex-col gap-4 outline-none"
            >
              <ToolCall name="Refund payment" icon={<Undo2Icon />} description="$84.00, approved by Dana" status="done" duration={0.9} />
              <p className="px-1 text-prose font-normal text-pretty">Marta has her $84.00 back and a reply with the return label. The approval and both messages are in the log.</p>
            </div>
          </Part>
        )}
      </AnimatePresence>
    </div>
  )
}

export { RefundScene }
export type { SceneOptions }
