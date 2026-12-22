"use client"

import * as React from "react"
import { animate, motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"
import { PauseIcon, PlayIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { PotetoMark } from "@/components/templates/poteto-mark"
import { INTEGRATION_EVENTS, SOURCE_NODES, TARGET_NODES, type IntegrationEvent, type IntegrationNode } from "@/components/sections/integration-diagram-data"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type IntegrationDiagramProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  hub?: { name: string; icon?: React.ReactNode }
  sources?: IntegrationNode[]
  targets?: IntegrationNode[]
  sourcesLabel?: string
  targetsLabel?: string
  /** What travels, in order. They repeat until paused. */
  events?: IntegrationEvent[]
}

type Side = "left" | "right"

const TRAVEL = 1.5
const REST = 700

// Rows share the height equally, so a node's centre is known without measuring anything.
const rowCentre = (index: number, count: number) => ((index + 0.5) / count) * 100

// Every wire is drawn in a 100 by 100 box, from the node's edge to the middle of the hub.
const wirePath = (side: Side, y: number) => (side === "left" ? `M0 ${y} C50 ${y} 50 50 100 50` : `M100 ${y} C50 ${y} 50 50 0 50`)

// Where the wire is at t, from 0 at the node to 1 at the hub. The same curve wirePath draws.
function wirePoint(side: Side, y: number, t: number) {
  const u = 1 - t
  const along = 100 * (1.5 * u * u * t + 1.5 * u * t * t + t * t * t)
  return { x: side === "left" ? along : 100 - along, y: y * (u * u * u + 3 * u * u * t) + 50 * (3 * u * t * t + t * t * t) }
}

function Pulse({ event, side, y, progress }: { event: IntegrationEvent; side: Side; y: number; progress: MotionValue<number> }) {
  const x = useTransform(progress, (t) => wirePoint(side, y, t).x)
  const top = useTransform(progress, (t) => wirePoint(side, y, t).y)
  const transform = useMotionTemplate`translate(calc(${x}cqw - 50%), calc(${top}cqh - 50%))`
  return (
    <motion.span
      style={{ transform }}
      className="absolute top-0 left-0 flex h-7 items-center gap-1.5 rounded-full bg-primary px-3 text-caption font-medium whitespace-nowrap text-primary-foreground will-change-transform"
    >
      {event.label}
    </motion.span>
  )
}

function Wires({ side, nodes, event, focus, progress }: { side: Side; nodes: IntegrationNode[]; event?: IntegrationEvent; focus: string | null; progress: MotionValue<number> }) {
  const at = nodes.findIndex((node) => node.id === event?.node)
  return (
    <div aria-hidden className="relative hidden [container-type:size] @4xl:block">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full overflow-visible">
        {nodes.map((node, index) => (
          <path
            key={node.id}
            d={wirePath(side, rowCentre(index, nodes.length))}
            vectorEffect="non-scaling-stroke"
            strokeWidth={1.5}
            data-on={index === at || undefined}
            className={cn(
              "stroke-ink-36/50 transition-[stroke,opacity] duration-[260ms] data-on:stroke-foreground motion-reduce:transition-none",
              focus && focus !== node.id && "opacity-22"
            )}
          />
        ))}
      </svg>
      {event && at >= 0 && <Pulse event={event} side={side} y={rowCentre(at, nodes.length)} progress={progress} />}
    </div>
  )
}

type NodeListProps = {
  label: string
  nodes: IntegrationNode[]
  event?: IntegrationEvent
  focus: string | null
  pinned: string | null
  onPeek: (id: string | null) => void
  onPin: (id: string) => void
}

function NodeList({ label, nodes, event, focus, pinned, onPeek, onPin }: NodeListProps) {
  const id = React.useId()
  return (
    <div className="relative z-1 flex min-w-0 flex-col gap-2">
      <p id={id} className="px-1 text-caption font-medium text-ink-64 @4xl:absolute @4xl:bottom-full @4xl:pb-1">
        {label}
      </p>
      <ul aria-labelledby={id} className="grid flex-1 auto-rows-fr grid-cols-[minmax(0,1fr)] gap-1.5 @4xl:gap-0">
        {nodes.map((node) => {
          const on = event?.node === node.id
          return (
            <li key={node.id} className="flex items-center @4xl:min-h-19">
              <button
                type="button"
                aria-pressed={pinned === node.id}
                data-on={on || undefined}
                onPointerEnter={(pointer) => pointer.pointerType === "mouse" && onPeek(node.id)}
                onPointerLeave={() => onPeek(null)}
                onFocus={(focused) => focused.currentTarget.matches(":focus-visible") && onPeek(node.id)}
                onBlur={() => onPeek(null)}
                onClick={() => onPin(node.id)}
                className={cn(
                  "press focus-ring flex h-15 w-full min-w-0 items-center gap-3 rounded-lg bg-card px-3 text-left transition-[opacity,box-shadow,scale] duration-[260ms] ease-out-soft motion-reduce:transition-none",
                  "data-on:shadow-[0_0_0_1.5px_var(--foreground)] aria-pressed:shadow-[0_0_0_1.5px_var(--foreground)] focus-visible:shadow-focus",
                  focus && focus !== node.id && "opacity-45"
                )}
              >
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-sm bg-wash [&_svg]:size-[18px]">
                  {node.icon}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-ui font-medium">{node.name}</span>
                  {node.detail && <span className="truncate text-caption text-muted-foreground">{node.detail}</span>}
                </span>
                {/* Stacked rows have no wire, so the event shows on the row itself. */}
                {on && event && (
                  <span aria-hidden className="hidden shrink-0 animate-in @min-[340px]:block rounded-full bg-primary px-2.5 py-1 text-caption font-medium text-primary-foreground fade-in duration-[220ms] @4xl:hidden motion-reduce:animate-none">
                    {event.label}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function IntegrationDiagram({
  eyebrow = "Integrations",
  title = "One agent between the tools you have.",
  description = "It reads what you allow, acts where you say and asks before anything leaves.",
  hub = { name: "Poteto", icon: <PotetoMark /> },
  sources = SOURCE_NODES,
  targets = TARGET_NODES,
  sourcesLabel = "It reads",
  targetsLabel = "It acts in",
  events = INTEGRATION_EVENTS,
  className,
  ...props
}: IntegrationDiagramProps) {
  const id = React.useId()
  const board = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const seen = useInView(board, { amount: 0.4 })
  const [paused, setPaused] = React.useState(false)
  const [peek, setPeek] = React.useState<string | null>(null)
  const [pinned, setPinned] = React.useState<string | null>(null)
  const [turn, setTurn] = React.useState(0)
  // Halfway along the wire is the resting picture: before play, while paused at first, and under reduced motion.
  const progress = useMotionValue(0.5)

  const focus = peek ?? pinned
  const queue = focus ? events.filter((item) => item.node === focus) : events
  const event = queue.length ? queue[turn % queue.length] : undefined
  const playing = seen && !paused && !reduce && !!event

  React.useEffect(() => {
    if (reduce) progress.set(0.5)
    if (!playing || !event) return
    const [from, to] = event.direction === "in" ? [0, 1] : [1, 0]
    progress.set(from)
    let timer: ReturnType<typeof setTimeout>
    const run = animate(progress, to, { duration: TRAVEL, ease: [0.65, 0, 0.2, 1], onComplete: () => (timer = setTimeout(() => setTurn((current) => current + 1), REST)) })
    return () => {
      run.stop()
      clearTimeout(timer)
    }
    // turn restarts the trip when one node repeats the same event.
  }, [playing, event, turn, progress, reduce])

  const aim = (next: string | null, set: (id: string | null) => void) => {
    setTurn(0)
    set(next)
  }
  const list = { event, focus, pinned, onPeek: (node: string | null) => aim(node, setPeek), onPin: (node: string) => aim(pinned === node ? null : node, setPinned) }

  return (
    <section data-slot="integration-diagram" aria-labelledby={id} className={cn("@container w-full bg-background text-foreground", className)} {...props}>
      <div className={cn(SECTION_COLUMN, SECTION_PAD)}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />
        <div ref={board} className="relative mt-12 rounded-xl bg-stage p-3 [--wire:minmax(0,1fr)] @3xl:mt-16 @4xl:px-8 @4xl:pt-16 @4xl:pb-14 @5xl:px-12">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 @xl:grid-cols-2 @xl:gap-x-3 @4xl:grid-cols-[190px_var(--wire)_164px_var(--wire)_190px] @5xl:grid-cols-[220px_var(--wire)_184px_var(--wire)_220px] @4xl:gap-0">
            <div className="order-2 grid min-w-0 @4xl:order-none">
              <NodeList label={sourcesLabel} nodes={sources} {...list} />
            </div>
            <Wires side="left" nodes={sources} event={event} focus={focus} progress={progress} />
            <div className="relative z-1 order-1 flex @xl:col-span-2 @4xl:col-span-1 items-center gap-3 rounded-lg bg-card p-4 @4xl:order-none @4xl:flex-col @4xl:self-center @4xl:px-3 @4xl:py-6 @4xl:text-center">
              <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground [&_svg]:size-7">
                {hub.icon}
              </span>
              <div className="flex min-w-0 flex-col gap-1.5 @4xl:w-full @4xl:items-center">
                <span className="max-w-full truncate text-title font-medium">{hub.name}</span>
                <span className="flex h-4 max-w-full items-center gap-1.5 text-caption text-muted-foreground">
                  {event && (
                    <>
                      <StatusIcon status={event.status ?? "running"} aria-hidden className="size-3.5" />
                      <span key={event.hub} className="min-w-0 animate-in truncate fade-in duration-[220ms] motion-reduce:animate-none">
                        {event.hub}
                      </span>
                    </>
                  )}
                </span>
              </div>
            </div>
            <Wires side="right" nodes={targets} event={event} focus={focus} progress={progress} />
            <div className="order-3 grid min-w-0 @4xl:order-none">
              <NodeList label={targetsLabel} nodes={targets} {...list} />
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={paused ? "Play" : "Pause"}
            onClick={() => setPaused(!paused)}
            className="absolute top-5 right-5 z-1 text-ink-3 hover:text-foreground motion-reduce:hidden @4xl:top-auto @4xl:right-3 @4xl:bottom-3"
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </Button>
        </div>
      </div>
    </section>
  )
}

export { IntegrationDiagram, SOURCE_NODES, TARGET_NODES, INTEGRATION_EVENTS }
export type { IntegrationDiagramProps, IntegrationNode, IntegrationEvent }
