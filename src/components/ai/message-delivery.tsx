"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"

type MessageDeliveryState = "sending" | "waiting" | "sent" | "failed"

const STATES = {
  sending: { icon: "running", text: "Sending" },
  waiting: { icon: "queued", text: "Sends when you are back online" },
  sent: { icon: "done", text: "Sent" },
  failed: { icon: "failed", text: "Not sent" },
} as const

type MessageDeliveryProps = Omit<React.ComponentProps<"div">, "children"> & {
  state: MessageDeliveryState
  /** Why it was not sent, as a short sentence. */
  reason?: string
  onRetry?: () => void
}

/** Goes in the footer of the person's own Message. Keep it on the newest one only. */
function MessageDelivery({ state, reason, onRetry, className, ...props }: MessageDeliveryProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const { icon, text } = STATES[state]
  return (
    <div
      ref={root}
      tabIndex={-1}
      data-slot="message-delivery"
      data-state={state}
      className={cn("flex min-h-6 max-w-full min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-1 rounded-xs outline-none", className)}
      {...props}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <StatusIcon aria-hidden status={icon} className="size-3.5" />
        <span role="status" className="min-w-0">
          <span className={cn(state === "failed" && "text-foreground")}>{text}</span>
          {state === "failed" && reason && `. ${reason}`}
        </span>
      </span>
      {state === "failed" && onRetry && (
        <Button
          type="button"
          variant="secondary"
          size="xs"
          onClick={() => {
            // The button leaves as soon as it works, so the row keeps the place in the tab order.
            root.current?.focus({ preventScroll: true })
            onRetry()
          }}
        >
          Try again
        </Button>
      )}
    </div>
  )
}

export { MessageDelivery }
export type { MessageDeliveryProps, MessageDeliveryState }
