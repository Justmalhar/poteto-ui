"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CheckIcon, ChevronDownIcon, ExternalLinkIcon, RotateCcwIcon, XIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { InboxAction, InboxItem, InboxStatus } from "@/components/dashboard/agent-inbox"
import { cn } from "@/lib/utils"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

const STATUS: Record<InboxStatus, { label: string; variant: "warn" | "wash" | "destructive" | "ok" }> = {
  review: { label: "Needs review", variant: "warn" },
  running: { label: "Running", variant: "wash" },
  failed: { label: "Failed", variant: "destructive" },
  done: { label: "Done", variant: "ok" },
}

const ACTIONS: Record<InboxStatus, InboxAction[]> = {
  review: ["approve", "reject", "open"],
  running: ["open"],
  failed: ["retry", "reject", "open"],
  done: ["retry", "open"],
}

function InboxStatusTag({ status }: { status: InboxStatus }) {
  const s = STATUS[status]
  return (
    <Badge variant={s.variant}>
      {status === "running" && <Spinner aria-hidden role="presentation" className="size-3 text-ink-3" />}
      {s.label}
    </Badge>
  )
}

function AgentInboxRow({
  item,
  open,
  onToggle,
  onAction,
}: {
  item: InboxItem
  open: boolean
  onToggle: () => void
  onAction: (action: InboxAction) => void
}) {
  const reduce = useReducedMotion()
  const panelId = React.useId()
  return (
    <div className={cn("rounded-md transition-colors duration-[160ms]", open && "bg-wash-faint")}>
      <button
        type="button"
        data-inbox-row={item.id}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="group/row flex w-full min-w-0 items-center gap-3 rounded-md px-3 py-2.5 text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]"
      >
        <div className="min-w-0 flex-1">
          <span className="block truncate text-label font-medium">{item.title}</span>
          <div className="mt-0.5 flex min-w-0 items-center gap-2 text-caption text-muted-foreground">
            <span className="truncate font-mono">{item.agent}</span>
            <span className="shrink-0 tabular-nums">{item.time === "now" ? "Just now" : `${item.time} ago`}</span>
            <span className="ml-auto flex shrink-0 @sm/inbox:hidden">
              <InboxStatusTag status={item.status} />
            </span>
          </div>
        </div>
        <span className="hidden shrink-0 @sm/inbox:flex">
          <InboxStatusTag status={item.status} />
        </span>
        <ChevronDownIcon
          aria-hidden
          className={cn("size-4 shrink-0 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft motion-reduce:transition-none", open && "rotate-180")}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0, transition: { duration: reduce ? 0 : 0.16 } }}
            transition={reduce ? { duration: 0 } : SNAPPY}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-3 px-3 pt-1 pb-3">
              <p className="text-ui font-normal text-foreground">{item.summary}</p>
              {(item.detail || item.outcome) && (
                <p className="text-caption text-muted-foreground">{item.outcome ? `${item.outcome}. ${item.detail ?? ""}` : item.detail}</p>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                {ACTIONS[item.status].map((a) => (
                  <ActionButton key={a} action={a} status={item.status} onClick={() => onAction(a)} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ActionButton({ action, status, onClick }: { action: InboxAction; status: InboxStatus; onClick: () => void }) {
  switch (action) {
    case "approve":
      return (
        <Button size="sm" onClick={onClick}>
          <CheckIcon data-icon="inline-start" />
          Approve
        </Button>
      )
    case "reject":
      return (
        <Button size="sm" variant="secondary" className="bg-wash-firm hover:bg-wash-on" onClick={onClick}>
          <XIcon data-icon="inline-start" />
          {status === "failed" ? "Dismiss" : "Reject"}
        </Button>
      )
    case "retry":
      return (
        <Button size="sm" variant={status === "failed" ? "default" : "secondary"} className={cn(status !== "failed" && "bg-wash-firm hover:bg-wash-on")} onClick={onClick}>
          <RotateCcwIcon data-icon="inline-start" />
          {status === "done" ? "Run again" : "Retry"}
        </Button>
      )
    case "open":
      return (
        <Button size="sm" variant="ghost" onClick={onClick}>
          <ExternalLinkIcon data-icon="inline-start" />
          Open
        </Button>
      )
  }
}

export { AgentInboxRow, InboxStatusTag }
