"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { Textarea } from "@/components/ui/textarea"
import { Toggle } from "@/components/ui/toggle"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const REASONS = ["Not correct", "Missed the point", "Too long", "Out of date"]

type MessageFeedbackDetail = { reasons: string[]; note: string }

type MessageFeedbackProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Open it from onFeedback of MessageActions, when the vote is "dislike". */
  open: boolean
  onOpenChange: (open: boolean) => void
  onSend: (detail: MessageFeedbackDetail) => void
  reasons?: string[]
  /** Set it from your request. */
  status?: "idle" | "sending" | "sent" | "failed"
}

function MessageFeedback({ open, onOpenChange, onSend, reasons = REASONS, status = "idle", className, ...props }: MessageFeedbackProps) {
  const reduce = useReducedMotion()
  const titleId = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const [picked, setPicked] = React.useState<string[]>([])
  const [note, setNote] = React.useState("")
  const sent = status === "sent"
  const ready = picked.length > 0 || note.trim().length > 0

  // The card or its button is about to leave, so the empty wrapper keeps the place in the tab order.
  const hold = () => root.current?.focus({ preventScroll: true })
  const close = () => {
    hold()
    onOpenChange(false)
  }

  return (
    <div
      ref={root}
      tabIndex={-1}
      data-slot="message-feedback"
      className={cn("w-full min-w-0 outline-none", className)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open || event.nativeEvent.isComposing) return
        event.stopPropagation()
        close()
      }}
      {...props}
    >
      <p role="status" className="sr-only">
        {!open ? "" : sent ? "Feedback sent" : status === "failed" ? "Feedback was not sent" : status === "sending" ? "" : "You can say what went wrong. This is optional."}
      </p>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="card"
            // The clip leaves room for the ring and the focus rings inside.
            className="-mx-1 overflow-clip px-1"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={reduce ? { opacity: { duration: 0.16 }, height: { duration: 0 } } : SNAPPY}
          >
            <div className="pt-2 pb-1">
              <div role="group" aria-labelledby={titleId} className="flex max-w-md flex-col gap-3 rounded-lg bg-card p-3 text-foreground shadow-ring">
                <div className="flex min-h-7 items-center gap-2 pl-1">
                  {sent && <StatusIcon aria-hidden status="done" />}
                  <p id={titleId} className="flex min-w-0 flex-1 flex-wrap gap-x-1.5 text-ui font-medium">
                    {sent ? "Thanks, your feedback was sent" : "What went wrong?"}
                    {!sent && <span className="text-muted-foreground">Optional</span>}
                  </p>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Close feedback" onClick={close} className="text-ink-3 hover:text-foreground">
                    <XIcon aria-hidden />
                  </Button>
                </div>
                {!sent && (
                  <form
                    className="flex flex-col gap-3"
                    onSubmit={(event) => {
                      event.preventDefault()
                      if (!ready || status === "sending") return
                      hold()
                      onSend({ reasons: picked, note: note.trim() })
                    }}
                  >
                    <div role="group" aria-label="Reasons" className="flex flex-wrap gap-1.5">
                      {reasons.map((reason) => (
                        <Toggle
                          key={reason}
                          variant="outline"
                          pressed={picked.includes(reason)}
                          onPressedChange={(on) => setPicked((now) => (on ? [...now, reason] : now.filter((item) => item !== reason)))}
                        >
                          {reason}
                        </Toggle>
                      ))}
                    </div>
                    <Textarea aria-label="Note" placeholder="Add a note" value={note} onChange={(event) => setNote(event.target.value)} className="max-h-40 min-h-14 resize-none" />
                    <div className="flex items-center justify-end gap-3">
                      {status === "failed" && <span className="min-w-0 flex-1 pl-1 text-ui font-medium text-destructive-ink">Not sent. Your note is still here.</span>}
                      <Button type="submit" size="sm" disabled={!ready} loading={status === "sending"}>
                        {status === "failed" ? "Try again" : "Send"}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export { MessageFeedback }
export type { MessageFeedbackProps, MessageFeedbackDetail }
