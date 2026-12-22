"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { EyeOffIcon, LockIcon, MousePointer2Icon, SquareIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon, type Status } from "@/components/ui/status-icon"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
// Slower than SNAPPY, so the eye can follow the pointer to what it is about to press.
const TRAVEL = { type: "spring", stiffness: 120, damping: 22, mass: 0.9 } as const

type ComputerUseStatus = "connecting" | "acting" | "needs-you" | "you" | "handing-back" | "blocked" | "expired" | "done"

type ComputerPoint = { x: number; y: number }
type ComputerTarget = ComputerPoint & { width: number; height: number }

/** One screenshot the agent saw, and the action it then took on it. */
type ComputerFrame = {
  id: string
  /** What the agent did, such as "Choose the 08:40 train". */
  label: string
  url?: string
  /** A screenshot URL, or a node drawn at the size given by `screen`. */
  view?: string | React.ReactNode
  /** Where the action landed, in screenshot pixels. */
  at?: ComputerPoint
  /** The element under the action, in screenshot pixels. The pointer goes to its center unless `at` is set. */
  target?: ComputerTarget
  click?: boolean
  /** Taken while a person was in control. The view is never drawn, even when it is sent. */
  private?: boolean
}

const STATUS: Record<ComputerUseStatus, { label: string; icon: Status | "you" }> = {
  connecting: { label: "Starting", icon: "running" },
  acting: { label: "Working", icon: "running" },
  "needs-you": { label: "Needs you", icon: "waiting" },
  you: { label: "You are in control", icon: "you" },
  "handing-back": { label: "Handing back", icon: "running" },
  blocked: { label: "Blocked", icon: "warning" },
  expired: { label: "Session ended", icon: "cancelled" },
  done: { label: "Done", icon: "done" },
}

// The browser's own parser, so "https://bank.example@evil.example" shows the host it really goes to.
function splitUrl(url: string) {
  const { protocol, host, pathname, search, hash } = URL.canParse(url) ? new URL(url) : { protocol: "", host: "", pathname: "", search: "", hash: "" }
  const rest = pathname + search + hash
  return { secure: protocol === "https:", host: host || url, rest: !host || rest === "/" ? "" : rest }
}

function AddressBar({ url }: { url?: string }) {
  const { secure, host, rest } = splitUrl(url ?? "")
  return (
    <div className="flex h-8 shrink-0 items-center justify-center gap-1.5 px-3 text-caption font-medium">
      {url ? (
        <>
          {secure ? <LockIcon aria-hidden className="size-3 shrink-0 text-ink-3" /> : <TriangleAlertIcon aria-hidden className="size-3 shrink-0 text-warn" />}
          {!secure && <span className="shrink-0 text-ink-3">Not secure</span>}
          {/* The path gives way first. A host that is still too long loses its start, because its end says who owns the site. */}
          <span dir="ltr" className="flex min-w-0">
            <span dir="rtl" className="max-w-full shrink-0 truncate text-foreground">
              <bdi dir="ltr">{host}</bdi>
            </span>
            <span className="min-w-0 truncate text-ink-3">{rest}</span>
          </span>
        </>
      ) : (
        <Skeleton className="h-2.5 w-36 rounded-full" />
      )}
    </div>
  )
}

function Screen({ view, width }: { view: ComputerFrame["view"]; width: number }) {
  if (typeof view === "string") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={view} alt="" draggable={false} className="size-full object-cover object-top" />
    )
  }
  return (
    // The angle trick turns two lengths into a plain number, so the page scales with the card without measuring it.
    <div className="h-full origin-top-left rtl:origin-top-right" style={{ width, height: "max-content", transform: `scale(tan(atan2(100cqw, ${width}px)))` }}>
      {view}
    </div>
  )
}

type AgentPointerProps = { agent: string; at?: ComputerPoint; target?: ComputerTarget; click?: boolean; screen: { width: number; height: number }; away: boolean; resting: boolean; frameId?: string }

function AgentPointer({ agent, at, target, click, screen, away, resting, frameId }: AgentPointerProps) {
  const reduce = useReducedMotion()
  const x = at ? (at.x / screen.width) * 100 : 50
  const y = at ? (at.y / screen.height) * 100 : 50
  const pct = (value: number, of: number) => `${(value / of) * 100}%`
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {target && !away && (
        <motion.span
          key={`target-${frameId}`}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduce ? { duration: 0 } : { duration: 0.22, delay: 0.3 }}
          className="absolute rounded-xs shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--foreground)]"
          style={{ left: pct(target.x, screen.width), top: pct(target.y, screen.height), width: pct(target.width, screen.width), height: pct(target.height, screen.height) }}
        />
      )}
      {/* The pointer leaves through the corner when a person takes over, and comes back in from there. */}
      <motion.div
        initial={false}
        animate={{ left: away ? "104%" : `${x}%`, top: away ? "104%" : `${y}%`, opacity: away || resting || !at ? 0 : 1 }}
        transition={reduce ? { duration: 0 } : { ...TRAVEL, opacity: { duration: 0.22, delay: away ? 0.16 : 0 } }}
        className="absolute size-0"
      >
        {click && !away && (
          <motion.span
            key={`click-${frameId}`}
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1, opacity: [0, 0.4, 0] }}
            transition={{ duration: 0.42, delay: 0.7, ease: "easeOut" }}
            className="absolute -top-5 -left-5 size-10 rounded-full bg-foreground motion-reduce:hidden"
          />
        )}
        <MousePointer2Icon className="absolute -top-0.5 -left-0.5 size-5 fill-foreground text-card [filter:drop-shadow(0_1px_2px_rgba(var(--pt-shadow-rgb),0.3))]" strokeWidth={1.5} />
        <span
          className={cn(
            "absolute rounded-full bg-primary px-2 py-0.5 text-meta font-medium whitespace-nowrap text-primary-foreground shadow-[0_0_0_1.5px_var(--card)]",
            x > 78 ? "right-1" : "left-3.5",
            y > 86 ? "bottom-1.5" : "top-4"
          )}
        >
          {agent}
        </span>
      </motion.div>
    </div>
  )
}

type ScrubberProps = { frames: ComputerFrame[]; index: number; onChange: (index: number) => void }

// One shape cut into steps. A native range input on top gives it keys, touch and a screen reader value.
function Scrubber({ frames, index, onChange }: ScrubberProps) {
  return (
    <div className="relative h-5 w-full shrink-0 rounded-full has-focus-visible:shadow-focus" style={{ "--step": `${100 / frames.length}%` } as React.CSSProperties}>
      <div aria-hidden className="absolute inset-x-0 top-1/2 flex h-1.5 -translate-y-1/2 gap-0.5 overflow-hidden rounded-full">
        {frames.map((frame, i) => (
          <span
            key={frame.id}
            className={cn(
              "h-full min-w-0 flex-1 transition-[background-color] duration-[160ms]",
              frame.private ? (i <= index ? "bg-pick" : "bg-pick/30") : i <= index ? "bg-foreground" : "bg-rule"
            )}
          />
        ))}
      </div>
      <input
        type="range"
        min={0}
        max={frames.length - 1}
        value={index}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        aria-label="Step"
        aria-valuetext={`${index + 1} of ${frames.length}: ${frames[index]?.label}`}
        className="absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0 pointer-coarse:-inset-y-3 pointer-coarse:h-11 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-(--step) [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-(--step) [&::-webkit-slider-thumb]:appearance-none"
      />
    </div>
  )
}

type ComputerUseProps = Omit<React.ComponentProps<"section">, "title" | "children"> & {
  /** The job, such as "Book the 08:40 to Lisbon". */
  title: string
  agent: string
  status: ComputerUseStatus
  /** Every step so far, oldest first. The last one is live. */
  frames: ComputerFrame[]
  /** Pixel size of the screenshots. Every coordinate is read against it. */
  screen?: { width: number; height: number }
  /** What to show while a person is in control, such as a remote desktop stream. Falls back to the last view. */
  live?: React.ReactNode
  /** Why the run stopped, or what it achieved. Shown for needs-you, blocked, expired and done. */
  reason?: React.ReactNode
  onTakeOver?: () => void
  /** Receives the note the person left about what they changed. */
  onHandBack?: (note: string) => void
  /** Go on without this step. Offered for needs-you and blocked. */
  onSkip?: () => void
  onStop?: () => void
  onRestart?: () => void
  stroke?: boolean
}

function ComputerUse({
  title,
  agent,
  status,
  frames,
  screen = { width: 1280, height: 800 },
  live,
  reason,
  onTakeOver,
  onHandBack,
  onSkip,
  onStop,
  onRestart,
  stroke = true,
  className,
  ...props
}: ComputerUseProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLElement>(null)
  const screenRef = React.useRef<HTMLDivElement>(null)
  const moved = React.useRef(false)
  const [past, setPast] = React.useState<string | null>(null)
  const [note, setNote] = React.useState("")

  const last = frames.length - 1
  const you = status === "you"
  const found = past === null || you ? -1 : frames.findIndex((frame) => frame.id === past)
  const index = found < 0 ? last : found
  const isLive = index === last
  const frame: ComputerFrame | undefined = frames[index]
  const hidden = !!frame?.private && !(isLive && you)
  const ended = status === "expired" || status === "connecting"

  // The pointer rests where it last landed when a step has no place of its own, such as typing.
  const spot = frames.slice(0, index + 1).findLast((entry) => entry.at || entry.target)
  const at = spot?.at ?? (spot?.target && { x: spot.target.x + spot.target.width / 2, y: spot.target.y + spot.target.height / 2 })

  // Taking over puts the keyboard on the screen. Every other change that removes the pressed button leaves focus on the card.
  React.useEffect(() => {
    if (!moved.current) return
    moved.current = false
    ;(status === "you" ? screenRef : rootRef).current?.focus({ preventScroll: true })
  }, [status])

  const takeOver = () => {
    moved.current = true
    setPast(null)
    setNote("")
    onTakeOver?.()
  }

  const text: Record<ComputerUseStatus, React.ReactNode> = {
    connecting: "Opening a private browser",
    acting: frame?.label,
    "needs-you": reason ?? `${agent} needs you for this step.`,
    you: `${agent} cannot see the screen until you hand it back.`,
    "handing-back": `${agent} is reading the page again.`,
    blocked: reason ?? "This site does not let agents in.",
    expired: reason ?? "The browser closed after a long pause.",
    done: reason ?? "Finished.",
  }
  const { label, icon } = STATUS[status]
  const step = frames.length > 0 && !you && status !== "connecting" ? (isLive && status !== "done" && !ended ? `Step ${index + 1}` : `Step ${index + 1} of ${frames.length}`) : null

  return (
    <section
      ref={rootRef}
      tabIndex={-1}
      data-slot="computer-use"
      data-status={status}
      aria-label={`${agent}: ${title}`}
      className={cn("@container flex w-full min-w-0 flex-col rounded-lg bg-card p-1.5 text-card-foreground outline-none focus-visible:shadow-focus", stroke && "shadow-ring", className)}
      {...props}
    >
      <p aria-live="polite" className="sr-only">
        {status === "acting" ? `${agent} is working` : `${label}. ${typeof text[status] === "string" ? text[status] : ""}`}
      </p>

      <header className="flex min-h-11 min-w-0 items-center gap-3 ps-2.5 pe-1.5 pb-1.5">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-label font-medium">{title}</h3>
          <p className="truncate text-caption font-medium text-muted-foreground">{agent}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-caption font-medium">
          {icon === "you" ? <MousePointer2Icon aria-hidden className="size-3.5 fill-pick text-pick" /> : <StatusIcon aria-hidden status={icon} className="size-3.5" />}
          {label}
        </span>
        {onStop && !ended && status !== "done" && (
          <Button variant="ghost" size="icon-sm" aria-label="Stop the run" onClick={onStop} className="text-ink-3 hover:text-foreground">
            <SquareIcon className="fill-current" />
          </Button>
        )}
      </header>

      <div className="relative overflow-hidden rounded-md bg-wash">
        <AddressBar url={status === "connecting" ? undefined : frame?.url} />
        <div
          ref={screenRef}
          role="group"
          aria-label={you ? "Screen, you are in control" : hidden ? "Screen, private" : `Screen, ${frame?.label ?? "starting"}`}
          tabIndex={you ? 0 : -1}
          className="@container relative w-full overflow-hidden bg-surface outline-none"
          style={{ aspectRatio: `${screen.width} / ${screen.height}` }}
        >
          <div
            inert={!you}
            className={cn("absolute inset-0 transition-[opacity,filter] duration-[260ms] ease-out-soft motion-reduce:transition-none", status === "expired" && "opacity-40 grayscale")}
          >
            {status !== "connecting" && !hidden && <Screen view={you && live !== undefined ? live : frame?.view} width={screen.width} />}
          </div>
          {status === "connecting" && (
            <div aria-hidden className="absolute inset-0 grid place-items-center">
              <StatusIcon status="running" className="size-5" />
            </div>
          )}
          {hidden && (
            <div className="absolute inset-0 grid place-content-center justify-items-center gap-1 p-4 text-center">
              <EyeOffIcon aria-hidden className="mb-1 size-5 text-ink-3" />
              <p className="text-ui font-medium">You were in control</p>
              <p className="text-caption font-normal text-muted-foreground">Nothing was recorded.</p>
            </div>
          )}
          {!ended && !hidden && <AgentPointer agent={agent} at={at} target={frame?.target} click={frame?.click} screen={screen} away={you} resting={status === "done" && !frame?.at && !frame?.target} frameId={frame?.id} />}
        </div>
        {/* Blue marks the person's own presence, so the ring says who is driving. */}
        <motion.span
          aria-hidden
          initial={false}
          animate={{ opacity: you ? 1 : 0, scale: you ? 1 : 1.02 }}
          transition={reduce ? { duration: 0 } : SNAPPY}
          className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_2.5px_var(--pt-pick)]"
        />
        <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-[inherit] shadow-ring-inset", you && "hidden")} />
      </div>

      <footer className="flex min-w-0 flex-col gap-1 px-2.5 pt-1.5 pb-1.5">
        {frames.length > 1 && !you && status !== "connecting" && (
          <Scrubber frames={frames} index={index} onChange={(next) => setPast(next === last ? null : frames[next].id)} />
        )}
        {you ? (
          <form
            className="flex min-w-0 flex-col gap-2.5 pt-1 @lg:min-h-16 @lg:flex-row @lg:items-center @lg:pt-0"
            onSubmit={(event) => {
              event.preventDefault()
              moved.current = true
              onHandBack?.(note.trim())
            }}
          >
            <p className="flex min-w-0 flex-1 items-start gap-2 text-ui font-medium">
              <EyeOffIcon aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />
              {text.you}
            </p>
            <div className="flex min-w-0 items-center gap-2 @lg:basis-3/5">
              <Input value={note} onChange={(event) => setNote(event.target.value)} aria-label={`Tell ${agent} what you changed`} placeholder="What did you change?" className="min-w-0 flex-1 rounded-full" />
              <Button type="submit" className="shrink-0">Hand back</Button>
            </div>
          </form>
        ) : (
          <div className="flex min-h-10 min-w-0 flex-col gap-2.5 @md:flex-row @md:items-center">
            <div className="min-w-0 flex-1">
              {step && <p className="text-caption font-medium text-muted-foreground tabular-nums">{step}</p>}
              <p className={cn("text-ui font-medium text-pretty", status === "acting" && "truncate")}>{isLive ? text[status] : frame?.label}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 empty:hidden">
              {!isLive && (
                <Button variant="secondary" size="sm" onClick={() => { setPast(null); rootRef.current?.focus({ preventScroll: true }) }}>
                  {status === "done" || ended ? "Last step" : "Back to live"}
                </Button>
              )}
              {isLive && onSkip && (status === "needs-you" || status === "blocked") && (
                <Button variant="secondary" size="sm" onClick={() => { moved.current = true; onSkip() }}>Skip this step</Button>
              )}
              {onTakeOver && (status === "acting" || status === "needs-you" || status === "blocked") && (
                <Button variant={status === "acting" ? "secondary" : "default"} size="sm" onClick={takeOver}>Take over</Button>
              )}
              {onRestart && status === "expired" && (
                <Button size="sm" onClick={() => { moved.current = true; onRestart() }}>Start again</Button>
              )}
            </div>
          </div>
        )}
      </footer>
    </section>
  )
}

export { ComputerUse }
export type { ComputerUseProps, ComputerUseStatus, ComputerFrame, ComputerPoint, ComputerTarget }
