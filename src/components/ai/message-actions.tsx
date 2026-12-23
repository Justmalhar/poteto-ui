"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CheckIcon, CopyIcon, RefreshCwIcon, ThumbsDownIcon, ThumbsUpIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type Feedback = "like" | "dislike" | null

const BOUNCY = { type: "spring", stiffness: 500, damping: 18, mass: 0.6 } as const
const SPOKES = 6

function useCopy(duration = 1600) {
  const [result, setResult] = React.useState<"idle" | "copied" | "failed">("idle")
  React.useEffect(() => {
    if (result === "idle") return
    const timer = setTimeout(() => setResult("idle"), duration)
    return () => clearTimeout(timer)
  }, [result, duration])
  // navigator.clipboard is undefined on insecure origins, so the call itself can throw; run it inside the promise.
  const copy = (value: string) =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(value))
      .then(
        () => setResult("copied"),
        () => setResult("failed")
      )
  return { copied: result === "copied", failed: result === "failed", copy }
}

function Burst() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
      <motion.span
        className="absolute size-5 rounded-full shadow-[inset_0_0_0_2px_currentColor]"
        initial={{ scale: 0.2, opacity: 0.6 }}
        animate={{ scale: 1.5, opacity: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      />
      {Array.from({ length: SPOKES }, (_, i) => {
        const angle = (i / SPOKES) * Math.PI * 2 - Math.PI / 2
        return (
          <motion.span
            key={i}
            className="absolute size-[3px] rounded-full bg-current"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * 15, y: Math.sin(angle) * 15, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1], delay: 0.04 }}
          />
        )
      })}
    </span>
  )
}

const actionClass =
  "relative rounded-full text-ink-3 hover:text-foreground after:absolute after:-inset-x-0.5 after:-inset-y-2 aria-pressed:text-foreground"

type MessageActionsProps = React.ComponentProps<"div"> & {
  content?: string
  onRegenerate?: () => void
  defaultFeedback?: Feedback
  onFeedback?: (feedback: Feedback) => void
  reveal?: "hover" | "always"
}

function MessageActions({
  content,
  onRegenerate,
  defaultFeedback = null,
  onFeedback,
  reveal = "hover",
  className,
  children,
  ...props
}: MessageActionsProps) {
  const reduce = useReducedMotion()
  const { copied, failed, copy } = useCopy()
  const [feedback, setFeedback] = React.useState<Feedback>(defaultFeedback)
  const [beat, setBeat] = React.useState(0)

  const vote = (next: Exclude<Feedback, null>) => {
    const value = feedback === next ? null : next
    setFeedback(value)
    if (value === "like") setBeat((b) => b + 1)
    onFeedback?.(value)
  }

  return (
    <div
      role="toolbar"
      aria-label="Message actions"
      data-slot="message-actions"
      data-reveal={reveal}
      className={cn(
        "flex items-center gap-0.5 first:-ms-1.5 transition-opacity duration-[160ms] ease-[ease]",
        reveal === "hover" &&
          "opacity-0 group-hover/message:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 has-aria-pressed:opacity-100 has-[[data-regenerate-menu][aria-expanded=true]]:opacity-100",
        className
      )}
      {...props}
    >
      {content !== undefined && (
        <Button variant="ghost" size="icon-sm" className={actionClass} aria-label="Copy" onClick={() => copy(content)}>
          <span className="grid *:col-start-1 *:row-start-1 *:transition-[opacity,scale] *:duration-[160ms] *:ease-out-soft motion-reduce:*:transition-none">
            <CopyIcon aria-hidden className={cn((copied || failed) && "scale-50 opacity-0")} />
            <CheckIcon aria-hidden className={cn("text-ok", !copied && "scale-50 opacity-0")} />
            <XIcon aria-hidden className={cn("text-destructive", !failed && "scale-50 opacity-0")} />
          </span>
        </Button>
      )}
      {onRegenerate && (
        <Button variant="ghost" size="icon-sm" className={actionClass} aria-label="Regenerate" onClick={onRegenerate}>
          <RefreshCwIcon aria-hidden />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        className={actionClass}
        aria-label="Good response"
        aria-pressed={feedback === "like"}
        onClick={() => vote("like")}
      >
        <motion.span
          key={feedback === "like" ? `on${beat}` : "off"}
          className="grid"
          initial={beat > 0 && feedback === "like" && !reduce ? { scale: 0.4 } : false}
          animate={{ scale: 1 }}
          transition={BOUNCY}
        >
          <ThumbsUpIcon aria-hidden fill={feedback === "like" ? "currentColor" : "none"} />
        </motion.span>
        <AnimatePresence>{beat > 0 && feedback === "like" && !reduce && <Burst key={beat} />}</AnimatePresence>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className={actionClass}
        aria-label="Bad response"
        aria-pressed={feedback === "dislike"}
        onClick={() => vote("dislike")}
      >
        <ThumbsDownIcon aria-hidden fill={feedback === "dislike" ? "currentColor" : "none"} />
      </Button>
      {children}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : failed ? "Copy failed" : ""}
      </span>
    </div>
  )
}

export { MessageActions, useCopy }
export type { MessageActionsProps, Feedback }
