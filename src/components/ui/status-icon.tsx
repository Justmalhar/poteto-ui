import { HandIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const STATUS_LABELS = {
  queued: "Queued",
  running: "Running",
  waiting: "Waiting on you",
  done: "Done",
  warning: "Done with warnings",
  failed: "Failed",
  cancelled: "Cancelled",
  skipped: "Skipped",
} as const

type Status = keyof typeof STATUS_LABELS

const TONE: Record<Status, string> = {
  queued: "text-ink-3",
  running: "text-foreground",
  waiting: "text-warn",
  done: "text-ok",
  warning: "text-warn",
  failed: "text-destructive",
  cancelled: "text-ink-3",
  skipped: "text-ink-3",
}

const FADE = "origin-center transition-[opacity,scale] duration-[220ms] ease-out-soft motion-reduce:transition-opacity"
const HIDDEN = "scale-75 opacity-0 motion-reduce:scale-100"

function Stroke({ d, on }: { d: string; on: boolean }) {
  return (
    <path
      d={d}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={on ? 0 : 1}
      className={cn(
        "transition-[stroke-dashoffset,opacity] duration-[260ms] ease-out-soft motion-reduce:transition-opacity",
        on ? "delay-[80ms]" : "opacity-0 duration-[160ms]"
      )}
    />
  )
}

type StatusIconProps = Omit<React.ComponentProps<"svg">, "children"> & {
  status: Status
  /** 0 to 100. Fills the ring while running; without it the ring turns. */
  progress?: number
}

function StatusIcon({ status, progress, className, ...props }: StatusIconProps) {
  const running = status === "running"
  const percent = running && progress !== undefined ? Math.min(100, Math.max(0, progress)) : undefined
  const turning = running && percent === undefined
  const ring = status !== "waiting" && status !== "warning"
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true"
  // Every ring is two dash numbers on a 100 unit circle, so CSS can move between any two states.
  const dash = status === "queued" ? "6.5 6" : turning ? "75 25" : percent !== undefined ? `${percent} ${100 - percent}` : "100 0"

  return (
    <svg
      data-slot="status-icon"
      data-status={status}
      role={hidden ? undefined : "img"}
      aria-label={hidden ? undefined : percent === undefined ? STATUS_LABELS[status] : `${STATUS_LABELS.running}, ${Math.round(percent)}%`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0 transition-colors duration-[220ms]", TONE[status], className)}
      {...props}
    >
      <circle cx="12" cy="12" r="10" className={cn("transition-opacity duration-[220ms]", running ? "opacity-[0.16]" : "opacity-0")} />
      <g className={cn(FADE, !ring && HIDDEN)}>
        <g className={cn("origin-center", turning && "animate-spin motion-reduce:animate-none")}>
          <circle
            cx="12"
            cy="12"
            r="10"
            pathLength={100}
            transform="rotate(-90 12 12)"
            style={{ strokeDasharray: dash }}
            // A round cap on a zero length dash still draws a dot.
            className={cn(
              "transition-[stroke-dasharray,opacity] duration-[420ms] ease-out-soft motion-reduce:transition-none",
              status === "queued" && "[stroke-linecap:butt]",
              percent === 0 && "opacity-0"
            )}
          />
        </g>
        <Stroke d="m8 12.4 2.7 2.7L16 9.6" on={status === "done"} />
        <Stroke d="m9 9 6 6" on={status === "failed"} />
        <Stroke d="m15 9-6 6" on={status === "failed"} />
        <Stroke d="M5 5l14 14" on={status === "skipped"} />
        <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" className={cn(FADE, status !== "cancelled" && HIDDEN)} />
      </g>
      <g className={cn(FADE, status !== "waiting" && HIDDEN)}>
        <HandIcon />
      </g>
      <g className={cn(FADE, status !== "warning" && HIDDEN)}>
        <TriangleAlertIcon />
      </g>
    </svg>
  )
}

export { StatusIcon, STATUS_LABELS }
export type { Status, StatusIconProps }
