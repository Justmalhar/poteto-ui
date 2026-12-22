"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type ModelOption = {
  id: string
  name: string
  description?: string
  icon?: React.ReactNode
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

  const choose = (id: string) => {
    if (valueProp === undefined) setInnerValue(id)
    onValueChange?.(id)
  }
  const pick = (id: string) => {
    choose(id)
    if (!effort) setOpen(false)
  }
  // Arrow keys move the selection like a native radio group, without closing the popover.
  const step = (index: number) => {
    const next = (index + models.length) % models.length
    choose(models[next].id)
    radios.current[next]?.focus()
  }

  const pickEffort = (next: ModelEffort) => {
    if (effortProp === undefined) setInnerEffort(next)
    onEffortChange?.(next)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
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
        <ChevronsUpDownIcon aria-hidden className="size-3.5 text-ink-3" />
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={8}
        className="w-72 max-w-[calc(100vw-2rem)] gap-0 rounded-lg bg-popover p-1 shadow-float ring-0 [--card:var(--popover)]"
      >
        <div
          role="radiogroup"
          aria-label="Model"
          onKeyDown={(event) => {
            const index = models.findIndex((model) => model.id === current?.id)
            const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
            if (delta) {
              event.preventDefault()
              step(index + delta)
            } else if (event.key === "Home" || event.key === "End") {
              event.preventDefault()
              step(event.key === "Home" ? 0 : models.length - 1)
            }
          }}
          className="flex max-h-[min(18rem,50svh)] scroll-p-1 flex-col gap-0.5 overflow-y-auto p-1"
        >
          {models.map((model, i) => {
            const selected = model.id === current?.id
            return (
              <button
                key={model.id}
                ref={(el) => {
                  radios.current[i] = el
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => pick(model.id)}
                className="press relative flex min-h-9 w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-left outline-none transition-[background-color,scale] duration-[160ms] hover:bg-wash-faint focus-visible:shadow-focus"
              >
                {selected && (
                  <motion.span
                    layoutId={layoutId}
                    aria-hidden
                    className="absolute inset-0 rounded-sm bg-wash"
                    transition={reduce ? { duration: 0 } : SNAPPY}
                  />
                )}
                {model.icon && <span aria-hidden className="relative grid size-5 shrink-0 place-items-center [&_svg]:size-5">{model.icon}</span>}
                <span className="relative flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-ui font-medium text-foreground">{model.name}</span>
                  {model.description && (
                    <span className="truncate text-caption text-muted-foreground">{model.description}</span>
                  )}
                </span>
                <CheckIcon
                  aria-hidden
                  className={cn("relative size-4 shrink-0 transition-opacity duration-[160ms]", selected ? "opacity-100" : "opacity-0")}
                />
              </button>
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
