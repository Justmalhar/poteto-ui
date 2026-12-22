"use client"

import * as React from "react"
import { CircleXIcon, ClockIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type AnswerCardState = "loading" | "ready" | "error" | "stale"

/** The state props every generative card accepts on top of its tool output. */
type AnswerCardStateProps = {
  state?: AnswerCardState
  /** Shown in the source line when state is "stale", such as "Updated 2h ago". */
  updated?: string
  /** Error copy shown in the body when state is "error". */
  error?: string
  onRetry?: () => void
}

type AnswerCardContextValue = { state: AnswerCardState; updated?: string; error?: string; onRetry?: () => void }

const AnswerCardContext = React.createContext<AnswerCardContextValue>({ state: "ready" })

function useAnswerCard() {
  return React.useContext(AnswerCardContext)
}

type AnswerCardProps = React.ComponentProps<"section"> & AnswerCardStateProps

function AnswerCard({ state = "ready", updated, error, onRetry, className, children, ...props }: AnswerCardProps) {
  return (
    <AnswerCardContext.Provider value={{ state, updated, error, onRetry }}>
      <section
        data-slot="answer-card"
        data-state={state}
        aria-busy={state === "loading" || undefined}
        className={cn(
          "group/answer-card @container/answer-card flex w-full min-w-0 flex-col gap-4 rounded-lg bg-card p-4 text-card-foreground shadow-ring",
          className
        )}
        {...props}
      >
        {children}
      </section>
    </AnswerCardContext.Provider>
  )
}

type AnswerCardHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  icon?: React.ReactNode
  title: React.ReactNode
  source?: React.ReactNode
  /** Trailing slot, such as a badge or a menu button. */
  action?: React.ReactNode
}

function AnswerCardHeader({ icon, title, source, action, className, ...props }: AnswerCardHeaderProps) {
  const { state, updated } = useAnswerCard()
  if (state === "loading") {
    return (
      <header data-slot="answer-card-header" className={cn("flex items-center gap-3", className)} {...props}>
        {icon && <Skeleton className="size-5 shrink-0 rounded-full" />}
        <div className="flex min-w-0 flex-1 flex-col">
          <Skeleton className="my-0.5 h-4 w-40 max-w-full rounded-full" />
          {source && <Skeleton className="my-0.5 h-3 w-24 max-w-full rounded-full" />}
        </div>
      </header>
    )
  }
  return (
    <header data-slot="answer-card-header" className={cn("flex items-center gap-3", className)} {...props}>
      {icon && (
        <span aria-hidden className="flex size-5 shrink-0 items-center justify-center text-ink-3 [&_svg]:size-5">
          {icon}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="truncate text-title font-medium text-foreground">{title}</h3>
        {(source || (state === "stale" && updated)) && (
          <p className="flex min-w-0 flex-wrap items-center gap-x-2 text-caption font-medium text-muted-foreground">
            {source && <span className="truncate">{source}</span>}
            {state === "stale" && updated && (
              <span data-slot="answer-card-stale" className="inline-flex items-center gap-1 text-warn">
                <ClockIcon aria-hidden className="size-3" />
                <span className="text-muted-foreground">{updated}</span>
              </span>
            )}
          </p>
        )}
      </div>
      {action}
    </header>
  )
}

type AnswerCardBodyProps = React.ComponentProps<"div"> & {
  /** Skeleton in the exact shape of the ready body, rendered while loading. */
  skeleton?: React.ReactNode
}

function AnswerCardBody({ skeleton, className, children, ...props }: AnswerCardBodyProps) {
  const { state, error, onRetry } = useAnswerCard()
  if (state === "error") {
    return (
      <div
        role="alert"
        data-slot="answer-card-body"
        className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-sm bg-wash-faint py-2 pr-2 pl-3", className)}
        {...props}
      >
        <CircleXIcon aria-hidden className="size-4 shrink-0 text-destructive" />
        <p className="min-w-0 flex-1 basis-32 text-ui font-medium text-foreground">{error ?? "The tool did not return a result."}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry} className="ml-auto bg-card hover:bg-wash-firm">
            <RotateCcwIcon data-icon="inline-start" aria-hidden />
            Retry
          </Button>
        )}
      </div>
    )
  }
  return (
    <div data-slot="answer-card-body" className={cn("flex min-w-0 flex-col gap-4", className)} {...props}>
      {state === "loading" ? <div aria-hidden className="contents">{skeleton}</div> : children}
    </div>
  )
}

function AnswerCardFooter({ className, children, ...props }: React.ComponentProps<"footer">) {
  const { state } = useAnswerCard()
  if (state === "error") return null
  const loading = state === "loading"
  return (
    <footer
      data-slot="answer-card-footer"
      inert={loading}
      className={cn(
        "flex flex-wrap items-center gap-1.5",
        // While loading the pills keep their exact size but read as skeleton bars.
        loading && "*:animate-pulse *:bg-track! *:text-transparent! motion-reduce:*:animate-none",
        className
      )}
      {...props}
    >
      {children}
    </footer>
  )
}

/** A 28px action pill for the footer. Pass variant="default" on the first one to make it primary. */
function AnswerCardAction({ variant = "secondary", size = "sm", ...props }: React.ComponentProps<typeof Button>) {
  return <Button variant={variant} size={size} {...props} />
}

type AnswerCardDeltaProps = Omit<React.ComponentProps<"span">, "children"> & {
  value: number
  /** Formats the absolute value. Defaults to a signless percent with two decimals. */
  format?: (value: number) => string
  pill?: boolean
}

function AnswerCardDelta({
  value,
  format = (v) => `${v.toFixed(2)}%`,
  pill = false,
  className,
  ...props
}: AnswerCardDeltaProps) {
  const up = value > 0
  const flat = value === 0
  const label = format(Math.abs(value))
  return (
    <span
      data-slot="answer-card-delta"
      data-direction={flat ? "flat" : up ? "up" : "down"}
      className={cn(
        "inline-flex shrink-0 items-center gap-1 font-medium tabular-nums",
        flat ? "text-muted-foreground" : up ? "text-ok" : "text-destructive",
        pill &&
          "h-[22px] rounded-full px-2 text-meta data-[direction=down]:bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] data-[direction=flat]:bg-wash data-[direction=up]:bg-[color-mix(in_srgb,var(--pt-ok)_12%,var(--card))]",
        className
      )}
      {...props}
    >
      <span aria-hidden className="text-[0.75em] leading-none">
        {flat ? "\u25C6" : up ? "\u25B2" : "\u25BC"}
      </span>
      <span className="sr-only">{flat ? "unchanged" : up ? "up" : "down"}</span>
      {label}
    </span>
  )
}

export {
  AnswerCard,
  AnswerCardHeader,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardAction,
  AnswerCardDelta,
  useAnswerCard,
}
export type { AnswerCardProps, AnswerCardState, AnswerCardStateProps, AnswerCardHeaderProps, AnswerCardBodyProps, AnswerCardDeltaProps }
