"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { NumberTicker } from "@/components/ai/number-ticker"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type RouterModel = { id: string; name: string; price: number; quality: number; color?: string }
type RouterSplit = Record<string, number>
type RouterPreset = { id: string; label: string; split: RouterSplit }

const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]

// Sets one model's share and spreads the rest over the others by their current weight,
// rounding by largest remainder so the integers always sum to 100.
function rebalance(split: RouterSplit, ids: string[], id: string, share: number): RouterSplit {
  const v = Math.max(0, Math.min(100, Math.round(share)))
  const others = ids.filter((m) => m !== id)
  const weight = others.reduce((sum, m) => sum + (split[m] ?? 0), 0)
  const raw = others.map((m) => ((100 - v) * (weight ? (split[m] ?? 0) / weight : 1 / others.length)))
  const floors = raw.map(Math.floor)
  let left = 100 - v - floors.reduce((a, b) => a + b, 0)
  raw
    .map((r, i) => [r - floors[i], i] as const)
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left-- > 0) floors[i]++
    })
  return Object.fromEntries([[id, v], ...others.map((m, i) => [m, floors[i]])])
}

type ModelRouterProps = Omit<React.ComponentProps<"div">, "defaultValue"> & {
  models: RouterModel[]
  presets?: RouterPreset[]
  split?: RouterSplit
  defaultSplit?: RouterSplit
  onSplitChange?: (split: RouterSplit) => void
  stroke?: boolean
}

function ModelRouter({ models, presets = [], split: splitProp, defaultSplit, onSplitChange, stroke = true, className, ...props }: ModelRouterProps) {
  const ids = models.map((m) => m.id)
  const [inner, setInner] = React.useState<RouterSplit>(() => defaultSplit ?? presets[0]?.split ?? rebalance({}, ids, ids[0], 100 / ids.length))
  const split = splitProp ?? inner
  const [source, setSource] = React.useState<"preset" | "manual">("preset")
  const [hover, setHover] = React.useState<string | null>(null)
  const preset = presets.find((p) => ids.every((id) => (p.split[id] ?? 0) === (split[id] ?? 0)))?.id ?? ""
  // The gap belongs to the later of two shares, so a model at 0% leaves none behind.
  const firstShown = models.findIndex((m) => (split[m.id] ?? 0) > 0)
  const color = (m: RouterModel, i: number) => m.color ?? PALETTE[i % PALETTE.length]
  const price = models.reduce((sum, m) => sum + ((split[m.id] ?? 0) / 100) * m.price, 0)
  const quality = models.reduce((sum, m) => sum + ((split[m.id] ?? 0) / 100) * m.quality, 0)

  const commit = (next: RouterSplit, from: "preset" | "manual") => {
    setSource(from)
    setInner(next)
    onSplitChange?.(next)
  }
  // Presets fold the bar slowly; dragging a slider has to follow the thumb.
  const motionClass = source === "preset" ? "duration-[820ms] ease-fold" : "duration-[160ms] ease-out-soft"

  return (
    <div data-slot="model-router" className={cn("@container flex w-full min-w-0 flex-col gap-4 rounded-lg bg-card p-4", stroke && "shadow-ring", className)} {...props}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="text-label font-medium text-foreground">Routing</p>
        {presets.length > 0 && (
          <ToggleGroup
            aria-label="Routing preset"
            value={preset ? [preset] : []}
            onValueChange={(v) => {
              const next = presets.find((p) => p.id === v[0])
              if (next) commit(next.split, "preset")
            }}
          >
            {presets.map((p) => (
              <ToggleGroupItem key={p.id} value={p.id} size="sm">
                {p.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-md bg-wash-faint p-3">
          <p className="text-caption font-medium text-muted-foreground">Projected price</p>
          <p className="mt-1 text-heading font-medium text-foreground">
            <NumberTicker value={price} format={{ style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
            <span className="block text-caption font-medium tracking-normal text-muted-foreground @md:ms-1 @md:inline">per 1M tokens</span>
          </p>
        </div>
        <div className="rounded-md bg-wash-faint p-3">
          <p className="text-caption font-medium text-muted-foreground">Quality score</p>
          <p className="mt-1 text-heading font-medium text-foreground">
            <NumberTicker value={quality} format={{ maximumFractionDigits: 0 }} />
            <span className="block text-caption font-medium tracking-normal text-muted-foreground @md:ms-1 @md:inline">of 100</span>
          </p>
        </div>
      </div>
      <div
        role="img"
        aria-label={`Traffic split: ${models.map((m) => `${m.name} ${split[m.id] ?? 0}%`).join(", ")}`}
        onPointerLeave={() => setHover(null)}
        className="flex h-3 w-full overflow-hidden rounded-full"
      >
        {models.map((m, i) => (
          <span
            key={m.id}
            data-dim={(hover && hover !== m.id) || undefined}
            onPointerEnter={() => setHover(m.id)}
            className={cn("h-full min-w-0 basis-0 transition-[flex-grow,margin,opacity] data-dim:opacity-[0.22] motion-reduce:transition-none", motionClass)}
            style={{ flexGrow: split[m.id] ?? 0, marginInlineStart: i > firstShown && (split[m.id] ?? 0) > 0 ? 2 : 0, background: color(m, i) }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-1">
        {models.map((m, i) => (
          <li
            key={m.id}
            data-dim={(hover && hover !== m.id) || undefined}
            onPointerEnter={() => setHover(m.id)}
            onPointerLeave={() => setHover(null)}
            className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-sm py-1 transition-opacity duration-[160ms] data-dim:opacity-[0.22] motion-reduce:transition-none @md:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_3rem]"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: color(m, i) }} />
              <span className="truncate text-ui font-medium text-foreground">{m.name}</span>
              <span className="shrink-0 font-mono text-caption text-muted-foreground tabular-nums">${m.price.toFixed(2)}</span>
            </div>
            <span className="text-end font-mono text-caption text-foreground tabular-nums @md:order-last">{split[m.id] ?? 0}%</span>
            <Slider
              value={[split[m.id] ?? 0]}
              onValueChange={(v) => commit(rebalance(split, ids, m.id, Array.isArray(v) ? v[0] : v), "manual")}
              aria-label={`${m.name} share of traffic`}
              getAriaValueText={(value) => `${value}%`}
              className="col-span-2 @md:col-span-1"
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export { ModelRouter, rebalance }
export type { ModelRouterProps, RouterModel, RouterSplit, RouterPreset }
