"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import {
  ArrowLeftRightIcon,
  ArrowUpIcon,
  BikeIcon,
  CarIcon,
  ChevronDownIcon,
  CircleDotIcon,
  CornerUpLeftIcon,
  CornerUpRightIcon,
  FootprintsIcon,
  MapPinIcon,
  NavigationIcon,
  SquareIcon,
  TrainFrontIcon,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NumberTicker } from "@/components/ai/number-ticker"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

const ROUTE_MODES = ["drive", "transit", "walk", "bike"] as const
type RouteMode = (typeof ROUTE_MODES)[number]

type RouteStepKind = "depart" | "straight" | "left" | "right" | "walk" | "board" | "transfer" | "arrive"

type RouteStep = {
  kind: RouteStepKind
  text: string
  detail?: string
  distance?: string
  /** A transit line chip, such as { name: "N", color: "var(--chart-4)" }. */
  line?: { name: string; color: string }
}

/** A stretch of the drawn path, in the map's 320 by 160 coordinate space. */
type RouteSegment = { points: [number, number][]; style?: "solid" | "dashed"; color?: string }

type RoutePlan = {
  minutes: number
  distance: string
  /** Arrival as a display string, such as "9:42 AM". */
  arrive: string
  via: string
  /** A short status, such as "Light traffic" or "2 transfers". */
  note?: string
  noteTone?: "ok" | "warn" | "muted"
  segments: RouteSegment[]
  steps: RouteStep[]
}

/** Mirrors a get_directions tool output with one plan per available mode. */
type RouteData = {
  from: string
  to: string
  plans: Partial<Record<RouteMode, RoutePlan>>
}

type RouteCardProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: RouteData
    defaultMode?: RouteMode
    onModeChange?: (mode: RouteMode) => void
    onStart?: (mode: RouteMode) => void
    source?: string
    /** Steps shown before the list is expanded. */
    collapsedSteps?: number
    /** Extra footer pills after Start. */
    actions?: React.ReactNode
  }

const MODE_META: Record<RouteMode, { label: string; icon: LucideIcon }> = {
  drive: { label: "Drive", icon: CarIcon },
  transit: { label: "Transit", icon: TrainFrontIcon },
  walk: { label: "Walk", icon: FootprintsIcon },
  bike: { label: "Bike", icon: BikeIcon },
}

const STEP_ICONS: Record<RouteStepKind, LucideIcon> = {
  depart: CircleDotIcon,
  straight: ArrowUpIcon,
  left: CornerUpLeftIcon,
  right: CornerUpRightIcon,
  walk: FootprintsIcon,
  board: TrainFrontIcon,
  transfer: ArrowLeftRightIcon,
  arrive: MapPinIcon,
}

const toPath = (points: [number, number][]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ")

// ponytail: one stylised street grid for every route; the path is what changes. Pass real tiles in a card of your own if you need them.
function RouteMap({ plan, mode, label }: { plan: RoutePlan; mode: RouteMode; label: string }) {
  const reduce = useReducedMotion()
  const first = plan.segments[0]?.points[0]
  const lastSeg = plan.segments[plan.segments.length - 1]
  const last = lastSeg?.points[lastSeg.points.length - 1]
  return (
    <div className="relative aspect-[2/1] max-h-56 w-full overflow-hidden rounded-sm bg-wash">
      <svg role="img" aria-label={label} viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" className="size-full">
        <path d="M232 0 C 250 40, 300 60, 320 58 L320 0 Z" fill="color-mix(in srgb, var(--chart-1) 16%, var(--card))" />
        <rect x="18" y="98" width="62" height="46" rx="8" fill="color-mix(in srgb, var(--chart-5) 20%, var(--card))" />
        <g stroke="var(--card)" strokeLinecap="round" fill="none">
          <path d="M-10 60 L330 50" strokeWidth="7" />
          <path d="M-10 124 L330 116" strokeWidth="7" />
          <path d="M70 -10 L92 170" strokeWidth="7" />
          <path d="M196 -10 L214 170" strokeWidth="7" />
          <path d="M-10 88 L330 80" strokeWidth="3.5" />
          <path d="M132 -10 L150 170" strokeWidth="3.5" />
          <path d="M258 -10 L272 170" strokeWidth="3.5" />
          <path d="M20 -10 L36 170" strokeWidth="3.5" />
          <path d="M100 170 C 150 120, 220 140, 330 150" strokeWidth="3.5" />
        </g>
        <g key={mode} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {plan.segments.map((seg, i) => (
            <path key={`c${i}`} d={toPath(seg.points)} stroke="var(--card)" strokeWidth="8" />
          ))}
          {plan.segments.map((seg, i) =>
            seg.style === "dashed" ? (
              // Dotted walking legs skip the draw-in: pathLength would overwrite their dash pattern.
              <path key={i} d={toPath(seg.points)} stroke={seg.color ?? "var(--chart-1)"} strokeWidth={4} strokeDasharray="0.1 7" />
            ) : (
              <motion.path
                key={i}
                d={toPath(seg.points)}
                stroke={seg.color ?? "var(--chart-1)"}
                strokeWidth={4.5}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={reduce ? { duration: 0 } : { duration: 0.82, ease: [0.65, 0, 0.2, 1], delay: i * 0.12 }}
              />
            )
          )}
        </g>
        {first && <circle cx={first[0]} cy={first[1]} r="5.5" fill="var(--card)" stroke="var(--foreground)" strokeWidth="3" />}
        {last && (
          <g transform={`translate(${last[0]} ${last[1]})`}>
            <path d="M0 0 C -2 -6, -9 -10, -9 -17 A 9 9 0 1 1 9 -17 C 9 -10, 2 -6, 0 0 Z" fill="var(--foreground)" />
            <circle cy="-17" r="3.5" fill="var(--card)" />
          </g>
        )}
      </svg>
    </div>
  )
}

function Eta({ minutes }: { minutes: number }) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return (
    <span className="flex items-baseline gap-1 text-figure font-medium text-foreground">
      {h > 0 && (
        <>
          <NumberTicker value={h} />
          <span className="text-label text-muted-foreground">hr</span>
        </>
      )}
      <NumberTicker value={m} />
      <span className="text-label text-muted-foreground">min</span>
    </span>
  )
}

function StepRow({ step, now }: { step: RouteStep; now?: boolean }) {
  const Icon = STEP_ICONS[step.kind]
  return (
    <li className={cn("relative flex min-w-0 gap-3 rounded-sm px-2 py-2", now && "bg-wash")}>
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-card text-ink-3 shadow-ring">
        <Icon aria-hidden className="size-3.5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-[3.5px]">
        <span className="min-w-0 text-ui font-medium text-foreground">
          {step.line && (
            <span
              className="mr-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-xs px-1 align-[1px] text-meta font-medium text-foreground"
              style={{ background: `color-mix(in srgb, ${step.line.color} 28%, var(--card))` }}
            >
              <span className="sr-only">Line </span>
              {step.line.name}
            </span>
          )}
          {step.text}
          {now && <span className="ml-1.5 text-caption text-pick">Now</span>}
        </span>
        {step.detail && <span className="text-caption font-medium text-muted-foreground">{step.detail}</span>}
      </div>
      {step.distance && <span className="shrink-0 pt-1 text-caption font-medium text-muted-foreground tabular-nums">{step.distance}</span>}
    </li>
  )
}

function RoutePanel({ plan, started, collapsed }: { plan: RoutePlan; started: boolean; collapsed: number }) {
  const [open, setOpen] = React.useState(false)
  const listId = React.useId()
  const steps = open ? plan.steps : plan.steps.slice(0, collapsed)
  const hidden = plan.steps.length - collapsed
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-x-4 gap-y-1 @3xs/answer-card:flex-row @3xs/answer-card:items-end @3xs/answer-card:justify-between">
        <div className="flex min-w-0 flex-col">
          <Eta minutes={plan.minutes} />
          <span className="text-ui font-medium text-muted-foreground">
            {plan.distance} via {plan.via}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-start @3xs/answer-card:items-end">
          <span className="text-ui font-medium text-foreground tabular-nums">Arrive {plan.arrive}</span>
          {plan.note && (
            <span
              className={cn(
                "text-caption font-medium",
                plan.noteTone === "ok" ? "text-ok" : plan.noteTone === "warn" ? "text-ember" : "text-muted-foreground"
              )}
            >
              {plan.note}
            </span>
          )}
        </div>
      </div>
      <ol id={listId} aria-label="Steps" className="-mx-2 flex flex-col">
        {steps.map((s, i) => (
          <StepRow key={`${s.kind}-${i}`} step={s} now={started && i === 0} />
        ))}
      </ol>
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className="hit-area -mt-1 flex w-fit items-center gap-1 rounded-full text-ui font-medium text-muted-foreground outline-none transition-colors duration-[160ms] hover:text-foreground focus-visible:shadow-focus motion-reduce:transition-none"
        >
          {open ? "Show fewer steps" : `Show all ${plan.steps.length} steps`}
          <ChevronDownIcon
            aria-hidden
            className={cn("size-3.5 transition-transform duration-[160ms] ease-out-soft motion-reduce:transition-none", open && "rotate-180")}
          />
        </button>
      )}
    </div>
  )
}

function RouteSkeleton() {
  return (
    <>
      <Skeleton className="aspect-[2/1] max-h-56 w-full rounded-sm" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-9 w-full rounded-full" />
        <div className="flex flex-col pt-1">
          <Skeleton className="h-8 w-28 rounded-xs" />
          <Skeleton className="my-[1.5px] h-3.5 w-44 max-w-full rounded-full" />
        </div>
        <div className="flex flex-col">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 py-2">
              <Skeleton className="size-6 shrink-0 rounded-full" />
              <Skeleton className="h-3.5 w-52 max-w-full rounded-full" />
            </div>
          ))}
        </div>
        <Skeleton className="-mt-1 mb-[1.5px] h-3.5 w-28 rounded-full" />
      </div>
    </>
  )
}

function RouteCard({
  data,
  defaultMode,
  onModeChange,
  onStart,
  source,
  collapsedSteps = 3,
  actions,
  state = "ready",
  ...props
}: RouteCardProps) {
  const available = ROUTE_MODES.filter((m) => data?.plans[m])
  const [mode, setMode] = React.useState<RouteMode>(defaultMode ?? available[0] ?? "drive")
  const [started, setStarted] = React.useState(false)
  const plan = data?.plans[mode]
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<NavigationIcon />}
        title={data ? `To ${data.to}` : "Directions"}
        source={source ?? (data ? `From ${data.from}` : "Maps")}
      />
      <AnswerCardBody skeleton={<RouteSkeleton />}>
        {data && plan && (
          <>
            <RouteMap plan={plan} mode={mode} label={`Map of the ${MODE_META[mode].label.toLowerCase()} route from ${data.from} to ${data.to} via ${plan.via}`} />
            <Tabs
              value={mode}
              onValueChange={(v) => {
                setMode(v as RouteMode)
                setStarted(false)
                onModeChange?.(v as RouteMode)
              }}
            >
              <TabsList className="w-full">
                {ROUTE_MODES.map((m) => {
                  const { label, icon: Icon } = MODE_META[m]
                  const p = data.plans[m]
                  return (
                    <TabsTrigger key={m} value={m} disabled={!p} className="min-w-0 px-2">
                      <Icon aria-hidden />
                      <span className="sr-only @sm/answer-card:not-sr-only">{label}</span>
                      {p && (
                        <span className="hidden text-caption text-muted-foreground tabular-nums @xs/answer-card:inline">
                          {p.minutes >= 60 ? `${Math.floor(p.minutes / 60)}h ${p.minutes % 60}m` : `${p.minutes}m`}
                        </span>
                      )}
                    </TabsTrigger>
                  )
                })}
              </TabsList>
              {available.map((m) => (
                <TabsContent key={m} value={m} className="pt-2">
                  <RoutePanel plan={data.plans[m]!} started={started && m === mode} collapsed={collapsedSteps} />
                </TabsContent>
              ))}
            </Tabs>
          </>
        )}
      </AnswerCardBody>
      <AnswerCardFooter aria-live="polite">
        <AnswerCardAction
          variant={started ? "secondary" : "default"}
          aria-pressed={started}
          disabled={!plan}
          onClick={() => {
            setStarted((s) => !s)
            if (!started) onStart?.(mode)
          }}
        >
          {started ? <SquareIcon data-icon="inline-start" aria-hidden className="fill-current" /> : <NavigationIcon data-icon="inline-start" aria-hidden />}
          {started ? "End route" : "Start"}
        </AnswerCardAction>
        {actions}
      </AnswerCardFooter>
    </AnswerCard>
  )
}

export { RouteCard, ROUTE_MODES }
export type { RouteCardProps, RouteData, RoutePlan, RouteStep, RouteSegment, RouteMode, RouteStepKind }
