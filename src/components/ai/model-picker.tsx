"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { CheckIcon, ChevronsUpDownIcon, LockIcon, SearchIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type ModelOption = {
  id: string
  name: string
  description?: string
  icon?: React.ReactNode
  /** What it costs, in plain words, such as "4 cents a reply". */
  priceLabel?: string
  /** Keeps the model in the list when it cannot be picked, and says why. */
  unavailable?: {
    kind: "locked" | "down"
    /** One short sentence. It takes the place of the description. */
    reason: string
    /** The way out, such as Upgrade or Request access. */
    action?: { label: string; onSelect: () => void }
  }
}

type ModelEffort = "low" | "medium" | "high"

const EFFORTS: { value: ModelEffort; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

type ModelPickerProps = {
  models: ModelOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Pass an effort, or a default effort, to show the effort row. */
  effort?: ModelEffort
  defaultEffort?: ModelEffort
  onEffortChange?: (effort: ModelEffort) => void
  align?: "start" | "center" | "end"
  side?: "top" | "bottom"
  /** Adds a search field. Turn it on once the list no longer fits without scrolling. Arrow keys then only move, and Enter picks. */
  search?: boolean
  disabled?: boolean
  className?: string
}

function ModelPicker({
  models,
  value: valueProp,
  defaultValue,
  onValueChange,
  effort: effortProp,
  defaultEffort,
  onEffortChange,
  align = "start",
  side = "top",
  search = false,
  disabled,
  className,
}: ModelPickerProps) {
  const reduce = useReducedMotion()
  const layoutId = React.useId()
  const [open, setOpen] = React.useState(false)
  const [innerValue, setInnerValue] = React.useState(defaultValue ?? models[0]?.id)
  const [innerEffort, setInnerEffort] = React.useState(defaultEffort)
  const value = valueProp ?? innerValue
  const effort = effortProp ?? innerEffort
  const current = models.find((model) => model.id === value) ?? models[0]

  const radios = React.useRef<(HTMLButtonElement | null)[]>([])
  const [query, setQuery] = React.useState("")
  const words = search ? query.toLowerCase().split(/\s+/).filter(Boolean) : []
  const shown = models.filter((model) => {
    const text = `${model.name} ${model.description ?? ""}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
  const tabStop = shown.some((model) => model.id === current?.id) ? current?.id : shown[0]?.id
  const priced = models.some((model) => model.priceLabel)

  const choose = (id: string) => {
    if (valueProp === undefined) setInnerValue(id)
    onValueChange?.(id)
  }
  const pick = (id: string) => {
    choose(id)
    if (!effort) setOpen(false)
  }
  // Arrow keys move the selection like a native radio group, without closing the popover.
  // A model that cannot be picked still takes the focus, so its reason can be read.
  const step = (index: number) => {
    if (!shown.length) return
    const next = (index + shown.length) % shown.length
    if (!search && !shown[next].unavailable) choose(shown[next].id)
    radios.current[next]?.focus()
  }

  const pickEffort = (next: ModelEffort) => {
    if (effortProp === undefined) setInnerEffort(next)
    onEffortChange?.(next)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setQuery("")
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            type="button"
            variant={current?.icon ? "ghost" : "secondary"}
            size="sm"
            className={cn(
              "h-8 min-w-0 max-w-[14ch] gap-1 pr-2 pl-3 text-ui @sm:max-w-none",
              current?.icon && "max-w-[22ch] shrink gap-1.5 px-1.5",
              className
            )}
          />
        }
      >
        {current?.icon && <span aria-hidden className="grid size-4 shrink-0 place-items-center [&_svg]:size-4!">{current.icon}</span>}
        <span className="truncate">{current?.name}</span>
        {current?.unavailable && (
          <>
            <TriangleAlertIcon aria-hidden className="size-3.5 text-warn" />
            <span className="sr-only">, not available</span>
          </>
        )}
        <ChevronsUpDownIcon aria-hidden className="size-3.5 text-ink-3" />
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={8}
        className={cn("w-72 max-w-[calc(100vw-2rem)] gap-0 rounded-lg bg-popover p-1 shadow-float ring-0 [--card:var(--popover)]", priced && "w-80")}
      >
        {search && (
          <div className="relative p-1 pb-0.5">
            <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-3" />
            <Input
              type="search"
              aria-label="Search models"
              placeholder="Search models"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return
                if (event.key === "ArrowDown") {
                  event.preventDefault()
                  radios.current[0]?.focus()
                } else if (event.key === "Enter") {
                  event.preventDefault()
                  const first = shown.find((model) => !model.unavailable)
                  if (query && first) pick(first.id)
                }
              }}
              className="pl-8.5 [&::-webkit-search-cancel-button]:hidden"
            />
            <p role="status" className={shown.length ? "sr-only" : "px-2.5 pt-3 pb-2 text-ui text-muted-foreground"}>
              {shown.length ? "" : `No model matches "${query.trim()}"`}
            </p>
          </div>
        )}
        <div
          role="radiogroup"
          aria-label="Model"
          onKeyDown={(event) => {
            const focused = radios.current.indexOf(event.target as HTMLButtonElement)
            if (focused < 0) return
            if (search && focused === 0 && event.key === "ArrowUp") {
              event.preventDefault()
              event.currentTarget.parentElement?.querySelector("input")?.focus()
              return
            }
            const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
            if (delta) {
              event.preventDefault()
              step(focused + delta)
            } else if (event.key === "Home" || event.key === "End") {
              event.preventDefault()
              step(event.key === "Home" ? 0 : shown.length - 1)
            }
          }}
          className="flex max-h-[min(18rem,50svh)] scroll-p-1 flex-col gap-0.5 overflow-y-auto p-1"
        >
          {shown.map((model, i) => {
            const selected = model.id === current?.id
            const { unavailable } = model
            const row = (
              <button
                key={model.id}
                ref={(el) => {
                  radios.current[i] = el
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-disabled={unavailable ? true : undefined}
                tabIndex={model.id === tabStop ? 0 : -1}
                onClick={() => !unavailable && pick(model.id)}
                className={cn(
                  "press relative flex min-h-9 w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left outline-none transition-[background-color,scale] duration-[160ms] hover:bg-wash-faint focus-visible:shadow-focus",
                  unavailable && "min-w-0 cursor-default active:scale-100",
                  unavailable?.action ? "flex-1" : (search || priced || unavailable) && "shrink-0"
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={layoutId}
                    aria-hidden
                    className="absolute inset-0 rounded-sm bg-wash"
                    transition={reduce ? { duration: 0 } : SNAPPY}
                  />
                )}
                {model.icon && <span aria-hidden className={cn("relative grid size-5 shrink-0 place-items-center [&_svg]:size-5", unavailable && "opacity-50")}>{model.icon}</span>}
                <span className="relative flex min-w-0 flex-1 flex-col">
                  {unavailable ? (
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-ui font-medium text-muted-foreground">{model.name}</span>
                      {unavailable.kind === "locked" ? (
                        <LockIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
                      ) : (
                        <TriangleAlertIcon aria-hidden className="size-3.5 shrink-0 text-warn" />
                      )}
                    </span>
                  ) : model.priceLabel ? (
                    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                      <span className="min-w-0 flex-1 truncate text-ui font-medium text-foreground">{model.name}</span>
                      <span className="text-caption text-muted-foreground tabular-nums">{model.priceLabel}</span>
                    </span>
                  ) : (
                    <span className="truncate text-ui font-medium text-foreground">{model.name}</span>
                  )}
                  {unavailable ? (
                    <span className="text-caption text-ink-64">{unavailable.reason}</span>
                  ) : model.description && (
                    <span className="truncate text-caption text-muted-foreground">{model.description}</span>
                  )}
                </span>
                <CheckIcon
                  aria-hidden
                  className={cn("relative size-4 shrink-0 transition-opacity duration-[160ms]", selected ? "opacity-100" : "opacity-0", unavailable?.action && !selected && "hidden")}
                />
              </button>
            )
            if (!unavailable?.action) return row
            return (
              <div key={model.id} className="flex shrink-0 items-center gap-1">
                {row}
                <Button type="button" variant="secondary" size="xs" className="mr-1.5" onClick={unavailable.action.onSelect}>
                  {unavailable.action.label}
                </Button>
              </div>
            )
          })}
        </div>
        {effort && (
          <div className="mx-1 mt-1 flex items-center justify-between gap-3 px-2.5 pt-2 pb-1.5 shadow-[0_-1px_0_var(--border)]">
            <span className="text-caption text-muted-foreground">Effort</span>
            <ToggleGroup
              aria-label="Reasoning effort"
              value={[effort]}
              onValueChange={(next) => next[0] && pickEffort(next[0] as ModelEffort)}
              className="gap-0 rounded-full bg-wash p-0.5"
            >
              {EFFORTS.map((option) => (
                <ToggleGroupItem
                  key={option.value}
                  value={option.value}
                  className="h-7 rounded-full px-2.5 text-ui font-medium text-ink-64 transition-[background-color,color,box-shadow] duration-[160ms] hover:bg-transparent hover:text-foreground focus-visible:shadow-focus focus-visible:ring-0 aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-ring data-pressed:bg-card dark:aria-pressed:bg-rule dark:data-pressed:bg-rule"
                >
                  {option.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

export { ModelPicker }
export type { ModelOption, ModelEffort, ModelPickerProps }
