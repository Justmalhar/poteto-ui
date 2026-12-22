"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChefHatIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, FlameIcon, MinusIcon, PlayIcon, PlusIcon, TimerIcon, UtensilsIcon, CookingPotIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { NumberTicker } from "@/components/ai/number-ticker"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type RecipeIngredient = { amount?: number; unit?: string; name: string; note?: string }
type RecipeStep = { text: string; /** A timer hint, such as "12 min". */ timer?: string }

/** Mirrors a find_recipe tool output. Amounts are for the base servings. */
type RecipeData = {
  title: string
  source?: string
  totalTime: string
  prepTime?: string
  cookTime?: string
  servings: number
  /** Per serving. */
  calories?: number
  diets?: string[]
  /** Shown as warning badges, such as "Contains nuts". */
  allergens?: string[]
  ingredients: RecipeIngredient[]
  steps: RecipeStep[]
}

type RecipeCardProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: RecipeData
    /** Fold the ingredients into two quiet columns and hide the step list; cook mode still walks every step. */
    compact?: boolean
    actions?: React.ReactNode
  }

const GRID = "@lg/answer-card:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
const METRIC = new Set(["g", "kg", "ml", "l"])
const PLURAL: Record<string, string> = { cup: "cups", can: "cans", pinch: "pinches", slice: "slices", bunch: "bunches" }
const FRACTIONS: [number, string][] = [
  [0, ""],
  [1 / 8, "\u215B"],
  [1 / 4, "\u00BC"],
  [1 / 3, "\u2153"],
  [1 / 2, "\u00BD"],
  [2 / 3, "\u2154"],
  [3 / 4, "\u00BE"],
  [1, ""],
]

/** Kitchen amounts: metric rounds to a sensible step, everything else snaps to the nearest common fraction. */
function formatAmount(n: number, unit?: string) {
  if (unit && METRIC.has(unit)) {
    const step = n >= 100 ? 5 : 1
    return new Intl.NumberFormat("en-US").format(Math.round(n / step) * step)
  }
  if (n >= 10) return String(Math.round(n))
  const whole = Math.floor(n)
  const [value, glyph] = FRACTIONS.reduce((best, f) => (Math.abs(n - whole - f[0]) < Math.abs(n - whole - best[0]) ? f : best))
  const w = whole + (value === 1 ? 1 : 0)
  if (w === 0 && !glyph) return FRACTIONS[1][1]
  return `${w || ""}${glyph}`
}

function Stat({ icon: Icon, label, children }: { icon: typeof ClockIcon; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Icon aria-hidden className="size-4 shrink-0 text-ink-3" />
      <div className="flex min-w-0 flex-col">
        <dt className="text-caption font-medium text-muted-foreground">{label}</dt>
        <dd className="truncate text-ui font-medium text-foreground tabular-nums">{children}</dd>
      </div>
    </div>
  )
}

function ServingsStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const button =
    "relative flex size-7 items-center justify-center rounded-full text-ink-3 outline-none transition-[background-color,color,scale] duration-[160ms] ease-out-soft after:absolute after:-inset-x-1 after:-inset-y-2 hover:bg-wash-firm hover:text-foreground focus-visible:shadow-focus active:not-disabled:scale-[0.96] disabled:opacity-40 motion-reduce:transition-none"
  return (
    <div role="group" aria-label="Servings" className="flex h-7 items-center rounded-full bg-wash">
      <button type="button" aria-label="Fewer servings" disabled={value <= 1} onClick={() => onChange(value - 1)} className={button}>
        <MinusIcon aria-hidden className="size-3.5" />
      </button>
      <span className="flex min-w-20 items-baseline justify-center gap-1 text-ui font-medium text-foreground">
        <NumberTicker value={value} />
        <span aria-hidden>{value === 1 ? "serving" : "servings"}</span>
      </span>
      <button type="button" aria-label="More servings" disabled={value >= 24} onClick={() => onChange(value + 1)} className={button}>
        <PlusIcon aria-hidden className="size-3.5" />
      </button>
    </div>
  )
}

function IngredientText({ item, scale }: { item: RecipeIngredient; scale: number }) {
  const amount = item.amount === undefined ? 0 : item.amount * scale
  const unit = item.unit && amount > 1 ? (PLURAL[item.unit] ?? item.unit) : item.unit
  return (
    <>
      {item.amount !== undefined && (
        <span className="text-foreground tabular-nums">
          {formatAmount(amount, item.unit)}
          {unit && ` ${unit}`}{" "}
        </span>
      )}
      <span className="text-foreground">{item.name}</span>
      {item.note && <span className="text-muted-foreground">, {item.note}</span>}
    </>
  )
}

function CookMode({ steps, onExit }: { steps: RecipeStep[]; onExit: () => void }) {
  const reduce = useReducedMotion()
  const [stepIndex, setStepIndex] = React.useState(0)
  const index = Math.min(stepIndex, steps.length - 1)
  const [dir, setDir] = React.useState(1)
  const go = (next: number) => {
    setDir(next > index ? 1 : -1)
    setStepIndex(Math.max(0, Math.min(steps.length - 1, next)))
  }
  const step = steps[index]
  const last = index === steps.length - 1
  return (
    <div
      role="group"
      aria-roledescription="cook mode"
      aria-label={`Step ${index + 1} of ${steps.length}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1)
        else if (e.key === "ArrowLeft") go(index - 1)
        else if (e.key === "Escape") onExit()
      }}
      className="flex flex-col gap-4 rounded-md bg-wash-faint p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-caption font-medium text-muted-foreground tabular-nums">
          Step {index + 1} of {steps.length}
        </span>
        <Button variant="ghost" size="icon-sm" aria-label="Exit cook mode" onClick={onExit} className="-my-1 -mr-1">
          <XIcon aria-hidden />
        </Button>
      </div>
      <Progress value={((index + 1) / steps.length) * 100} aria-label="Cooking progress" />
      <div aria-live="polite" className="relative min-h-24 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={index}
            custom={dir}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -24 }}
            transition={reduce ? { duration: 0.16 } : { type: "spring", stiffness: 380, damping: 34, mass: 0.7 }}
            className="flex flex-col gap-3"
          >
            <p className="text-heading font-normal text-foreground">{step.text}</p>
            {step.timer && (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-wash px-2.5 py-1 text-ui font-medium text-foreground">
                <TimerIcon aria-hidden className="size-3.5 text-ink-3" />
                {step.timer}
              </span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-between gap-2">
        <AnswerCardAction disabled={index === 0} onClick={() => go(index - 1)} className="bg-card hover:bg-wash-firm">
          <ChevronLeftIcon data-icon="inline-start" aria-hidden />
          Back
        </AnswerCardAction>
        <AnswerCardAction variant="default" autoFocus onClick={() => (last ? onExit() : go(index + 1))}>
          {last ? "Done" : "Next step"}
          {!last && <ChevronRightIcon data-icon="inline-end" aria-hidden />}
        </AnswerCardAction>
      </div>
    </div>
  )
}

function RecipeSkeleton({ compact }: { compact: boolean }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3 @md/answer-card:grid-cols-4">
        {Array.from({ length: compact ? 2 : 4 }, (_, i) => (
          <Skeleton key={i} className="h-[33px] rounded-sm" />
        ))}
      </div>
      <Skeleton className="h-7 w-36 rounded-full" />
      <div className={cn("grid gap-5", !compact && GRID)}>
        <div className="flex min-w-0 flex-col gap-3">
          <Skeleton className="my-0.5 h-3.5 w-24 rounded-full" />
          <div className={compact ? "grid gap-x-4 gap-y-1.5 @sm/answer-card:grid-cols-2" : "flex flex-col gap-3"}>
            {Array.from({ length: compact ? 5 : 7 }, (_, i) => (
              <Skeleton key={i} className="my-[1.5px] h-3.5 w-48 max-w-full rounded-full" />
            ))}
          </div>
        </div>
        {!compact && (
          <div className="flex min-w-0 flex-col gap-3">
            <Skeleton className="my-0.5 h-3.5 w-14 rounded-full" />
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="size-5 shrink-0 rounded-full" />
                <div className="flex min-w-0 flex-1 flex-col pt-[1.5px]">
                  <Skeleton className="my-[1.5px] h-3.5 w-full rounded-full" />
                  <Skeleton className="my-[1.5px] h-3.5 w-2/3 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

function RecipeCard({ data, compact = false, actions, state = "ready", ...props }: RecipeCardProps) {
  const [editedServings, setServings] = React.useState<number>()
  const servings = editedServings ?? data?.servings ?? 2
  const [checked, setChecked] = React.useState<Set<number>>(() => new Set())
  const [cooking, setCooking] = React.useState(false)
  const scale = data?.servings ? servings / data.servings : 1
  const canCook = !!data?.steps.length
  const inCookMode = cooking && canCook
  const listId = React.useId()

  const toggle = (i: number, on: boolean) =>
    setChecked((prev) => {
      const next = new Set(prev)
      if (on) next.add(i)
      else next.delete(i)
      return next
    })

  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader icon={<ChefHatIcon />} title={data?.title ?? "Recipe"} source={data?.source ?? "Recipes"} />
      <AnswerCardBody skeleton={<RecipeSkeleton compact={compact} />}>
        {data &&
          (inCookMode ? (
            <CookMode steps={data.steps} onExit={() => setCooking(false)} />
          ) : (
            <>
              <dl className="grid grid-cols-2 gap-3 @md/answer-card:grid-cols-4">
                <Stat icon={ClockIcon} label="Total">{data.totalTime}</Stat>
                {data.prepTime && <Stat icon={UtensilsIcon} label="Prep">{data.prepTime}</Stat>}
                {data.cookTime && <Stat icon={CookingPotIcon} label="Cook">{data.cookTime}</Stat>}
                {data.calories !== undefined && (
                  <Stat icon={FlameIcon} label="Per serving">
                    {new Intl.NumberFormat("en-US").format(data.calories)} kcal
                  </Stat>
                )}
              </dl>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {(data.diets?.length || data.allergens?.length) && (
                  <ul aria-label="Dietary information" className="mr-auto flex flex-wrap gap-1.5">
                    {data.diets?.map((d) => (
                      <li key={d}>
                        <Badge variant="ok">{d}</Badge>
                      </li>
                    ))}
                    {data.allergens?.map((a) => (
                      <li key={a}>
                        <Badge variant="warn">{a}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
                <ServingsStepper value={servings} onChange={setServings} />
              </div>
              <div className={cn("grid gap-5", !compact && GRID)}>
                <section aria-labelledby={`${listId}-ing`} className="flex min-w-0 flex-col gap-3">
                  <h4 id={`${listId}-ing`} className="text-label font-medium text-foreground">
                    Ingredients
                    {!compact && (
                      <span className="ml-2 text-caption text-muted-foreground tabular-nums">
                        {checked.size} of {data.ingredients.length}
                      </span>
                    )}
                  </h4>
                  {compact ? (
                    <ul className="grid gap-x-4 gap-y-1.5 text-ui font-medium @sm/answer-card:grid-cols-2">
                      {data.ingredients.map((item, i) => (
                        <li key={i} className="min-w-0 truncate">
                          <IngredientText item={item} scale={scale} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className="flex flex-col gap-0.5">
                      {data.ingredients.map((item, i) => {
                        const on = checked.has(i)
                        return (
                          <li key={i}>
                            <label className="-mx-1.5 flex cursor-pointer items-start gap-2.5 rounded-xs px-1.5 py-1 text-ui font-medium hover:bg-wash-faint">
                              <Checkbox checked={on} onCheckedChange={(v) => toggle(i, v)} className="mt-[-0.5px]" />
                              <span className={cn("min-w-0 transition-opacity duration-[160ms] motion-reduce:transition-none", on && "line-through opacity-50")}>
                                <IngredientText item={item} scale={scale} />
                              </span>
                            </label>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
                {!compact && (
                  <section aria-labelledby={`${listId}-steps`} className="flex min-w-0 flex-col gap-3">
                    <h4 id={`${listId}-steps`} className="text-label font-medium text-foreground">
                      Steps
                    </h4>
                    <ol className="flex flex-col gap-3">
                      {data.steps.map((step, i) => (
                        <li key={i} className="flex gap-3">
                          <span
                            aria-hidden
                            className="flex size-5 shrink-0 items-center justify-center rounded-full bg-wash text-meta font-medium text-foreground tabular-nums"
                          >
                            {i + 1}
                          </span>
                          <p className="min-w-0 pt-[1.5px] text-ui font-normal text-foreground">
                            <span className="sr-only">Step {i + 1}: </span>
                            {step.text}
                            {step.timer && <span className="ml-1.5 text-caption font-medium whitespace-nowrap text-muted-foreground">{step.timer}</span>}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}
              </div>
            </>
          ))}
      </AnswerCardBody>
      {!inCookMode && (
        <AnswerCardFooter>
          <AnswerCardAction variant="default" disabled={!canCook} onClick={() => setCooking(true)}>
            <PlayIcon data-icon="inline-start" aria-hidden />
            Cook mode
          </AnswerCardAction>
          {actions}
        </AnswerCardFooter>
      )}
    </AnswerCard>
  )
}

export { RecipeCard, formatAmount }
export type { RecipeCardProps, RecipeData, RecipeIngredient, RecipeStep }
