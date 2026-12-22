"use client"

import * as React from "react"
import { LockIcon, Undo2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type ParameterBase = {
  id: string
  label: string
  /** One plain sentence. It shows at the foot of the panel while the row is in use. */
  hint?: string
  /** Why the control is off, such as "Opus 5.5 does not use this". Its value is not sent. */
  unavailable?: string
  /** Who fixed the value, such as "Set by your workspace". The value still counts. */
  locked?: string
}

type Parameter = ParameterBase &
  (
    | { type: "range"; min: number; max: number; step: number; default: number }
    | { type: "choice"; options: { value: string; label: string }[]; default: string }
    | { type: "switch"; default: boolean }
  )

type ParameterValue = number | string | boolean
type ParameterValues = Record<string, ParameterValue>
type ParameterPreset = { id: string; label: string; values: ParameterValues }

/** Two settings that do not work together. */
type ParameterConflict = {
  ids: string[]
  message: string
  /** Settings that solve it. The label names the result, such as "Use 32,000". */
  fix?: { label: string; values: ParameterValues }
}

type ParameterPanelProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  parameters: Parameter[]
  /** Only what differs from the defaults needs to be here. */
  values: ParameterValues
  onValuesChange: (values: ParameterValues) => void
  /** The defaults count as a preset of their own. Every other preset lists what it changes. */
  presets?: ParameterPreset[]
  conflicts?: ParameterConflict[]
  /** A second set to hold these values against, such as the live version. */
  compare?: { label: string; values: ParameterValues }
  /** Replaces the presets on the right of the title, for example with a model picker. */
  action?: React.ReactNode
  stroke?: boolean
}

const format = (value: number, step: number) => {
  const digits = (String(step).split(".")[1] ?? "").length
  return value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

const clamp = (value: number, { min, max, step }: { min: number; max: number; step: number }) => {
  const snapped = min + Math.round((value - min) / step) * step
  return Number(Math.min(max, Math.max(min, snapped)).toFixed((String(step).split(".")[1] ?? "").length))
}

const valueOf = (parameter: Parameter, values: ParameterValues) => {
  const value = values[parameter.id] ?? parameter.default
  // A model change can shrink the range under a value that was fine before.
  return parameter.type === "range" && typeof value === "number" ? Math.min(parameter.max, Math.max(parameter.min, value)) : value
}

const say = (parameter: Parameter, value: ParameterValue) => {
  if (parameter.type === "range") return format(Number(value), parameter.step)
  if (parameter.type === "choice") return parameter.options.find((option) => option.value === value)?.label ?? String(value)
  return value ? "On" : "Off"
}

type RangeProps = { parameter: Extract<Parameter, { type: "range" }>; value: number; other?: number; disabled: boolean; describedBy: string; onChange: (value: number) => void }

function NumberValue({ parameter, value, disabled, describedBy, onChange }: RangeProps) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const commit = () => {
    const next = draft === null || !draft.trim() ? NaN : Number(draft.replaceAll(",", ""))
    if (!Number.isNaN(next)) onChange(clamp(next, parameter))
    setDraft(null)
  }
  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={`${parameter.label}, exact value`}
      aria-describedby={describedBy}
      disabled={disabled}
      value={draft ?? format(value, parameter.step)}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        const direction = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0
        if (event.key === "Enter") commit()
        else if (event.key === "Escape") setDraft(null)
        else if (direction) {
          event.preventDefault()
          setDraft(null)
          onChange(clamp(value + direction * parameter.step * (event.shiftKey ? 10 : 1), parameter))
        }
      }}
      className="relative h-6 w-[7ch] rounded-xs bg-transparent px-1 text-end text-ui font-medium tabular-nums outline-none hover:bg-card focus-visible:bg-card focus-visible:shadow-focus disabled:hover:bg-transparent"
    />
  )
}

function ParameterRow({
  parameter,
  value,
  other,
  otherLabel,
  conflicted,
  onChange,
  onReset,
}: {
  parameter: Parameter
  value: ParameterValue
  other?: ParameterValue
  otherLabel?: string
  conflicted: boolean
  onChange: (value: ParameterValue) => void
  onReset: () => void
}) {
  const id = React.useId()
  const off = parameter.unavailable !== undefined
  const disabled = off || parameter.locked !== undefined
  const reason = parameter.unavailable ?? parameter.locked
  const changed = !disabled && value !== parameter.default
  const differs = other !== undefined && other !== value && !off
  const range = parameter.type === "range" ? parameter : undefined
  const place = (at: number) => (range ? ((at - range.min) / (range.max - range.min)) * 100 : 0)
  // Keeps a mark at either end clear of the rounded corner.
  const mark = (at: number) => `clamp(8px, ${place(at)}%, calc(100% - 8px))`

  return (
    <div
      role="group"
      aria-labelledby={`${id}label`}
      data-slot="parameter-row"
      data-disabled={disabled || undefined}
      className="group/parameter relative flex min-h-9 min-w-0 flex-wrap items-center gap-x-2 overflow-hidden rounded-sm bg-wash-faint ps-3 pe-1.5 has-[[type=range]:focus-visible]:shadow-focus pointer-coarse:min-h-11"
    >
      {range && (
        <>
          {!off && <span aria-hidden className="absolute inset-y-0 left-0 bg-wash-firm" style={{ width: `${place(Number(value))}%` }} />}
          {/* Marks stop short of the middle, so none of them cuts through the label. */}
          {!disabled && (
            <span aria-hidden className="absolute inset-y-0 flex w-0.5 -translate-x-1/2 flex-col justify-between before:h-1.5 before:rounded-b-full before:bg-ink-64 after:h-1.5 after:rounded-t-full after:bg-ink-64 group-hover/parameter:before:bg-foreground group-hover/parameter:after:bg-foreground" style={{ left: mark(Number(value)) }} />
          )}
          {!disabled && value !== range.default && <span aria-hidden className="absolute bottom-0 h-1 w-px bg-ink-52" style={{ left: mark(range.default) }} />}
          {differs && <span aria-hidden className="absolute top-0 size-1.5 -translate-x-1/2 bg-ink-52 [clip-path:polygon(0_0,100%_0,50%_100%)]" style={{ left: mark(Number(other)) }} />}
          {/* The native slider fills the row, so dragging, arrow keys and screen readers all come from the browser. */}
          <input
            type="range"
            min={range.min}
            max={range.max}
            step={range.step}
            value={Number(value)}
            disabled={disabled}
            aria-label={parameter.label}
            aria-valuetext={say(parameter, value)}
            aria-describedby={`${id}hint`}
            onChange={(event) => onChange(clamp(event.target.valueAsNumber, range))}
            className="absolute inset-0 m-0 size-full cursor-ew-resize appearance-none bg-transparent opacity-0 disabled:cursor-default [&::-moz-range-thumb]:w-0.5 [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:h-11 [&::-webkit-slider-thumb]:w-0.5 [&::-webkit-slider-thumb]:appearance-none"
          />
        </>
      )}
      <span className="pointer-events-none relative flex min-w-0 flex-1 basis-24 flex-col py-1.5">
        <span id={`${id}label`} className={cn("truncate text-ui font-medium", off && "text-ink-64")}>
          {parameter.label}
        </span>
        {reason && <span className="text-caption text-ink-3">{reason}</span>}
      </span>
      <span id={`${id}hint`} hidden>
        {[parameter.hint, reason].filter(Boolean).join(" ")}
      </span>
      <span className="pointer-events-none relative ms-auto flex shrink-0 items-center gap-1 py-0.5 *:pointer-events-auto">
        {conflicted && <StatusIcon aria-hidden status="warning" className="size-4" />}
        {differs && (
          <span className="pointer-events-none! rounded-xs px-1 text-caption text-ink-3 tabular-nums">
            <span className="sr-only">{otherLabel} </span>
            {say(parameter, other)}
          </span>
        )}
        {changed && (
          <Button type="button" variant="ghost" size="icon-xs" aria-label={`Reset ${parameter.label} to ${say(parameter, parameter.default)}`}
            onClick={(event) => {
              // The button leaves with the change, so the focus goes to the control it reset.
              event.currentTarget.closest("[data-slot=parameter-row]")?.querySelector<HTMLElement>("input[type=range],[role=switch],[data-slot=toggle-group-item]")?.focus()
              onReset()
            }}
            className="text-ink-3 hover:bg-card hover:text-foreground"
          >
            <Undo2Icon aria-hidden />
          </Button>
        )}
        {parameter.locked && <LockIcon aria-hidden className="mx-1 size-3.5 text-ink-3" />}
        {!off && range && <NumberValue parameter={range} value={Number(value)} disabled={disabled} describedBy={`${id}hint`} onChange={onChange} />}
        {!off && parameter.type === "switch" && (
          <Switch size="sm" className="mx-1" checked={Boolean(value)} disabled={disabled} aria-labelledby={`${id}label`} aria-describedby={`${id}hint`} onCheckedChange={(checked) => onChange(checked)} />
        )}
        {!off && parameter.type === "choice" && (
          <ToggleGroup
            size="sm"
            aria-labelledby={`${id}label`}
            aria-describedby={`${id}hint`}
            value={[String(value)]}
            disabled={disabled}
            onValueChange={(next) => next[0] && onChange(next[0])}
            className="-me-1 bg-transparent!"
          >
            {parameter.options.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value} className="px-2">
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </span>
    </div>
  )
}

function ParameterPanel({
  title = "Parameters",
  parameters,
  values,
  onValuesChange,
  presets = [],
  conflicts = [],
  compare,
  action,
  stroke = true,
  className,
  ...props
}: ParameterPanelProps) {
  const heading = React.useId()
  const root = React.useRef<HTMLElement>(null)
  const [active, setActive] = React.useState<string | null>(null)
  const live = parameters.filter((parameter) => !parameter.unavailable && !parameter.locked)
  const changed = live.filter((parameter) => valueOf(parameter, values) !== parameter.default)
  const hint = parameters.find((parameter) => parameter.id === active)?.hint
  const fixed = Object.fromEntries(parameters.filter((parameter) => !live.includes(parameter) && parameter.id in values).map((parameter) => [parameter.id, values[parameter.id]]))
  const all = [{ id: "default", label: "Default", values: {} as ParameterValues }, ...presets]
  const preset = all.find((entry) => live.every((parameter) => valueOf(parameter, values) === valueOf(parameter, entry.values)))
  const differing = compare ? parameters.filter((parameter) => !parameter.unavailable && valueOf(parameter, values) !== valueOf(parameter, compare.values)).length : 0

  const change = (id: string, value: ParameterValue) => onValuesChange({ ...values, [id]: value })
  // For buttons that disappear with the change they make.
  const settle = (next: ParameterValues) => {
    root.current?.focus()
    onValuesChange(next)
  }
  const reset = (id: string) => {
    const next = { ...values }
    delete next[id]
    onValuesChange(next)
  }
  const label = compare ? (differing ? `${differing} ${differing === 1 ? "differs" : "differ"} from ${compare.label}` : `Same as ${compare.label}`) : changed.length ? `${changed.length} changed from default` : "All at their default"

  return (
    <section ref={root} tabIndex={-1} data-slot="parameter-panel" aria-labelledby={heading} className={cn("@container flex w-full min-w-0 flex-col gap-3 rounded-lg bg-card p-3 outline-none", stroke && "shadow-ring", className)} {...props}>
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2 ps-1">
        <h3 id={heading} className="min-w-0 truncate text-label font-medium">
          {title}
        </h3>
        {action ??
          (presets.length > 0 && (
            <ToggleGroup
              size="sm"
              aria-label="Preset"
              value={preset ? [preset.id] : []}
              onValueChange={(next) => {
                const chosen = all.find((entry) => entry.id === next[0])
                if (chosen) onValuesChange({ ...fixed, ...chosen.values })
              }}
            >
              {all.map((entry) => (
                <ToggleGroupItem key={entry.id} value={entry.id}>
                  {entry.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ))}
      </div>
      <div className="flex flex-col gap-1.5" onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)}>
        {parameters.map((parameter) => (
          <div key={parameter.id} onPointerEnter={() => setActive(parameter.id)} onFocus={() => setActive(parameter.id)}>
            <ParameterRow
              parameter={parameter}
              value={valueOf(parameter, values)}
              other={compare ? valueOf(parameter, compare.values) : undefined}
              otherLabel={compare?.label}
              conflicted={conflicts.some((conflict) => conflict.ids.includes(parameter.id))}
              onChange={(value) => change(parameter.id, value)}
              onReset={() => reset(parameter.id)}
            />
          </div>
        ))}
      </div>
      <div role="status" className="flex flex-col gap-1.5 empty:hidden">
        {conflicts.map((conflict) => (
          <div key={conflict.message} className="flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-sm bg-[color-mix(in_srgb,var(--pt-warn)_12%,var(--card))] py-1.5 ps-3 pe-1.5 text-ui">
            <span className="min-w-0 flex-1 basis-48 py-1">{conflict.message}</span>
            {conflict.fix && (
              <Button type="button" variant="outline" size="sm" onClick={() => conflict.fix && settle({ ...values, ...conflict.fix.values })}>
                {conflict.fix.label}
              </Button>
            )}
          </div>
        ))}
      </div>
      <div className="flex min-h-8 items-center justify-between gap-3 ps-1 text-caption text-muted-foreground">
        <p className="min-w-0">{hint ?? label}</p>
        {changed.length > 0 && (
          <Button type="button" variant="ghost" size="sm" onClick={() => settle(fixed)}>
            Reset all
          </Button>
        )}
      </div>
    </section>
  )
}

export { ParameterPanel }
export type { Parameter, ParameterConflict, ParameterPanelProps, ParameterPreset, ParameterValue, ParameterValues }
