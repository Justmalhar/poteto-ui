"use client"

import * as React from "react"
import { ShieldIcon, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { NumberTicker } from "@/components/ai/number-ticker"

type PolicyLevel = {
  value: string
  label: string
  /** What this level catches, shown in the menu. */
  description?: string
  /** Share of traffic the policy acts on at this level, as a fraction. */
  share: number
}

type PolicyToggleCardProps = Omit<React.ComponentProps<"div">, "title" | "children"> & {
  title: string
  description?: string
  icon?: LucideIcon
  enabled?: boolean
  defaultEnabled?: boolean
  onEnabledChange?: (enabled: boolean) => void
  /** Sensitivity levels, loosest first. */
  levels: PolicyLevel[]
  sensitivity?: string
  defaultSensitivity?: string
  onSensitivityChange?: (value: string) => void
  /** Requests a day the share applies to, for an estimate in requests. */
  requestsPerDay?: number
  /** What the policy does to traffic it catches, such as "Redacts" or "Blocks". */
  verb?: string
  /** Marks the card as changed since the last save. */
  changed?: boolean
  /** A hairline ring, for a card on a same-tone background. */
  stroke?: boolean
  /** Extra settings shown under the controls while the policy is on. */
  children?: React.ReactNode
}

const num = new Intl.NumberFormat("en-US")
const PCT = { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 } as const

function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = React.useState(initial)
  const set = (next: T) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  return [value ?? inner, set] as const
}

function PolicyToggleCard({
  title,
  description,
  icon: Icon = ShieldIcon,
  enabled: enabledProp,
  defaultEnabled = true,
  onEnabledChange,
  levels,
  sensitivity: sensitivityProp,
  defaultSensitivity,
  onSensitivityChange,
  requestsPerDay,
  verb = "Flags",
  changed = false,
  stroke = false,
  className,
  children,
  ...props
}: PolicyToggleCardProps) {
  const titleId = React.useId()
  const selectId = React.useId()
  const [enabled, setEnabled] = useControllable(enabledProp, defaultEnabled, onEnabledChange)
  const [sensitivity, setSensitivity] = useControllable(sensitivityProp, defaultSensitivity ?? levels[Math.floor(levels.length / 2)]?.value ?? "", onSensitivityChange)
  const level = levels.find((l) => l.value === sensitivity) ?? levels[0]
  const share = enabled && level ? level.share : 0
  const max = Math.max(...levels.map((l) => l.share), 0.0001)

  return (
    <div
      data-slot="policy-toggle-card"
      data-enabled={enabled || undefined}
      aria-labelledby={titleId}
      role="group"
      className={cn("@container/policy flex min-w-0 flex-col gap-4 rounded-lg bg-card p-4", stroke && "shadow-ring", className)}
      {...props}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-sm transition-colors duration-[160ms] motion-reduce:transition-none [&_svg]:size-[18px]",
            enabled ? "bg-primary text-primary-foreground" : "bg-wash text-ink-3",
          )}
        >
          <Icon />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h3 id={titleId} className="truncate text-label font-medium">
              {title}
            </h3>
            {changed && <Badge variant="warn" className="-my-0.5">Unsaved</Badge>}
          </div>
          {description && <p className="mt-0.5 text-caption text-muted-foreground text-pretty">{description}</p>}
        </div>
        <Switch checked={enabled} onCheckedChange={setEnabled} aria-labelledby={titleId} className="mt-1" />
      </div>

      <div className={cn("grid items-end gap-3 transition-opacity duration-[220ms] motion-reduce:transition-none @sm/policy:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]", !enabled && "opacity-60")}>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={selectId} className="text-caption text-muted-foreground">
            Sensitivity
          </label>
          <Select items={levels} value={sensitivity} onValueChange={(v) => v && setSensitivity(v as string)} disabled={!enabled}>
            <SelectTrigger id={selectId} size="sm" className="w-full disabled:opacity-100">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="min-w-64 data-[side=none]:min-w-64">
              {levels.map((l) => (
                <SelectItem key={l.value} value={l.value} className="h-auto py-2">
                  <span className="flex flex-col">
                    <span>{l.label}</span>
                    {l.description && <span className="text-caption font-normal text-muted-foreground">{l.description}</span>}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2 text-caption">
            <span className="text-muted-foreground">{enabled ? `${verb} about` : "Off"}</span>
            <span className="min-w-0 truncate text-right text-muted-foreground tabular-nums">
              {enabled && requestsPerDay !== undefined ? `${num.format(Math.round(share * requestsPerDay))} requests a day` : enabled ? "of traffic" : "Nothing is checked"}
            </span>
          </div>
          <div className="flex items-center gap-3 @sm/policy:h-8">
            <NumberTicker value={share} format={PCT} className="w-14 shrink-0 text-label font-medium" />
            <div aria-hidden className="relative h-1.5 flex-1 rounded-full bg-track">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-foreground transition-[width] duration-[420ms] ease-fold motion-reduce:transition-none"
                style={{ width: `${(share / max) * 100}%` }}
              />
              {levels.map((l) => (
                <span key={l.value} className="absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-card" style={{ left: `calc(${(l.share / max) * 100}% - 3px)` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
      {enabled && children}
    </div>
  )
}

export { PolicyToggleCard }
export type { PolicyLevel, PolicyToggleCardProps }
