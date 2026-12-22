"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { LockIcon, LockOpenIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Toggle } from "@/components/ui/toggle"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

type AutonomyLevel = "ask" | "auto-edit" | "full-auto"

const STOPS: { value: AutonomyLevel; label: string; description: string }[] = [
  { value: "ask", label: "Ask first", description: "The agent proposes every step and waits for you before it reads, edits or runs anything." },
  { value: "auto-edit", label: "Auto edit", description: "The agent reads and edits files on its own, and asks before it runs commands or touches the network." },
  { value: "full-auto", label: "Full auto", description: "The agent works alone until the task is done. Only the locked actions below still stop for you." },
]

type AutonomyAction = { id: string; label: string; description?: string }

type AutonomyDialProps = Omit<React.ComponentProps<"div">, "defaultValue"> & {
  value?: AutonomyLevel
  defaultValue?: AutonomyLevel
  onValueChange?: (value: AutonomyLevel) => void
  actions?: AutonomyAction[]
  locked?: string[]
  defaultLocked?: string[]
  onLockedChange?: (locked: string[]) => void
  stroke?: boolean
}

function AutonomyDial({
  value: valueProp,
  defaultValue = "auto-edit",
  onValueChange,
  actions = [],
  locked: lockedProp,
  defaultLocked = [],
  onLockedChange,
  stroke = true,
  className,
  ...props
}: AutonomyDialProps) {
  const reduce = useReducedMotion()
  const id = React.useId()
  const [innerValue, setInnerValue] = React.useState(defaultValue)
  const [innerLocked, setInnerLocked] = React.useState(defaultLocked)
  const value = valueProp ?? innerValue
  const locked = lockedProp ?? innerLocked
  const radios = React.useRef<(HTMLButtonElement | null)[]>([])
  const index = STOPS.findIndex((s) => s.value === value)
  const stop = STOPS[index]

  const select = (next: number) => {
    const target = STOPS[(next + STOPS.length) % STOPS.length]
    setInnerValue(target.value)
    onValueChange?.(target.value)
    radios.current[STOPS.indexOf(target)]?.focus()
  }
  const toggleLock = (actionId: string, on: boolean) => {
    const next = on ? [...locked, actionId] : locked.filter((l) => l !== actionId)
    setInnerLocked(next)
    onLockedChange?.(next)
  }

  return (
    <div data-slot="autonomy-dial" className={cn("@container flex w-full min-w-0 flex-col gap-4 rounded-lg bg-card p-4", stroke && "shadow-ring", className)} {...props}>
      <div className="flex flex-col gap-2">
        <p id={`${id}-label`} className="px-1 text-label font-medium text-foreground">
          Autonomy
        </p>
        <div
          role="radiogroup"
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-desc`}
          onKeyDown={(event) => {
            const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
            if (step) {
              event.preventDefault()
              select(index + step)
            } else if (event.key === "Home" || event.key === "End") {
              event.preventDefault()
              select(event.key === "Home" ? 0 : STOPS.length - 1)
            }
          }}
          className="grid grid-cols-3 gap-1 rounded-full bg-wash p-1"
        >
          {STOPS.map((s, i) => {
            const checked = s.value === value
            return (
              <button
                key={s.value}
                ref={(el) => {
                  radios.current[i] = el
                }}
                type="button"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => select(i)}
                className={cn(
                  "relative h-8 min-w-0 rounded-full px-2 text-ui font-medium outline-none transition-[color,scale] duration-[160ms] ease-out-soft focus-visible:shadow-focus motion-safe:active:scale-[0.96] motion-reduce:transition-none",
                  checked ? "text-foreground" : "text-ink-64 hover:text-foreground"
                )}
              >
                {checked && (
                  <motion.span
                    layoutId={`${id}-thumb`}
                    transition={reduce ? { duration: 0 } : SNAPPY}
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-card shadow-ring dark:bg-rule"
                  />
                )}
                <span className="relative block truncate">{s.label}</span>
              </button>
            )
          })}
        </div>
        <div className="mx-1 flex gap-0.5 overflow-hidden rounded-full" aria-hidden>
          {STOPS.map((s, i) => (
            <span key={s.value} className={cn("h-1 flex-1 transition-colors duration-[260ms] motion-reduce:transition-none", i <= index ? "bg-primary" : "bg-track")} />
          ))}
        </div>
        {/* The live region is the stable wrapper; the keyed paragraph remounts on every change. The hidden copies hold the height of the longest description, so switching never moves the list below. */}
        <div aria-live="polite" className="grid *:col-start-1 *:row-start-1">
          {STOPS.map((s) => (
            <p key={s.value} aria-hidden className="invisible px-1 text-ui font-normal">
              {s.description}
            </p>
          ))}
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={stop.value}
              id={`${id}-desc`}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: reduce ? 0.16 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="px-1 text-ui font-normal text-muted-foreground"
            >
              {stop.description}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      {actions.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="px-1 text-caption font-medium text-muted-foreground">Always ask before</p>
          <ul className="flex flex-col">
            {actions.map((action) => {
              const on = locked.includes(action.id)
              return (
                <li key={action.id} className="flex min-w-0 items-center gap-3 rounded-sm px-1 py-1.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-ui font-medium text-foreground">{action.label}</p>
                    {action.description && <p className="truncate text-caption font-normal text-muted-foreground">{action.description}</p>}
                  </div>
                  <Toggle
                    size="sm"
                    pressed={on}
                    onPressedChange={(pressed) => toggleLock(action.id, pressed)}
                    aria-label={`Always ask before ${action.label.toLowerCase()}`}
                    className="shrink-0 data-pressed:text-foreground"
                  >
                    {on ? <LockIcon aria-hidden data-icon="inline-start" /> : <LockOpenIcon aria-hidden data-icon="inline-start" />}
                    <span className="hidden @xs:inline">{on ? "Locked" : "Unlocked"}</span>
                  </Toggle>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

export { AutonomyDial }
export type { AutonomyDialProps, AutonomyLevel, AutonomyAction }
