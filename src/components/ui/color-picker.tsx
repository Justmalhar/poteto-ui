"use client"

import * as React from "react"
import { CheckIcon, PipetteIcon, PlusIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { clamp, contrast, hsvToRgb, keepHue, nearestReadable, parseHex, toHex, type Hsva } from "@/components/ui/color-picker-color"
import { CopyButton } from "@/components/ui/copy-button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { StatusIcon } from "@/components/ui/status-icon"

type ColorSwatch = { value: string; label: string }

type ColorPickerProps = Omit<React.ComponentProps<"div">, "defaultValue"> & {
  /** Hex, with or without opacity. */
  value?: string
  defaultValue?: string
  /** Six digits, or eight when the color is see-through. */
  onValueChange?: (value: string) => void
  /** Adds an opacity strip. */
  alpha?: boolean
  swatches?: ColorSwatch[]
  /** Adds a button after the swatches that saves the color. */
  onSave?: (value: string) => void
  /** The background this color will sit on. Shows whether text in it can be read. */
  contrastWith?: ColorSwatch
}

type EyeDropperConstructor = new () => { open: () => Promise<{ sRGBHex: string }> }

const noChange = () => () => {}
const canPick = () => "EyeDropper" in window

const CHECKS = "repeating-conic-gradient(var(--color-rule) 0% 25%, var(--card) 0% 50%) 0 0 / 8px 8px"
const HUES = `linear-gradient(to right, ${Array.from({ length: 7 }, (_, i) => `hsl(${i * 60} 100% 50%) calc(10px + (100% - 20px) * ${i / 6})`).join(", ")})`
const thumb = "pointer-events-none absolute size-5 -translate-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.24),inset_0_0_0_1px_rgb(0_0_0/0.16)] transition-[scale] duration-[160ms] ease-out-soft group-active/drag:motion-safe:scale-[1.15]"

/** Pointer handlers that report where the pointer is inside `inset`, 0 to 1 on each axis. */
function useDrag(onMove: (x: number, y: number) => void, inset = 0) {
  const move = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect()
    onMove(clamp((event.clientX - box.left - inset) / (box.width - inset * 2)), clamp((event.clientY - box.top) / box.height))
  }
  return {
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      move(event)
    },
    onPointerMove: (event: React.PointerEvent) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event)
    },
  }
}

type StripProps = { label: string; value: number; max: number; text: string; track: string; fill: string; onChange: (value: number) => void }

function Strip({ label, value, max, text, track, fill, onChange }: StripProps) {
  const drag = useDrag((x) => onChange(Math.round(x * max)), 10)
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-valuetext={text}
      {...drag}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 10 : 1
        const next = { ArrowLeft: value - step, ArrowDown: value - step, ArrowRight: value + step, ArrowUp: value + step, PageDown: value - 10, PageUp: value + 10, Home: 0, End: max }[event.key]
        if (next === undefined) return
        event.preventDefault()
        onChange(clamp(Math.round(next), 0, max))
      }}
      style={{ background: track }}
      className="group/drag relative h-4 cursor-pointer touch-none rounded-full shadow-ring-inset outline-none after:absolute after:-inset-y-1.5 after:inset-x-0 focus-visible:shadow-focus pointer-coarse:after:-inset-y-3.5"
    >
      <span className={thumb} style={{ top: "50%", left: `calc(10px + (100% - 20px) * ${value / max})`, background: fill }} />
    </div>
  )
}

function ColorPicker({ value, defaultValue = "#3d7bff", onValueChange, alpha = false, swatches, onSave, contrastWith, className, ...props }: ColorPickerProps) {
  const [state, setState] = React.useState<Hsva>(() => parseHex(value ?? defaultValue) ?? { h: 0, s: 0, v: 0, a: 1 })
  const [draft, setDraft] = React.useState<string | null>(null)
  const pickable = React.useSyncExternalStore(noChange, canPick, () => false)

  // The hex cannot hold a hue for a grey, so the last one is kept here and only the rest follows `value`.
  const outside = value === undefined ? null : parseHex(value)
  const color = outside && toHex(outside) !== toHex(state) ? keepHue(outside, state) : state
  const hex = toHex(color)
  const solid = toHex({ ...color, a: 1 })
  const wrong = draft !== null && draft !== "" && !/^\s*#?[\da-f]{0,8}\s*$/i.test(draft)

  const set = (change: Partial<Hsva>) => {
    const next = { ...color, ...change, a: alpha ? (change.a ?? color.a) : 1 }
    setState(next)
    if (toHex(next) !== hex) onValueChange?.(toHex(next))
  }
  const take = (text: string) => {
    const next = parseHex(text)
    if (next) set(keepHue(next, color))
  }

  const [saturation, brightness] = [Math.round(color.s * 100), Math.round(color.v * 100)]
  const area = useDrag((x, y) => set({ s: x, v: 1 - y }))

  return (
    <div data-slot="color-picker" className={cn("flex w-full max-w-[288px] flex-col gap-3", className)} {...props}>
      <div
        role="slider"
        aria-roledescription="2D slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={saturation}
        aria-valuetext={`Saturation ${saturation}%, brightness ${brightness}%`}
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
        {...area}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 10 : 1
          const [s, v] = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step], PageUp: [0, 10], PageDown: [0, -10], Home: [-100, 0], End: [100, 0] }[event.key] ?? [0, 0]
          if (!s && !v) return
          event.preventDefault()
          set({ s: clamp((saturation + s) / 100), v: clamp((brightness + v) / 100) })
        }}
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(${color.h} 100% 50%)` }}
        className="group/drag relative h-40 cursor-crosshair touch-none rounded-md outline-none focus-visible:shadow-focus"
      >
        <span className={thumb} style={{ left: `${color.s * 100}%`, top: `${(1 - color.v) * 100}%`, background: solid }} />
      </div>

      <div className="flex flex-col gap-3 py-0.5">
        <Strip label="Hue" value={color.h} max={360} text={`${Math.round(color.h)} degrees`} track={HUES} fill={toHex({ h: color.h, s: 1, v: 1, a: 1 })} onChange={(h) => set({ h })} />
        {alpha && (
          <Strip
            label="Opacity"
            value={color.a * 100}
            max={100}
            text={`${Math.round(color.a * 100)}%`}
            track={`linear-gradient(to right, transparent 10px, ${solid} calc(100% - 10px)), ${CHECKS}`}
            fill={`linear-gradient(${hex}, ${hex}), ${CHECKS}`}
            onChange={(a) => set({ a: a / 100 })}
          />
        )}
      </div>

      <div className="flex items-center gap-2">
        <InputGroup className="flex-1">
          <InputGroupAddon>
            <span aria-hidden className="size-5 rounded-xs shadow-ring-inset" style={{ background: `linear-gradient(${hex}, ${hex}), ${CHECKS}` }} />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Hex"
            aria-invalid={wrong || undefined}
            spellCheck={false}
            autoCapitalize="none"
            autoComplete="off"
            value={draft ?? hex}
            onChange={(event) => {
              setDraft(event.target.value)
              // Three digits can be the start of six, so a short code waits for Enter.
              if (event.target.value.trim().replace("#", "").length >= 6) take(event.target.value)
            }}
            onFocus={(event) => event.target.select()}
            onBlur={() => {
              if (draft !== null) take(draft)
              setDraft(null)
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && draft !== null) {
                event.stopPropagation()
                setDraft(null)
              }
              if (event.key !== "Enter") return
              event.preventDefault()
              if (draft !== null && parseHex(draft)) {
                take(draft)
                setDraft(null)
              }
            }}
            className="font-mono md:text-ui"
          />
          {alpha && <InputGroupAddon align="inline-end" className="pe-1 tabular-nums">{Math.round(color.a * 100)}%</InputGroupAddon>}
          <InputGroupAddon align="inline-end"><CopyButton value={hex} aria-label="Copy hex" size="icon-xs" /></InputGroupAddon>
        </InputGroup>
        {pickable && (
          <Button
            variant="outline"
            size="icon"
            aria-label="Pick a color from the screen"
            onClick={() => {
              const { EyeDropper } = window as unknown as { EyeDropper: EyeDropperConstructor }
              // It rejects when the person presses Escape, which changes nothing.
              new EyeDropper().open().then(({ sRGBHex }) => {
                const found = parseHex(sRGBHex)
                if (found) set({ ...keepHue(found, color), a: color.a })
              }, () => {})
            }}
          >
            <PipetteIcon aria-hidden />
          </Button>
        )}
      </div>

      {(swatches?.length || onSave) && (
        <div role="group" aria-label="Saved colors" className="flex flex-wrap gap-2">
          {swatches?.map((swatch) => {
            const own = parseHex(swatch.value)
            const on = own !== null && toHex(own) === hex
            const light = own !== null && contrast(own, { h: 0, s: 0, v: 1, a: 1 }) < 2.5
            return (
              <button
                key={swatch.value}
                type="button"
                aria-label={swatch.label}
                title={swatch.label}
                aria-pressed={on}
                onClick={() => take(swatch.value)}
                style={{ background: `linear-gradient(${swatch.value}, ${swatch.value}), ${CHECKS}` }}
                className="relative grid size-7 place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--color-rule)] outline-none after:absolute after:-inset-1 focus-visible:shadow-focus motion-safe:active:scale-[0.96]"
              >
                {on && <CheckIcon aria-hidden className={cn("size-3.5", light ? "text-black" : "text-white")} />}
              </button>
            )
          })}
          {onSave && (
            <Button variant="secondary" size="icon-sm" aria-label="Save this color" focusableWhenDisabled className="aria-disabled:opacity-50" disabled={swatches?.some((swatch) => { const own = parseHex(swatch.value); return own && toHex(own) === hex })} onClick={() => onSave(hex)}>
              <PlusIcon aria-hidden />
            </Button>
          )}
        </div>
      )}

      {contrastWith && <Contrast color={color} hex={hex} on={contrastWith} onFix={set} />}
    </div>
  )
}

function Contrast({ color, hex, on, onFix }: { color: Hsva; hex: string; on: ColorSwatch; onFix: (color: Hsva) => void }) {
  const background = parseHex(on.value)
  if (!background) return null
  // Rounded down, so a color just short of the line never reads as passing.
  const ratio = Math.floor(contrast(color, background) * 10) / 10
  const [status, verdict] = ratio >= 4.5 ? (["done", "Easy to read"] as const) : ratio >= 3 ? (["warning", "Large text"] as const) : (["failed", "Hard to read"] as const)
  const fix = ratio < 4.5 ? nearestReadable(color, background) : null
  const [r, g, b] = hsvToRgb(background)

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md bg-wash-faint p-2">
      {/* The button drops to its own line before it would cut the verdict. */}
      <div className="flex min-w-0 flex-[1_1_148px] items-center gap-2">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xs text-title font-medium shadow-ring-inset" style={{ background: `rgb(${r} ${g} ${b})`, color: hex }}>
          Aa
        </span>
        <div className="min-w-0 flex-1">
          <p role="status" className="flex items-center gap-1 text-ui font-medium">
            <StatusIcon status={status} aria-hidden className="size-3.5" />
            <span className="truncate">{verdict}</span>
          </p>
          <p className="truncate text-caption text-muted-foreground tabular-nums">{ratio.toFixed(1)}:1 on {on.label}</p>
        </div>
      </div>
      {fix && (
        <Button size="xs" variant="secondary" onClick={() => onFix(fix)}>{fix.v < color.v ? "Darken" : "Lighten"}</Button>
      )}
    </div>
  )
}

export { ColorPicker }
export type { ColorPickerProps, ColorSwatch }
