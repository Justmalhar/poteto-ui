"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from "motion/react"
import { BotIcon, KeyRoundIcon, ShieldCheckIcon, ShieldXIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

type PermissionDecision = "once" | "hour" | "always" | "deny"

const RECORD: Record<PermissionDecision, string> = {
  once: "Allowed once",
  hour: "Allowed for 1 hour",
  always: "Always allowed",
  deny: "Denied",
}

type PermissionRequestProps = Omit<HTMLMotionProps<"div">, "children"> & {
  agent: string
  action: string
  reason: React.ReactNode
  scope: string[]
  icon?: React.ReactNode
  decision?: PermissionDecision | null
  defaultDecision?: PermissionDecision | null
  onDecide?: (decision: PermissionDecision) => void
  onRevoke?: () => void
  stroke?: boolean
}

function PermissionRequest({
  agent,
  action,
  reason,
  scope,
  icon = <BotIcon />,
  decision: decisionProp,
  defaultDecision = null,
  onDecide,
  onRevoke,
  stroke = true,
  className,
  ...props
}: PermissionRequestProps) {
  const reduce = useReducedMotion()
  const [inner, setInner] = React.useState<PermissionDecision | null>(defaultDecision)
  const decision = decisionProp !== undefined ? decisionProp : inner
  const fade = reduce ? { duration: 0 } : { duration: 0.22 }

  const decide = (next: PermissionDecision) => {
    setInner(next)
    onDecide?.(next)
  }
  const revoke = () => {
    setInner(null)
    onRevoke?.()
  }

  return (
    <motion.div
      layout
      transition={reduce ? { duration: 0 } : SNAPPY}
      data-slot="permission-request"
      data-decision={decision ?? "pending"}
      role="group"
      aria-label={`${agent} asks to ${action}`}
      className={cn("@container w-full min-w-0 overflow-hidden rounded-lg bg-card", stroke && "shadow-ring", className)}
      {...props}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {decision ? (
          <motion.div
            key="record"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="flex min-w-0 items-center gap-2.5 py-2 ps-4 pe-2"
          >
            {decision === "deny" ? (
              <ShieldXIcon aria-hidden className="size-4 shrink-0 text-destructive" />
            ) : (
              <ShieldCheckIcon aria-hidden className="size-4 shrink-0 text-ok" />
            )}
            <p aria-live="polite" className="min-w-0 flex-1 truncate text-ui font-medium text-foreground">
              {RECORD[decision]}
              <span className="text-muted-foreground">
                {": "}
                {agent} can{decision === "deny" ? "not" : ""} {action.charAt(0).toLowerCase() + action.slice(1)}
              </span>
            </p>
            <Button variant="ghost" size="sm" onClick={revoke} className="shrink-0">
              {decision === "deny" ? "Ask again" : "Revoke"}
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="request"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="flex min-w-0 flex-col gap-3 p-4"
          >
            <div className="flex min-w-0 items-start gap-3">
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-wash text-ink-3 [&_svg]:size-4">
                {icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-label font-medium text-foreground">
                  {agent} <span className="text-muted-foreground">wants to</span> {action.charAt(0).toLowerCase() + action.slice(1)}
                </p>
                <p className="mt-0.5 text-ui font-normal text-muted-foreground">{reason}</p>
              </div>
            </div>
            <div className="rounded-md bg-wash-faint p-3">
              <p className="text-caption font-medium text-muted-foreground">Scope</p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {scope.map((item) => (
                  <li key={item} className="inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-card px-2.5 shadow-ring">
                    <KeyRoundIcon aria-hidden className="size-3 shrink-0 text-ink-3" />
                    <span className="truncate font-mono text-caption text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-2 @md:flex @md:flex-wrap @md:justify-end">
              <Button variant="ghost" size="sm" onClick={() => decide("deny")} className="@md:me-auto">
                Deny
              </Button>
              <Button variant="secondary" size="sm" onClick={() => decide("once")}>
                Allow once
              </Button>
              <Button variant="secondary" size="sm" onClick={() => decide("hour")}>
                Allow for 1 hour
              </Button>
              <Button size="sm" onClick={() => decide("always")}>
                Always allow
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export { PermissionRequest }
export type { PermissionRequestProps, PermissionDecision }
