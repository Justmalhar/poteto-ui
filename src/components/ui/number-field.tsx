"use client"

import * as React from "react"
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field"
import { MinusIcon, MoveHorizontalIcon, PlusIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"

const SCALE: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 }

// Pixels of drag per step.
const PIXELS = 4

const tidy = (value: number, decimals = 10) => Number(value.toFixed(decimals))

/** Reads what people type: "128k", "$5", "1,000", "0,7" or "30 s" with a unit of "s". Returns null when it is not a number. */
function parseAmount(text: string, { locale = "en-US", unit = "" }: { locale?: string; unit?: string } = {}) {
  let body = text.trim().toLowerCase()
  if (unit && body.endsWith(unit.toLowerCase())) body = body.slice(0, -unit.length)
  const match = /^([-+\u2212]?)([\d.,']*\d[.,]?|[.,]\d+)([kmb]?)$/.exec(body.replace(/[\s\p{Sc}%]/gu, ""))
  if (!match) return null
  const [, sign, digits, scale] = match
  const decimal = new Intl.NumberFormat(locale).formatToParts(1.5).find((part) => part.type === "decimal")?.value === "," ? "," : "."
  const group = decimal === "," ? "." : ","
  // One mark with any other count than three digits after it, or after a lone zero, is a decimal typed out of habit.
  const [whole, rest, ...more] = digits.split(group)
  const swapped = !digits.includes(decimal) && rest !== undefined && !more.length && (rest.length !== 3 || /^0?$/.test(whole))
  // Marks that group nothing are a slip, so they are refused instead of read as another number.
  const grouped = new RegExp(`^\\d{1,3}(?:[${group}']\\d{2,3})*[${group}']\\d{3}(?:[${decimal}]\\d*)?$`)
  if (!swapped && /[,.']/.test(digits.replace(decimal, "")) && !grouped.test(digits)) return null
  const plain = (swapped ? digits.replace(group, ".") : digits.replaceAll(group, "").replace(decimal, ".")).replaceAll("'", "")
  const value = Number(plain) * (SCALE[scale] ?? 1)
  if (!Number.isFinite(value)) return null
  return Number((sign && sign !== "+" ? -value : value).toPrecision(15))
}

type NumberFieldProps = Omit<
  NumberFieldPrimitive.Root.Props,
  "value" | "defaultValue" | "onValueChange" | "format" | "locale" | "step" | "prefix" | "allowOutOfRange" | "inputRef" | "children" | "className"
> & {
  value?: number | null
  defaultValue?: number | null
  /** Runs with every number inside the range, and with null once the field is empty. */
  onValueChange?: (value: number | null) => void
  /** Names the field. Leave it out to use a FieldLabel with the same id. */
  label?: React.ReactNode
  /** Lets people drag the label sideways to change the number. */
  scrub?: boolean
  /** Shown before the number, such as "$". */
  prefix?: string
  /** Shown after the number, such as "tokens". */
  unit?: string
  step?: number
  /** Digits kept after the decimal mark. */
  decimals?: number
  /** Adds a reset button while the value differs from this. */
  resetValue?: number | null
  /** Shows the minus and plus buttons. */
  steppers?: boolean
  placeholder?: string
  locale?: string
  className?: string
}

function NumberField({
  id: idProp,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  label,
  scrub = false,
  prefix,
  unit,
  min,
  max,
  step = 1,
  smallStep = step / 10,
  largeStep = step * 10,
  decimals,
  resetValue,
  steppers = true,
  placeholder,
  locale = "en-US",
  disabled,
  readOnly,
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": describedBy,
  ...props
}: NumberFieldProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const input = React.useRef<HTMLInputElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp === undefined ? inner : valueProp
  // The typed text, and the value it belongs to. A new value from outside makes it stale.
  const [draft, setDraft] = React.useState<{ text: string; value: number | null } | null>(null)
  const [settled, setSettled] = React.useState(false)
  const drag = React.useRef<{ x: number; value: number; start: number | null; moved: boolean } | null>(null)
  const [scrubbing, setScrubbing] = React.useState(false)
  const swallowClick = React.useRef(false)

  const format = { minimumFractionDigits: decimals, maximumFractionDigits: decimals ?? 10 }
  const show = (n: number) => `${prefix ?? ""}${new Intl.NumberFormat(locale, format).format(n)}`
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n))

  const text = draft && draft.value === value ? draft.text : null
  // A saved value can be out of range too, for example after a switch to a smaller model.
  const typed = text === null ? value : parseAmount(text, { locale, unit })
  const outside = typed !== null && clamp(typed) !== typed ? clamp(typed) : null
  const problem =
    typed === null
      ? text?.trim()
        ? "Enter a number"
        : null
      : outside === null
        ? null
        : `${typed > outside ? "Highest" : "Lowest"} is ${show(outside)}${unit ? ` ${unit}` : ""}`
  // A number below the minimum may still be half typed, so it waits. One over the maximum cannot recover.
  const visible = problem && (settled || text === null || (typed !== null && outside !== null && typed > outside)) ? problem : null

  React.useEffect(() => input.current?.setCustomValidity(problem ?? ""), [problem])

  const change = (next: number | null) => {
    if (next === value) return
    setInner(next)
    onValueChange?.(next)
  }
  const replace = (next: number | null) => {
    setDraft(null)
    change(next)
  }
  const type = (nextText: string) => {
    const amount = parseAmount(nextText, { locale, unit })
    const next = !nextText.trim() ? null : amount !== null && clamp(amount) === amount ? tidy(amount, decimals) : value
    setSettled(false)
    setDraft({ text: nextText, value: next })
    change(next)
  }
  const settle = () => {
    setSettled(true)
    if (!problem) setDraft(null)
  }

  const cancelScrub = React.useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape" || !drag.current) return
    event.preventDefault()
    event.stopPropagation()
    replace(drag.current.start)
    drag.current = null
    swallowClick.current = true
    setScrubbing(false)
  })
  React.useEffect(() => {
    if (!scrubbing) return
    window.addEventListener("keydown", cancelScrub, true)
    return () => window.removeEventListener("keydown", cancelScrub, true)
  }, [scrubbing])

  const canScrub = scrub && !disabled && !readOnly
  const name = ariaLabel ?? (typeof label === "string" ? label : "")

  return (
    <NumberFieldPrimitive.Root
      {...props}
      data-slot="number-field"
      data-scrubbing={scrubbing || undefined}
      id={id}
      // Stepping from a number outside the range starts at the edge it crossed.
      value={text === null ? value : (outside ?? value)}
      onValueChange={(next, details) => {
        // Blur only rounds here. The text people typed is read by parseAmount instead.
        if (text !== null && details.reason.startsWith("input-")) return
        replace(next)
      }}
      min={min}
      max={max}
      step={step}
      smallStep={smallStep}
      largeStep={largeStep}
      format={format}
      locale={locale}
      disabled={disabled}
      readOnly={readOnly}
      // The step is a convenience, so a form must not refuse 1,500 in a field that steps by 1,000.
      inputRef={(node: HTMLInputElement | null) => {
        if (node) node.step = "any"
      }}
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
    >
      {label !== undefined && (
        <Label
          data-slot="number-field-label"
          htmlFor={id}
          className={cn(
            "w-fit",
            disabled && "opacity-50",
            canScrub && "relative cursor-ew-resize touch-pan-y [-webkit-touch-callout:none] pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:-top-4 pointer-coarse:after:-bottom-2.5"
          )}
          onPointerDown={(event) => {
            swallowClick.current = false
            if (!canScrub || event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current = { x: event.clientX, value: value ?? resetValue ?? clamp(0), start: value, moved: false }
          }}
          onPointerMove={(event) => {
            const state = drag.current
            if (!state) return
            const steps = Math.trunc((event.clientX - state.x) / PIXELS)
            if (!steps) return
            state.x += steps * PIXELS
            state.value = clamp(tidy(state.value + steps * (event.shiftKey ? largeStep : event.altKey ? smallStep : step), decimals))
            state.moved = true
            setScrubbing(true)
            replace(state.value)
          }}
          onPointerUp={() => {
            swallowClick.current ||= drag.current?.moved ?? false
            drag.current = null
            setScrubbing(false)
          }}
          onPointerCancel={() => {
            if (drag.current?.moved) replace(drag.current.start)
            drag.current = null
            setScrubbing(false)
          }}
          onClick={(event) => {
            if (swallowClick.current) event.preventDefault()
          }}
        >
          {label}
          {canScrub && <MoveHorizontalIcon aria-hidden className="size-3.5 text-ink-3" />}
        </Label>
      )}
      <InputGroup role="presentation" className="pointer-coarse:h-11">
        {prefix && (
          <InputGroupAddon role="presentation">
            <InputGroupText>{prefix}</InputGroupText>
          </InputGroupAddon>
        )}
        <NumberFieldPrimitive.Input
          ref={input}
          data-slot="input-group-control"
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-invalid={visible ? true : ariaInvalid}
          aria-describedby={[describedBy, unit && `${id}-unit`, visible && `${id}-problem`].filter(Boolean).join(" ") || undefined}
          {...(text !== null && { value: text })}
          className={cn(
            "h-full w-0 min-w-0 flex-1 rounded-[inherit] bg-transparent ps-3 text-title text-foreground tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-label",
            prefix && "ps-1.5"
          )}
          onChange={(event) => {
            event.preventBaseUIHandler()
            type(event.target.value)
          }}
          onPaste={(event) => event.preventBaseUIHandler()}
          onBlur={settle}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            // Base UI blocks letters, which "128k" needs.
            if (event.key.length === 1) event.preventBaseUIHandler()
            if (event.key === "Enter") settle()
            if (event.key === "Escape" && text !== null) {
              event.stopPropagation()
              setDraft(null)
            }
          }}
        />
        <InputGroupAddon align="inline-end" role="presentation" className={cn("gap-0 ps-2", steppers && "py-0 has-[>button]:pe-1 pointer-coarse:has-[>button]:pe-0")}>
          {unit && <InputGroupText id={`${id}-unit`}>{unit}</InputGroupText>}
          {resetValue !== undefined && (
            <InputGroupButton
              size="icon-sm"
              aria-label={`Reset ${name} to ${resetValue === null ? "empty" : show(resetValue)}`.replace("  ", " ")}
              title={`Reset to ${resetValue === null ? "empty" : show(resetValue)}`}
              disabled={disabled || readOnly}
              className={cn("ms-1 pointer-coarse:h-11 pointer-coarse:w-9", value === resetValue && text === null && "invisible")}
              onClick={() => {
                replace(resetValue)
                input.current?.focus()
              }}
            >
              <RotateCcwIcon aria-hidden />
            </InputGroupButton>
          )}
          {steppers && (
            <>
              <NumberFieldPrimitive.Decrement
                aria-label={`Decrease ${name}`.trim()}
                render={<InputGroupButton size="icon-sm" className="ms-1 aria-disabled:opacity-50 pointer-coarse:size-11" />}
              >
                <MinusIcon aria-hidden />
              </NumberFieldPrimitive.Decrement>
              <NumberFieldPrimitive.Increment
                aria-label={`Increase ${name}`.trim()}
                render={<InputGroupButton size="icon-sm" className="aria-disabled:opacity-50 pointer-coarse:size-11" />}
              >
                <PlusIcon aria-hidden />
              </NumberFieldPrimitive.Increment>
            </>
          )}
        </InputGroupAddon>
      </InputGroup>
      {visible && (
        <FieldError id={`${id}-problem`} className="flex min-h-6 flex-wrap items-center gap-x-1">
          {visible}
          {outside !== null && (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => {
                replace(outside)
                input.current?.focus()
              }}
            >
              Use {show(outside)}
            </Button>
          )}
        </FieldError>
      )}
    </NumberFieldPrimitive.Root>
  )
}

export { NumberField, parseAmount }
export type { NumberFieldProps }
