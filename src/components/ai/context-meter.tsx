"use client"

// Ported from bencho blocks/context-meter (MIT, Lorenzo Cabra) into Tailwind and Poteto tokens.

import * as React from "react"
import { AnimatePresence, motion, stagger, useAnimate, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

type ContextKind = {
  id: string
  name: string
  /** Thousands of tokens. */
  k: number
  /** Size after Compact, in thousands. Kinds without it keep their size. */
  compactTo?: number
  /** Any CSS color. Defaults to the chart series by position. */
  color?: string
}

const DEFAULT_KINDS: ContextKind[] = [
  { id: "chat", name: "Chat", k: 108.6, compactTo: 30.4 },
  { id: "files", name: "Files", k: 46.1 },
  { id: "tools", name: "Tools", k: 12.8 },
  { id: "system", name: "System", k: 4.2 },
  { id: "memory", name: "Memory", k: 3.9 },
]

const MONO = [100, 76, 54, 36, 22]
const SQUEEZE = [0.33, 0, 0.2, 1] as const
const GROW = [0.34, 1.2, 0.64, 1] as const
const DRAIN = [0.55, 0, 0.75, 0.4] as const
const COLS = 20
const ROWS = 10
const RIPPLE = 220

const kindColor = (kind: ContextKind, index: number, mono: boolean) =>
  kind.color && !mono
    ? kind.color
    : mono
      ? `color-mix(in srgb, var(--foreground) ${MONO[index % MONO.length]}%, var(--card))`
      : `var(--chart-${(index % 5) + 1})`

const fmt = (k: number) => `${k.toFixed(1)}K`

function Roll({ text, up }: { text: string; up: boolean }) {
  const reduce = useReducedMotion()
  const chars = text.split("")
  return (
    <span className="flex leading-none" aria-hidden>
      {chars.map((char, i) => {
        // Keyed by place from the right so a new leading digit leaves the others still.
        const place = chars.length - 1 - i
        if (!/[0-9]/.test(char)) return <span key={`s${place}`} className="leading-[1.15em]">{char}</span>
        return (
          <span key={`p${place}`} className="relative inline-block h-[1.15em] overflow-hidden">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={char}
                className="block leading-[1.15em]"
                initial={reduce ? { opacity: 0 } : { y: up ? "0.18em" : "-0.18em", opacity: 0, filter: "blur(2px)" }}
                animate={{ y: "0em", opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(2px)", transition: { duration: 0.16 } }}
                transition={reduce ? { duration: 0.16 } : { duration: 0.5, ease: [0.34, 1.45, 0.64, 1], delay: i * 0.07 }}
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        )
      })}
    </span>
  )
}

type ContextMeterProps = Omit<React.ComponentProps<"div">, "style"> & {
  kinds?: ContextKind[]
  /** Window size in thousands of tokens. */
  window?: number
  variant?: "bar" | "field"
  mono?: boolean
  stroke?: boolean
  title?: string
  /** Hide the Compact action. */
  readOnly?: boolean
  compacted?: boolean
  onCompactedChange?: (compacted: boolean) => void
}

function ContextMeter({
  kinds = DEFAULT_KINDS,
  window: size = 200,
  variant = "bar",
  mono = false,
  stroke = true,
  title = "Context",
  readOnly = false,
  compacted: compactedProp,
  onCompactedChange,
  className,
  ...props
}: ContextMeterProps) {
  const reduce = useReducedMotion()
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const [innerCompacted, setInnerCompacted] = React.useState(false)
  const compacted = compactedProp ?? innerCompacted
  const [hot, setHot] = React.useState<string | null>(null)
  const [moved, setMoved] = React.useState(false)

  // Biggest first as it stands before compacting, fixed so Compact squeezes in place instead of reshuffling.
  const order = React.useMemo(() => kinds.map((_, i) => i).sort((a, b) => kinds[b].k - kinds[a].k), [kinds])
  const sizes = kinds.map((kind) => (compacted && kind.compactTo !== undefined ? kind.compactTo : kind.k))
  const used = sizes.reduce((a, b) => a + b, 0)
  const full = used >= size
  const hotIndex = hot ? kinds.findIndex((kind) => kind.id === hot) : -1
  const target = hotIndex >= 0 ? sizes[hotIndex] : used

  // The roll direction follows the last change of target, kept as state so render stays pure.
  const [roll, setRoll] = React.useState({ target, up: true })
  if (target !== roll.target) setRoll({ target, up: target > roll.target })
  const up = target !== roll.target ? target > roll.target : roll.up

  const owners = React.useMemo(() => {
    const build = (compact: boolean) => {
      const out: (number | null)[] = []
      const total = COLS * ROWS
      for (const i of order) {
        const kind = kinds[i]
        const k = compact && kind.compactTo !== undefined ? kind.compactTo : kind.k
        for (let j = 0; j < Math.round((k / size) * total) && out.length < total; j++) out.push(i)
      }
      while (out.length < total) out.push(null)
      return out
    }
    const before = build(false)
    const after = build(true)
    const first = before.findIndex((o, i) => o !== after[i])
    const lastChanged = before.reduce<number>((l, o, i) => (o !== after[i] ? i : l), first)
    const delay = before.map((o, i) =>
      o !== after[i] ? Math.round(((i - first) / (lastChanged - first || 1)) * RIPPLE) : 0
    )
    return { before, after, delay }
  }, [kinds, order, size])

  const toggle = () => {
    const next = !compacted
    setMoved(true)
    if (compactedProp === undefined) setInnerCompacted(next)
    onCompactedChange?.(next)
    if (reduce) return
    const press = { duration: 0.76, ease: SQUEEZE, times: [0, 0.38, 0.72, 1] }
    if (variant === "bar") {
      animate("[data-seg]:not([data-squeeze])", { scaleY: [1, 0.93, 1.03, 1] }, { ...press, delay: stagger(0.055) })
      animate("[data-seg][data-squeeze]", { scaleY: [1, 0.78, 1.03, 1] }, press)
    } else {
      animate("[data-field]", { scale: [1, 0.965, 1.01, 1] }, press)
    }
  }

  const color = (index: number | null) =>
    index === null ? "color-mix(in srgb, var(--foreground) 8%, var(--card))" : kindColor(kinds[index], index, mono)

  return (
    <div
      ref={scope}
      data-slot="context-meter"
      data-hot={hot ?? undefined}
      onPointerLeave={() => setHot(null)}
      className={cn("w-[309px] max-w-full rounded-lg bg-card p-4 text-card-foreground select-none", stroke && "shadow-ring", className)}
      {...props}
    >
      <div className="flex items-center justify-between">
        <span className="text-title font-medium">{title}</span>
        {!readOnly && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-quiet={compacted || undefined}
            onClick={toggle}
            onPointerEnter={() => setHot(null)}
            className="bg-wash-firm text-ui hover:bg-wash-on data-quiet:bg-wash-faint data-quiet:text-ink-64 data-quiet:hover:bg-wash"
          >
            {compacted ? "Undo" : "Compact"}
          </Button>
        )}
      </div>

      <div className="mt-3 mb-4 flex items-baseline gap-1.5" aria-live="polite">
        <span className="relative text-figure font-medium">
          <span className="sr-only">{`${fmt(target)} ${hotIndex >= 0 ? kinds[hotIndex].name : `of ${size}K tokens`}`}</span>
          <Roll text={fmt(target)} up={up} />
        </span>
        <span className="text-ui text-muted-foreground" aria-hidden>
          {hotIndex >= 0 ? kinds[hotIndex].name : `of ${size}K`}
        </span>
      </div>

      {variant === "bar" ? (
        <div className="flex h-10 gap-[3px]" aria-hidden>
          {order.map((i, n) => (
            <i
              key={kinds[i].id}
              data-seg
              data-squeeze={kinds[i].compactTo !== undefined || undefined}
              data-dim={(hot !== null && kinds[i].id !== hot) || undefined}
              onPointerEnter={() => setHot(kinds[i].id)}
              className={cn(
                "block min-w-[3px] basis-0 transition-[flex-grow,opacity] duration-[820ms,220ms] ease-fold motion-reduce:duration-[1ms,160ms] data-dim:opacity-[0.22]",
                n === 0 && "rounded-l-xs",
                full && n === order.length - 1 && "rounded-r-xs"
              )}
              style={{ flexGrow: sizes[i], background: color(i) }}
            />
          ))}
          <i
            data-dim={hot !== null || undefined}
            onPointerEnter={() => setHot(null)}
            className={cn("block min-w-[3px] basis-0 rounded-r-xs bg-track transition-[flex-grow,opacity] duration-[820ms,220ms] ease-fold motion-reduce:duration-[1ms,160ms] data-dim:opacity-[0.22]", full && "hidden")}
            style={{ flexGrow: Math.max(size - used, 0) }}
          />
        </div>
      ) : (
        <div
          data-field
          aria-hidden
          className="grid grid-flow-col justify-center gap-[3px]"
          style={{ gridTemplateRows: `repeat(${ROWS}, 11px)`, gridTemplateColumns: `repeat(${COLS}, 11px)` }}
        >
          {(compacted ? owners.after : owners.before).map((o, i) => {
            // A dot that changes kind never blends two colors: the new one grows over the old, or the old drains away.
            const was = (compacted ? owners.before : owners.after)[i]
            const swap = moved && !reduce && was !== o
            const fill = o !== null
            return (
              <i
                key={i}
                data-dim={(hot !== null && (o === null || kinds[o].id !== hot)) || undefined}
                onPointerEnter={() => setHot(o === null ? null : kinds[o].id)}
                className="relative block rounded-dot transition-opacity duration-[220ms] motion-reduce:duration-[160ms] data-dim:opacity-[0.22]"
                style={{ background: color(swap && fill ? was : o) }}
              >
                {swap && (
                  <motion.i
                    key={compacted ? "a" : "b"}
                    className="absolute inset-0 block rounded-[inherit]"
                    style={{ background: color(fill ? o : was) }}
                    initial={{ scale: fill ? 0 : 1 }}
                    animate={{ scale: fill ? 1 : 0 }}
                    transition={{
                      duration: fill ? 0.34 : 0.24,
                      ease: fill ? GROW : DRAIN,
                      delay: owners.delay[i] / 1000,
                    }}
                  />
                )}
              </i>
            )
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {order.map((i) => (
          <button
            key={kinds[i].id}
            type="button"
            data-on={hot === kinds[i].id || undefined}
            onPointerEnter={() => setHot(kinds[i].id)}
            onFocus={() => setHot(kinds[i].id)}
            onBlur={() => setHot(null)}
            className="inline-flex h-8 items-center gap-2 rounded-full bg-wash px-3 text-ui font-medium text-foreground outline-none transition-[background-color,scale] duration-[160ms,260ms] ease-spring focus-visible:shadow-focus data-on:scale-[0.975] data-on:bg-wash-on"
          >
            <i aria-hidden className="block size-2 rounded-dot" style={{ background: color(i) }} />
            {kinds[i].name}
          </button>
        ))}
      </div>
    </div>
  )
}

type ContextRingProps = {
  /** Thousands of tokens used. */
  used: number
  window?: number
  size?: number
  /** Shows the percentage beside the ring, inside the same button and tooltip. */
  showPercent?: boolean
  className?: string
}

// The shortest arc drawn for any usage above zero, as a share of the ring, so 1% reads as a gauge tick, not a stray dot.
const MIN_ARC = 0.1

function ContextRing({ used, window: total = 200, size = 16, showPercent = false, className }: ContextRingProps) {
  const ratio = Math.min(Math.max(used / total, 0), 1)
  const percent = Math.round(ratio * 100)
  const r = 6
  const c = 2 * Math.PI * r
  const arc = ratio > 0 ? Math.max(ratio, MIN_ARC) * c : 0
  const tone = ratio >= 0.95 ? "stroke-destructive" : ratio >= 0.8 ? "stroke-warn" : "stroke-foreground"
  const label = `${percent}% of context used, ${fmt(used)} of ${total}K tokens`
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size={showPercent ? "sm" : "icon"}
            aria-label={label}
            className={cn("text-ink-3", showPercent && "gap-1 px-1.5 text-caption font-medium tabular-nums text-ink-64", className)}
          />
        }
      >
        <svg viewBox="0 0 16 16" style={{ width: size, height: size }} className="shrink-0 -rotate-90" aria-hidden>
          <circle cx="8" cy="8" r={r} fill="none" strokeWidth="2" className="stroke-rule" />
          {arc > 0 && (
            <circle
              cx="8"
              cy="8"
              r={r}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={`${arc} ${c}`}
              className={cn("transition-[stroke-dasharray,stroke] duration-[820ms] ease-fold motion-reduce:duration-[1ms]", tone)}
            />
          )}
        </svg>
        {showPercent && <span aria-hidden>{percent}%</span>}
      </TooltipTrigger>
      <TooltipContent>
        <span className="tabular-nums">{fmt(used)}</span> of {total}K tokens
      </TooltipContent>
    </Tooltip>
  )
}

export { ContextMeter, ContextRing }
export type { ContextKind, ContextMeterProps, ContextRingProps }
